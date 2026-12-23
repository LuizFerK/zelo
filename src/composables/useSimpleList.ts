import { ref } from 'vue'
import { db } from '../firebase'
import {
  collection,
  onSnapshot,
  doc,
  writeBatch,
  serverTimestamp,
  query,
  orderBy
} from 'firebase/firestore'
import type { ListItem } from '../types'
import { capitalize } from '../utils'
import { queueWrite, reportSnapshot } from './useSyncStatus'

// Shared behavior behind Tarefas (Pessoal/Trabalho)/Mercado: a checkable, reorderable, Firestore-backed
// list. Each collection gets its own singleton store (mirrors useFinance/useRecipes'
// module-level singleton pattern, just parameterized by collection name).
export function createSimpleListStore(collectionName: string) {
  const items = ref<ListItem[]>([])
  const loading = ref(true)

  let initialized = false

  function useList() {
    if (!initialized) {
      init()
      initialized = true
    }

    function addItem(title: string) {
      addItems([title])
    }

    // Inserts at the top, keeping the given order. Ids are generated locally so the inserts and the
    // reorder go out as one batch, which also works offline where nothing round-trips to the server.
    function addItems(titles: string[]) {
      if (!titles.length) return

      const batch = writeBatch(db)
      titles.forEach((title, index) => {
        batch.set(doc(collection(db, collectionName)), {
          title: capitalize(title),
          completed: false,
          order: index,
          createdAt: serverTimestamp()
        })
      })
      items.value.forEach((item, index) => {
        batch.update(doc(db, collectionName, item.id), { order: titles.length + index })
      })

      queueWrite(batch.commit())
    }

    function removeItem(id: string) {
      const batch = writeBatch(db)
      batch.delete(doc(db, collectionName, id))
      queueWrite(batch.commit())
    }

    function clearAll(onlyCompleted = false) {
      const targets = onlyCompleted ? items.value.filter(item => item.completed) : items.value
      const batch = writeBatch(db)
      targets.forEach(item => batch.delete(doc(db, collectionName, item.id)))
      queueWrite(batch.commit())
    }

    function toggleItem(id: string) {
      const list = [...items.value]
      const index = list.findIndex(item => item.id === id)
      const current = list[index]
      if (!current) return

      const target = { ...current, completed: !current.completed }
      list.splice(index, 1)

      const boundary = list.findIndex(item => item.completed)
      list.splice(boundary === -1 ? list.length : boundary, 0, target)

      const reordered = list.map((item, order) => ({ ...item, order }))

      // Apply the reorder locally right away — the move animation depends on this
      // happening synchronously, not after Firestore's round-trip confirms it.
      items.value = reordered
      persistOrder(reordered)
    }

    function reorderItems(orderedIds: string[]) {
      const list = orderedIds
        .map(id => items.value.find(item => item.id === id))
        .filter((item): item is ListItem => !!item)

      persistOrder(list)
    }

    return {
      items,
      loading,
      addItem,
      addItems,
      removeItem,
      clearAll,
      toggleItem,
      reorderItems
    }
  }

  function persistOrder(list: ListItem[]) {
    const batch = writeBatch(db)
    list.forEach((item, index) => {
      batch.update(doc(db, collectionName, item.id), { order: index, completed: item.completed })
    })
    queueWrite(batch.commit())
  }

  function init() {
    const itemsQuery = query(collection(db, collectionName), orderBy('order', 'asc'))
    onSnapshot(itemsQuery, { includeMetadataChanges: true }, snapshot => {
      items.value = snapshot.docs.map(snap => ({
        id: snap.id,
        ...snap.data({ serverTimestamps: 'estimate' })
      } as ListItem))
      loading.value = false
      reportSnapshot(collectionName, snapshot)
    })
  }

  return useList
}

export const useTodos = createSimpleListStore('todos')
export const useShoppingList = createSimpleListStore('shopping')
export const useWorkTodos = createSimpleListStore('work')
