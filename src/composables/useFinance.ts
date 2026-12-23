import { ref, computed } from 'vue'
import { db } from '../firebase'
import {
  collection,
  onSnapshot,
  addDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
  writeBatch
} from 'firebase/firestore'
import dayjs from 'dayjs'
import type { Expense, ExpenseInput } from '../types'
import { capitalize, toDate } from '../utils'
import { queueWrite, reportSnapshot } from './useSyncStatus'

const expenses = ref<Expense[]>([])
const loading = ref(true)
const dailyAmount = 74

// Singleton state
let initialized = false

export function useFinance() {
  if (!initialized) {
    init()
    initialized = true
  }

  const spent = computed(() => expenses.value.reduce((acc, expense) => acc + expense.amount, 0))
  const balance = computed(() => dailyAmount * dayjs().date() - spent.value)
  const averagePerDay = computed(() => spent.value / dayjs().date())

  const lastSevenDays = computed(() => {
    const today = dayjs().startOf('day')
    return Array.from({ length: 7 }, (_, index) => {
      const day = today.subtract(6 - index, 'day')
      const total = expenses.value
        .filter(expense => dayjs(toDate(expense.createdAt)).isSame(day, 'day'))
        .reduce((acc, expense) => acc + expense.amount, 0)
      return { date: day.toDate(), total, isToday: index === 6 }
    })
  })

  function addExpense(expense: ExpenseInput) {
    queueWrite(addDoc(collection(db, 'expenses'), {
      ...expense,
      name: capitalize(expense.name),
      createdAt: serverTimestamp()
    }))
  }

  function clearAll() {
    const batch = writeBatch(db)
    expenses.value.forEach(expense => batch.delete(doc(db, 'expenses', expense.id)))
    queueWrite(batch.commit())
  }

  return {
    expenses,
    balance,
    spent,
    averagePerDay,
    lastSevenDays,
    dailyAmount,
    loading,
    addExpense,
    clearAll
  }
}

function init() {
  const expensesQuery = query(collection(db, 'expenses'), orderBy('createdAt', 'desc'))
  onSnapshot(expensesQuery, { includeMetadataChanges: true }, snapshot => {
    expenses.value = snapshot.docs.map(snap => ({
      id: snap.id,
      ...snap.data({ serverTimestamps: 'estimate' })
    } as Expense))
    loading.value = false
    reportSnapshot('expenses', snapshot)
  })
}
