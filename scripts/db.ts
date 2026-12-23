// Firestore inspector and editor for local maintenance.
//
//   bun run db list <collection> [limit]
//   bun run db get <collection>/<docId>
//   bun run db update <collection>/<docId> '<json>' [--apply]   merges fields into an existing doc
//   bun run db create <collection> '<json>' [--apply]           adds a doc with a generated id
//   bun run db delete <collection>/<docId> [--apply]            removes a doc
//
// Writes are a dry run unless --apply is passed: they print what would change or be removed.
// Every applied update or delete first saves the previous document under BACKUP_DIR so it can be restored.
//
// The service account key lives outside the repo (the repo is public).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { cert, initializeApp } from 'firebase-admin/app'
import { FieldValue, initializeFirestore, Timestamp } from 'firebase-admin/firestore'

const KEY_PATH = process.env.ZELO_FIRESTORE_KEY ?? join(homedir(), '.config/zelo/firestore.json')
const BACKUP_DIR = join(homedir(), '.local/state/zelo/db-backups')
const DEFAULT_LIMIT = 200
const USAGE = `Usage:
  db list <collection> [limit]
  db get <collection>/<docId>
  db update <collection>/<docId> '<json>' [--apply]
  db create <collection> '<json>' [--apply]
  db delete <collection>/<docId> [--apply]`

function fail(message: string): never {
  console.error(message)
  process.exit(1)
}

// Timestamps become ISO strings so the output is plain, readable JSON
function plain(value: unknown): unknown {
  if (value instanceof Timestamp) return value.toDate().toISOString()
  if (Array.isArray(value)) return value.map(plain)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, plain(inner)]))
  }
  return value
}

function parseFields(json: string | undefined): Record<string, unknown> {
  if (!json) fail(USAGE)
  try {
    const fields = JSON.parse(json)
    if (!fields || typeof fields !== 'object' || Array.isArray(fields)) fail('Fields must be a JSON object')
    return fields
  } catch {
    fail('Fields are not valid JSON')
  }
}

function backup(path: string, data: unknown) {
  mkdirSync(BACKUP_DIR, { recursive: true })
  const file = join(BACKUP_DIR, `${new Date().toISOString().replace(/[:.]/g, '-')}_${path.replaceAll('/', '__')}.json`)
  writeFileSync(file, JSON.stringify({ path, data }, null, 2))
  return file
}

if (!existsSync(KEY_PATH)) fail(`Service account key not found at ${KEY_PATH}`)

const app = initializeApp({ credential: cert(JSON.parse(readFileSync(KEY_PATH, 'utf8'))) })
const db = initializeFirestore(app, { preferRest: true })

const args = process.argv.slice(2)
const apply = args.includes('--apply')
const [command, target, extra] = args.filter(arg => arg !== '--apply')

async function list(collection: string, limit: number) {
  const snapshot = await db.collection(collection).limit(limit).get()
  return snapshot.docs.map(doc => ({ id: doc.id, ...(plain(doc.data()) as object) }))
}

async function get(path: string) {
  const doc = await db.doc(path).get()
  return doc.exists ? { id: doc.id, ...(plain(doc.data()) as object) } : null
}

async function update(path: string, fields: Record<string, unknown>) {
  const ref = db.doc(path)
  const doc = await ref.get()
  if (!doc.exists) fail(`${path} does not exist; update only changes existing documents`)

  const before = plain(doc.data()) as Record<string, unknown>
  const changes = Object.fromEntries(
    Object.entries(fields).map(([key, value]) => [key, { before: before[key] ?? null, after: value }])
  )
  if (!apply) return { dryRun: true, path, changes }

  const backupFile = backup(path, before)
  await ref.update(fields)
  return { applied: true, path, changes, backupFile }
}

async function create(collection: string, fields: Record<string, unknown>) {
  if (!apply) return { dryRun: true, collection, fields }

  const ref = await db.collection(collection).add({ ...fields, createdAt: FieldValue.serverTimestamp() })
  return { applied: true, path: ref.path }
}

async function remove(path: string) {
  const ref = db.doc(path)
  const doc = await ref.get()
  if (!doc.exists) fail(`${path} does not exist`)

  const data = plain(doc.data())
  if (!apply) return { dryRun: true, path, wouldDelete: data }

  const backupFile = backup(path, data)
  await ref.delete()
  return { applied: true, path, deleted: data, backupFile }
}

if (!target) fail(USAGE)

const commands: Record<string, () => Promise<unknown>> = {
  list: () => list(target, Number(extra) || DEFAULT_LIMIT),
  get: () => get(target),
  update: () => update(target, parseFields(extra)),
  create: () => create(target, parseFields(extra)),
  delete: () => remove(target)
}

const run = commands[command ?? ''] ?? fail(USAGE)
console.log(JSON.stringify(await run(), null, 2))
