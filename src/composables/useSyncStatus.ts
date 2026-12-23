import { computed, reactive } from 'vue'
import { useOnline } from '@vueuse/core'
import type { QuerySnapshot, DocumentSnapshot } from 'firebase/firestore'

// Each Firestore listener reports whether its latest snapshot still carries local writes the
// server hasn't acknowledged yet. Together they tell whether anything is waiting in the queue.
const pendingBySource = reactive<Record<string, number>>({})

type AnySnapshot = QuerySnapshot | DocumentSnapshot

function countPending(snapshot: AnySnapshot): number {
  if (!snapshot.metadata.hasPendingWrites) return 0
  if (!('docs' in snapshot)) return 1

  // Deletes leave no document behind to flag, so a pending collection counts at least once
  const flagged = snapshot.docs.filter(doc => doc.metadata.hasPendingWrites).length
  return Math.max(flagged, 1)
}

export function reportSnapshot(source: string, snapshot: AnySnapshot) {
  pendingBySource[source] = countPending(snapshot)
}

// Writes resolve only after the server acknowledges them, which never happens while offline.
// Callers must not await them: the local cache and listeners already reflect the change.
export function queueWrite(write: Promise<unknown>) {
  write.catch(error => console.error('[sync] write rejected', error))
}

export function useSyncStatus() {
  const online = useOnline()
  const pendingCount = computed(() => Object.values(pendingBySource).reduce((sum, count) => sum + count, 0))
  const hasPending = computed(() => pendingCount.value > 0)

  return { online, pendingCount, hasPending }
}
