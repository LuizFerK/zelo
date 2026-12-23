<script setup lang="ts">
import { Check, Plus } from 'lucide-vue-next'
import type { Exercise } from '../types'
import { capitalize, formatSets } from '../utils'

defineProps<{
  exercise: Exercise
  completed: boolean
  weight?: number
}>()

defineEmits<{
  (e: 'toggle', id: string): void
  (e: 'edit-weight', id: string): void
}>()
</script>

<template>
  <div flex items-center gap-2 pl-1.5 pr-3 py-1.5 select-none>
    <button
      @click="$emit('toggle', exercise.id)"
      flex-1 min-w-0 flex items-center gap-3 text-left py-1.5 pl-2
      :aria-pressed="completed"
    >
      <span
        w-6 h-6 rounded-2 grid place-items-center flex-shrink-0 transition-colors box-border
        :class="completed ? 'bg-accent text-ink' : 'border-[1.5px] border-[#4A4A52]'"
      >
        <Check v-if="completed" :size="15" :stroke-width="3" />
      </span>

      <span flex-1 min-w-0 flex="~ col" gap-0.5>
        <span class="text-[15px]"  leading-5 :class="completed ? 'text-done line-through' : 'text-fg'">{{ capitalize(exercise.name) }}</span>
        <span text-xs text-subtle>{{ formatSets(exercise.sets) }}</span>
      </span>
    </button>

    <button
      @click="$emit('edit-weight', exercise.id)"
      flex-shrink-0 h-8 rounded-full flex items-center justify-center gap-1 transition-colors
      :class="weight
        ? 'px-3 border border-accent/30 bg-accent/8 text-accent tabular-nums text-[13px] font-semibold'
        : 'w-11 border border-white/8 bg-raised text-subtle hover:text-fg'"
      :aria-label="weight ? `Peso: ${weight} kg. Editar` : 'Anotar peso do exercício'"
    >
      <template v-if="weight">{{ weight }} kg</template>
      <Plus v-else :size="16" />
    </button>
  </div>
</template>
