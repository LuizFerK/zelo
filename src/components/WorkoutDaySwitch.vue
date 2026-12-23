<script setup lang="ts">
import type { WorkoutDayId } from '../types'
import { splitDayLabel } from '../utils'

const props = defineProps<{
  modelValue: WorkoutDayId
  days: { id: WorkoutDayId; label: string }[]
}>()

defineEmits<{
  (e: 'update:modelValue', value: WorkoutDayId): void
}>()

const options = props.days.map(day => ({ id: day.id, ...splitDayLabel(day.label) }))
</script>

<template>
  <div role="tablist" grid grid-cols-3 gap-2 md:gap-3>
    <button
      v-for="day in options"
      :key="day.id"
      role="tab"
      :aria-selected="modelValue === day.id"
      @click="$emit('update:modelValue', day.id)"
      min-h-16 md:min-h-19 rounded-4.5 md:rounded-5 transition-colors
      flex="~ col" md:flex-row items-center justify-center md:justify-start gap-0.5 md:gap-3.5 md:px-4 md:text-left
      :class="modelValue === day.id ? 'bg-accent text-ink' : 'bg-surface border border-white/6 text-fg hover:bg-raised'"
    >
      <span
        text-lg md:text-xl font-bold uppercase md:w-11 md:h-11 md:rounded-3.5 md:grid md:place-items-center md:flex-shrink-0
        :class="modelValue === day.id ? 'md:bg-ink md:text-accent' : 'md:bg-raised'"
      >{{ day.id }}</span>
      <span flex="~ col" min-w-0>
        <span text-xs md:text-base font-medium md:font-semibold :class="modelValue === day.id ? '' : 'text-subtle md:text-fg'">{{ day.name }}</span>
        <span hidden md:block text-sm truncate :class="modelValue === day.id ? 'text-[#2E3A10]' : 'text-subtle'">{{ day.detail }}</span>
      </span>
    </button>
  </div>
</template>
