<script setup lang="ts">
import { computed } from 'vue'
import { Droplet } from 'lucide-vue-next'
import type { Macros } from '../types'
import { dietTargets, waterGoalMl, waterStepMl } from '../data/diet'
import { formatNumber } from '../utils'
import ProgressRing from './ProgressRing.vue'

const props = defineProps<{
  eaten: Macros
  waterSteps: number
}>()

defineEmits<{
  (e: 'add-water'): void
}>()

const kcalRatio = computed(() => props.eaten.kcal / dietTargets.kcal)
const kcalLeft = computed(() => Math.max(dietTargets.kcal - props.eaten.kcal, 0))

const macros = computed(() => [
  { label: 'Proteína', value: props.eaten.protein, goal: dietTargets.protein, color: '#C5F05A' },
  { label: 'Carbo', value: props.eaten.carbs, goal: dietTargets.carbs, color: '#8CA9FF' },
  { label: 'Gordura', value: props.eaten.fat, goal: dietTargets.fat, color: '#F6C177' }
].map(macro => ({ ...macro, pct: Math.min((macro.value / macro.goal) * 100, 100) })))

const waterMl = computed(() => props.waterSteps * waterStepMl)
const waterPct = computed(() => Math.min((waterMl.value / waterGoalMl) * 100, 100))

const liters = (ml: number) => formatNumber(ml / 1000, { minimumFractionDigits: 1, maximumFractionDigits: 2 })
</script>

<template>
  <section class="card" aria-label="Progresso do dia" p-4 md:p-5 flex="~ col" gap-4>
    <div flex items-center gap-4>
      <ProgressRing :ratio="kcalRatio" :size="80" :stroke="7" :label="`${formatNumber(eaten.kcal)} de ${formatNumber(dietTargets.kcal)} kcal`" v-slot="{ center }">
        <text :x="center" :y="center + 5" text-anchor="middle" fill="#F4F4F5" font-size="15" font-weight="650">{{ Math.round(kcalRatio * 100) }}%</text>
      </ProgressRing>
      <div flex="~ col" min-w-0>
        <span class="text-[28px]" leading-8 font-semibold tracking-tight tabular-nums>{{ formatNumber(eaten.kcal) }}</span>
        <span text-sm text-subtle tabular-nums>de {{ formatNumber(dietTargets.kcal) }} kcal · faltam {{ formatNumber(kcalLeft) }}</span>
      </div>
    </div>

    <div grid grid-cols-3 gap-3>
      <div v-for="macro in macros" :key="macro.label" flex="~ col" gap-1.5 min-w-0>
        <span text-xs text-muted>{{ macro.label }}</span>
        <span text-sm tabular-nums whitespace-nowrap>
          <span font-semibold>{{ macro.value }}</span><span text-subtle> / {{ macro.goal }} g</span>
        </span>
        <div h-1.5 rounded-full bg-track overflow-hidden>
          <div h-full rounded-full class="bar" :style="{ width: `${macro.pct}%`, background: macro.color }" />
        </div>
      </div>
    </div>

    <div class="border-white/6" pt-3 border-t flex items-center gap-3>
      <Droplet :size="20" class="text-[#8CA9FF]" flex-shrink-0 />
      <div flex-1 min-w-0 flex="~ col" gap-1.5>
        <span text-sm text-muted tabular-nums>Água · <span text-fg font-semibold>{{ liters(waterMl) }} L</span> de {{ liters(waterGoalMl) }} L</span>
        <div h-1 rounded-full bg-track overflow-hidden>
          <div h-full rounded-full class="bar bg-[#8CA9FF]" :style="{ width: `${waterPct}%` }" />
        </div>
      </div>
      <button @click="$emit('add-water')" class="btn-ghost" text-fg font-semibold>+ {{ waterStepMl }} ml</button>
    </div>
  </section>
</template>

<style scoped>
.bar {
  transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
</style>
