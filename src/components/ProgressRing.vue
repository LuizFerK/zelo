<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  ratio: number
  label: string
  size?: number
  stroke?: number
}>(), {
  size: 48,
  stroke: 5
})

const center = computed(() => props.size / 2)
const radius = computed(() => (props.size - props.stroke) / 2 - 1.5)
const length = computed(() => 2 * Math.PI * radius.value)
const dash = computed(() => `${Math.min(Math.max(props.ratio, 0), 1) * length.value} ${length.value}`)
</script>

<template>
  <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`" role="img" :aria-label="label" flex-shrink-0>
    <circle :cx="center" :cy="center" :r="radius" fill="none" stroke="#26262C" :stroke-width="stroke" />
    <circle
      :cx="center" :cy="center" :r="radius" fill="none" stroke="#C5F05A" :stroke-width="stroke" stroke-linecap="round"
      :stroke-dasharray="dash" :stroke-opacity="ratio > 0 ? 1 : 0" :transform="`rotate(-90 ${center} ${center})`" class="ring"
    />
    <slot :center="center" />
  </svg>
</template>

<style scoped>
.ring {
  transition: stroke-dasharray 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
</style>
