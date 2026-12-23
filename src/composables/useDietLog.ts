import { computed, effectScope, ref, watch } from 'vue'
import { useDocumentVisibility } from '@vueuse/core'
import dayjs from 'dayjs'
import { db } from '../firebase'
import { doc, onSnapshot, setDoc, type Unsubscribe } from 'firebase/firestore'
import { dietMeals, sumMacros } from '../data/diet'
import type { DietLog, DietMealId } from '../types'
import { queueWrite, reportSnapshot } from './useSyncStatus'

const dayKey = ref(currentDayKey())
const log = ref<DietLog>({ meals: {}, water: 0 })
const loading = ref(true)

let initialized = false

// One document per day (dietLog/2026-12-23), so the checklist starts empty every morning
// without any reset job and past days stay around as history.
export function useDietLog() {
  if (!initialized) {
    // Detached so the day watchers outlive the component that happened to call this first
    effectScope(true).run(init)
    initialized = true
  }

  const doneMeals = computed(() => dietMeals.filter(meal => log.value.meals[meal.id]))
  const eaten = computed(() => sumMacros(doneMeals.value))
  const doneCount = computed(() => doneMeals.value.length)

  // Stable for the whole day, used to rotate the suggested recipes
  const dayIndex = computed(() => dayjs(dayKey.value).diff(dayjs('2026-01-01'), 'day'))

  function toggleMeal(id: DietMealId) {
    const meals = { ...log.value.meals, [id]: !log.value.meals[id] }
    log.value = { ...log.value, meals }
    queueWrite(setDoc(logRef(), { meals }, { merge: true }))
  }

  function addWater() {
    const water = log.value.water + 1
    log.value = { ...log.value, water }
    queueWrite(setDoc(logRef(), { water }, { merge: true }))
  }

  return {
    log,
    loading,
    eaten,
    doneCount,
    dayIndex,
    toggleMeal,
    addWater
  }
}

function currentDayKey() {
  return dayjs().format('YYYY-MM-DD')
}

function logRef() {
  return doc(db, 'dietLog', dayKey.value)
}

function init() {
  let unsubscribe: Unsubscribe | undefined
  let midnightTimer: ReturnType<typeof setTimeout> | undefined
  const visibility = useDocumentVisibility()

  // A PWA stays open across midnight: roll over at the next midnight, and re-check on resume
  // because timers don't fire while the phone sleeps
  function refreshDay() {
    dayKey.value = currentDayKey()
    clearTimeout(midnightTimer)
    midnightTimer = setTimeout(refreshDay, dayjs().add(1, 'day').startOf('day').diff() + 1000)
  }

  watch(visibility, state => state === 'visible' && refreshDay())
  refreshDay()

  watch(dayKey, key => {
    unsubscribe?.()
    loading.value = true
    unsubscribe = onSnapshot(doc(db, 'dietLog', key), { includeMetadataChanges: true }, snapshot => {
      const data = snapshot.data()
      log.value = { meals: data?.meals ?? {}, water: data?.water ?? 0 }
      loading.value = false
      reportSnapshot('dietLog', snapshot)
    })
  }, { immediate: true })
}
