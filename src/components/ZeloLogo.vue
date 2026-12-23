<script setup lang="ts">
withDefaults(defineProps<{
  size?: number
  variant?: 'lime' | 'graphite' | 'glyph'
}>(), {
  size: 32,
  variant: 'lime'
})
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 100 100" aria-hidden="true" flex-shrink-0>
    <rect v-if="variant === 'lime'" width="100" height="100" rx="24" fill="#C5F05A" />
    <rect v-else-if="variant === 'graphite'" x="0.5" y="0.5" width="99" height="99" rx="24" fill="#141417" stroke="#2A2A31" />
    <path
      d="M33 33H67L33 67H49"
      fill="none"
      :stroke="variant === 'lime' ? '#0A0A0C' : '#C5F05A'"
      stroke-width="11"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <circle cx="67" cy="67" r="6.5" :fill="variant === 'lime' ? '#0A0A0C' : '#C5F05A'" />
  </svg>
</template>
