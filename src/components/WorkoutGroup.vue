<script setup lang="ts">
import { computed } from 'vue'
import WorkoutExerciseItem from './WorkoutExerciseItem.vue'
import type { MuscleGroup } from '../types'

const props = defineProps<{
  group: MuscleGroup
  completed: Record<string, boolean>
  weights: Record<string, number>
}>()

defineEmits<{
  (e: 'toggle', id: string): void
  (e: 'edit-weight', id: string): void
}>()

const doneCount = computed(() => props.group.exercises.filter(exercise => props.completed[exercise.id]).length)
</script>

<template>
  <section flex="~ col" gap-2.5 mb-6 md:mb-0>
    <div flex items-center justify-between>
      <h2 class="section-label">{{ group.name }}</h2>
      <span tabular-nums text-xs text-subtle>{{ doneCount }}/{{ group.exercises.length }}</span>
    </div>
    <div class="card divide-white/5" overflow-hidden divide-y >
      <WorkoutExerciseItem
        v-for="exercise in group.exercises"
        :key="exercise.id"
        :exercise="exercise"
        :completed="!!completed[exercise.id]"
        :weight="weights[exercise.id]"
        @toggle="$emit('toggle', $event)"
        @edit-weight="$emit('edit-weight', $event)"
      />
    </div>
  </section>
</template>
