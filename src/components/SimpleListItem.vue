<script setup lang="ts">
import { Check, Trash2, GripVertical } from 'lucide-vue-next'
import type { ListItem } from '../types'
import { capitalize } from '../utils'

defineProps<{
  item: ListItem
}>()

defineEmits<{
  (e: 'toggle', id: string): void
  (e: 'remove', id: string): void
}>()
</script>

<template>
  <div class="border-white/5"
    :data-item-id="item.id"
    flex items-center gap-1 min-h-14 pl-1 pr-0.5 mb-2 md:mb-0 rounded-4 border  transition-colors
    :class="item.completed ? 'bg-surface/50' : 'bg-surface'"
  >
    <span class="drag-handle" w-6 h-11 grid place-items-center text-faint flex-shrink-0 select-none cursor-grab active:cursor-grabbing aria-hidden="true">
      <GripVertical :size="16" />
    </span>

    <button
      @click="$emit('toggle', item.id)"
      w-9 h-11 grid place-items-center flex-shrink-0
      :aria-label="item.completed ? 'Desmarcar item' : 'Concluir item'"
      :aria-pressed="item.completed"
    >
      <span
        w-6 h-6 rounded-2 grid place-items-center transition-colors box-border
        :class="item.completed ? 'bg-accent text-ink' : 'border-[1.5px] border-[#4A4A52]'"
      >
        <Check v-if="item.completed" :size="15" :stroke-width="3" />
      </span>
    </button>

    <span class="text-[15px]"
      flex-1 min-w-0 py-2  leading-5 break-words
      :class="item.completed ? 'text-done line-through' : 'text-fg'"
    >
      {{ capitalize(item.title) }}
    </span>

    <button @click="$emit('remove', item.id)" w-11 h-11 grid place-items-center flex-shrink-0 rounded-xl text-faint hover:text-fg aria-label="Remover item">
      <Trash2 :size="18" />
    </button>
  </div>
</template>
