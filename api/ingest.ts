import { createHash, timingSafeEqual } from 'node:crypto'
import { Firestore, Timestamp } from '@google-cloud/firestore'
import { JWT } from 'google-auth-library'
import type { Expense } from '../src/types'
import { normalizeText, parseNotification } from './_lib/parse.js'

// Receives bank notifications forwarded by MacroDroid on the phone and turns them into expenses.
// Body: { package, title, text, postedAt } with header `Authorization: Bearer <INGEST_SECRET>`.

const MAX_BODY_BYTES = 4096
const DEDUPE_WINDOW_MS = 2 * 60 * 1000
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000
const ALREADY_EXISTS = 6

interface IngestPayload {
  package: string
  title: string
  text: string
  postedAt?: number | string
}

let firestore: Firestore | undefined

// REST instead of gRPC: this function sees a few requests a day, so nearly every call is a cold
// start and the gRPC channel setup would dominate it.
// Built without firebase-admin because it hands the service account to google-auth-library as the
// deprecated `credentials` option, which logs a warning on every cold start; a JWT client does not.
function db(): Firestore {
  if (!firestore) {
    const serviceAccount = JSON.parse(Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT ?? '', 'base64').toString('utf8'))
    firestore = new Firestore({
      projectId: serviceAccount.project_id,
      preferRest: true,
      auth: new JWT({
        email: serviceAccount.client_email,
        key: serviceAccount.private_key,
        scopes: ['https://www.googleapis.com/auth/datastore']
      })
    })
  }
  return firestore
}

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status })
}

function isAuthorized(request: Request): boolean {
  const secret = process.env.INGEST_SECRET
  if (!secret) return false

  const provided = Buffer.from(request.headers.get('authorization') ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)
  return provided.length === expected.length && timingSafeEqual(provided, expected)
}

function isPayload(value: unknown): value is IngestPayload {
  const body = value as Partial<IngestPayload> | null
  return typeof body?.package === 'string' && typeof body.title === 'string' && typeof body.text === 'string'
}

// MacroDroid may send epoch millis, epoch seconds or an ISO string; anything implausible becomes "now"
function resolvePostedAt(raw: IngestPayload['postedAt'], now: number): number {
  const numeric = typeof raw === 'string' && /^\d+$/.test(raw) ? Number(raw) : raw
  const millis = typeof numeric === 'number'
    ? (numeric < 1e12 ? numeric * 1000 : numeric)
    : Date.parse(numeric ?? '')

  const plausible = Number.isFinite(millis) && millis <= now + 60_000 && now - millis <= MAX_AGE_MS
  return plausible ? millis : now
}

// The same notification can arrive more than once (updates, group summaries, retries).
// Hashing it with a 2-minute bucket makes every repeat land on the same document id.
function dedupeId(payload: IngestPayload, postedAt: number): string {
  const bucket = Math.floor(postedAt / DEDUPE_WINDOW_MS)
  const key = `${payload.package}|${normalizeText(`${payload.title} ${payload.text}`)}|${bucket}`
  return `n_${createHash('sha256').update(key).digest('hex').slice(0, 32)}`
}

async function createOnce(path: string, id: string, data: Record<string, unknown>): Promise<boolean> {
  try {
    await db().collection(path).doc(id).create(data)
    return true
  } catch (error) {
    if ((error as { code?: number }).code === ALREADY_EXISTS) return false
    throw error
  }
}

export async function POST(request: Request): Promise<Response> {
  if (!isAuthorized(request)) return json(401, { error: 'unauthorized' })

  const raw = await request.text()
  if (raw.length > MAX_BODY_BYTES) return json(413, { error: 'payload too large' })

  let payload: unknown
  try {
    payload = JSON.parse(raw)
  } catch {
    return json(400, { error: 'invalid json' })
  }
  if (!isPayload(payload)) return json(400, { error: 'expected package, title and text' })

  const postedAt = resolvePostedAt(payload.postedAt, Date.now())
  const id = dedupeId(payload, postedAt)
  const result = parseNotification(payload.title, payload.text)

  // NOTE(LuizFerK): Every notification is kept for the first weeks, whatever the outcome, so the
  // ignore rules can be tuned against real wording. Remove once the filters are settled.
  const logEntry = {
    package: payload.package,
    title: payload.title,
    text: payload.text,
    postedAt: Timestamp.fromMillis(postedAt),
    outcome: result.kind,
    ...(result.kind === 'ignored' && { reason: result.reason }),
    ...(result.kind === 'expense' && { expenseId: id })
  }

  if (result.kind === 'ignored') {
    // Logs only the app and the rule, never the text, so Vercel logs show which apps are delivering
    console.log(`ignored ${payload.package}: ${result.reason}`)
    await createOnce('ingestLog', id, logEntry)
    return json(200, { status: 'ignored', reason: result.reason })
  }

  if (result.kind === 'unparsed') {
    await createOnce('ingestLog', id, logEntry)
    return json(202, { status: 'unparsed' })
  }

  const [created] = await Promise.all([
    createOnce('expenses', id, {
      name: result.name,
      category: result.category,
      amount: result.amount,
      createdAt: Timestamp.fromMillis(postedAt),
      source: 'notification' satisfies Expense['source']
    }),
    createOnce('ingestLog', id, logEntry)
  ])

  return json(created ? 201 : 200, { status: created ? 'created' : 'duplicate', id })
}
