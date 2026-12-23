<script setup lang="ts">
import { ref, computed } from 'vue'
import WorkoutDaySwitch from '../components/WorkoutDaySwitch.vue'
import WorkoutGroup from '../components/WorkoutGroup.vue'
import WorkoutWeightSheet from '../components/WorkoutWeightSheet.vue'
import PageHeader from '../components/PageHeader.vue'
import Spinner from '../components/Spinner.vue'
import { useWorkoutProgress } from '../composables/useWorkoutProgress'
import { workoutDays } from '../data/workouts'
import type { WorkoutDayId } from '../types'
import { useConfirmModal } from '../composables/useConfirmModal'
import { capitalize, splitDayLabel } from '../utils'

const { completed, weights, loading, toggleExercise, resetExercises, setWeight } = useWorkoutProgress()
const { confirmModal } = useConfirmModal()

const selectedDay = ref<WorkoutDayId>('a')
const days = workoutDays.map(day => ({ id: day.id, label: day.label }))
const currentDay = computed(() => workoutDays.find(day => day.id === selectedDay.value)!)
const currentDayLabel = computed(() => splitDayLabel(currentDay.value.label))
const allExerciseIds = workoutDays.flatMap(day =>
  day.groups.flatMap(group => group.exercises.map(exercise => exercise.id))
)

const dayExercises = computed(() => currentDay.value.groups.flatMap(group => group.exercises))
const dayDone = computed(() => dayExercises.value.filter(exercise => completed.value[exercise.id]).length)
const dayWeighted = computed(() => dayExercises.value.filter(exercise => weights.value[exercise.id]).length)

const RING_LENGTH = 2 * Math.PI * 20
const ringDash = computed(() => {
  const filled = dayExercises.value.length ? (dayDone.value / dayExercises.value.length) * RING_LENGTH : 0
  return `${filled} ${RING_LENGTH}`
})

async function handleResetDay() {
  if (await confirmModal('Desmarcar todos os exercícios de todos os dias?')) {
    resetExercises(allExerciseIds)
  }
}

const weightSheetOpen = ref(false)
const selectedExerciseId = ref<string | null>(null)

const selectedExercise = computed(() => {
  if (!selectedExerciseId.value) return null
  return dayExercises.value.find(exercise => exercise.id === selectedExerciseId.value) ?? null
})

function handleEditWeight(id: string) {
  selectedExerciseId.value = id
  weightSheetOpen.value = true
}

function handleSaveWeight(weight: number) {
  if (selectedExerciseId.value) {
    setWeight(selectedExerciseId.value, weight)
  }
}
</script>

<template>
  <div h-full overflow-y-auto class="no-scrollbar scroll-pad">
    <div max-w-5xl mx-auto class="page-x" pt-14 md:pt-10 flex="~ col" gap-5>
      <PageHeader :eyebrow="`Treino ${selectedDay.toUpperCase()} · ${currentDayLabel.name}`" title="Treinos">
        <template #actions>
          <button @click="handleResetDay" class="btn-ghost">Desmarcar</button>
        </template>
      </PageHeader>

      <WorkoutDaySwitch v-model="selectedDay" :days="days" />

      <section class="card" flex items-center gap-4 px-4 py-3.5 md:px-5.5 md:py-4.5>
        <svg width="48" height="48" viewBox="0 0 48 48" role="img" :aria-label="`${dayDone} de ${dayExercises.length} exercícios feitos`" flex-shrink-0>
          <circle cx="24" cy="24" r="20" fill="none" stroke="#26262C" stroke-width="5" />
          <circle
            cx="24" cy="24" r="20" fill="none" stroke="#C5F05A" stroke-width="5" stroke-linecap="round"
            :stroke-dasharray="ringDash" :stroke-opacity="dayDone ? 1 : 0" transform="rotate(-90 24 24)" class="ring"
          />
        </svg>
        <div flex-1 min-w-0 flex="~ col" gap-0.5>
          <span class="text-[15px]"  md:text-base font-semibold>{{ dayDone }} de {{ dayExercises.length }} exercícios</span>
          <span text-sm text-subtle truncate>{{ currentDayLabel.detail }}</span>
        </div>
        <div hidden md:flex="~ col" gap-0.5>
          <span text-xs text-subtle>Pesos anotados</span>
          <span class="text-[15px]" tabular-nums  font-semibold>{{ dayWeighted }}/{{ dayExercises.length }}</span>
        </div>
      </section>

      <Spinner v-if="loading" />
      <div v-else md:grid md:grid-cols-2 md:gap-5 md:items-start>
        <WorkoutGroup
          v-for="group in currentDay.groups"
          :key="group.name"
          :group="group"
          :completed="completed"
          :weights="weights"
          @toggle="toggleExercise"
          @edit-weight="handleEditWeight"
        />
      </div>
    </div>

    <WorkoutWeightSheet
      v-model="weightSheetOpen"
      :exercise-name="selectedExercise ? capitalize(selectedExercise.name) : ''"
      :initial-value="selectedExerciseId ? weights[selectedExerciseId] : undefined"
      @save="handleSaveWeight"
    />
  </div>
</template>

<style scoped>
.ring {
  transition: stroke-dasharray 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
</style>
