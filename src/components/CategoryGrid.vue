<script setup lang="ts" generic="T extends string">
import type { LucideIcon } from 'lucide-vue-next'

defineProps<{
  modelValue: T | ''
  options: { value: T; icon: LucideIcon; color: string }[]
}>()

defineEmits<{
  (e: 'update:modelValue', value: T): void
}>()
</script>

<template>
  <div grid grid-cols-3 gap-2.5>
    <button
      v-for="option in options"
      :key="option.value"
      @click="$emit('update:modelValue', option.value)"
      aspect-square rounded-4.5 p-2 flex="~ col" items-center justify-center gap-2.5 border transition-colors
      :class="modelValue === option.value ? 'border-transparent' : 'bg-surface border-white/6 hover:bg-raised'"
      :style="modelValue === option.value ? { background: option.color, color: '#0A0A0C' } : {}"
      :aria-pressed="modelValue === option.value"
    >
      <span
        w-11 h-11 rounded-3.5 grid place-items-center
        :style="modelValue === option.value ? { background: '#0A0A0C1F' } : { background: `${option.color}24`, color: option.color }"
      >
        <component :is="option.icon" :size="22" />
      </span>
      <span text-xs font-medium text-center leading-tight>{{ option.value }}</span>
    </button>
  </div>
</template>
