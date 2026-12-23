<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  ratio: number
  label: string
  text?: string
  size?: number
  stroke?: number
}>(), {
  size: 48,
  stroke: 5
})

const center = computed(() => props.size / 2)
const radius = computed(() => (props.size - props.stroke) / 2 - 1.5)
const length = computed(() => 2 * Math.PI * radius.value)
const textStyle = computed(() => ({ fontSize: `${Math.round(props.size * 0.19)}px`, fontWeight: 650 }))
const dash = computed(() => `${Math.min(Math.max(props.ratio, 0), 1) * length.value} ${length.value}`)
</script>

<template>
  <svg :width="size" :height="size" :viewBox="`0 0 ${size} ${size}`" role="img" :aria-label="label" flex-shrink-0>
    <circle :cx="center" :cy="center" :r="radius" fill="none" stroke="#26262C" :stroke-width="stroke" />
    <circle
      v-if="ratio > 0"
      :cx="center" :cy="center" :r="radius" fill="none" stroke="#C5F05A" :stroke-width="stroke" stroke-linecap="round"
      :stroke-dasharray="dash" :transform="`rotate(-90 ${center} ${center})`" class="ring"
    />
    <text v-if="text" :x="center" :y="center" text-anchor="middle" dominant-baseline="central" fill="#F4F4F5" :style="textStyle">{{ text }}</text>
  </svg>
</template>

<style scoped>
.ring {
  transition: stroke-dasharray 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
</style>
