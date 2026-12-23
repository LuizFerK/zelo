<script setup lang="ts">
import { ChevronLeft } from 'lucide-vue-next'
import PageHeader from '../components/PageHeader.vue'
import { busyDayRules, dietMeals, dietProfile, dietTargets, dietTips } from '../data/diet'
import { formatNumber } from '../utils'

const targetTiles = [
  { value: formatNumber(dietTargets.kcal), detail: `kcal · faixa ${dietTargets.kcalRange}`, accent: true },
  { value: `${dietTargets.protein} g`, detail: 'proteína · 2,0 g/kg' },
  { value: `${dietTargets.carbs} g`, detail: 'carboidrato' },
  { value: `${dietTargets.fat} g`, detail: 'gordura · 0,8 g/kg' }
]

</script>

<template>
  <div h-full overflow-y-auto class="no-scrollbar scroll-pad">
    <div max-w-5xl mx-auto class="page-x" pt-12 md:pt-8 pb-8 flex="~ col" gap-7>
      <header flex="~ col" gap-3>
        <router-link :to="{ name: 'diet' }" class="-ml-2.5 hover:text-fg" self-start h-11 px-2.5 flex items-center gap-1 text-muted font-medium transition-colors>
          <ChevronLeft :size="20" />
          Plano
        </router-link>
        <PageHeader :eyebrow="dietProfile.goal" title="Guia do plano" />
      </header>

      <section class="card" p-4 md:p-5 flex="~ col" gap-2.5>
        <div flex flex-wrap gap-2 text-sm tabular-nums>
          <span v-for="fact in [dietProfile.height, dietProfile.weight, dietProfile.age]" :key="fact" px-2.5 py-1 rounded-2 bg-raised>{{ fact }}</span>
        </div>
        <p m-0 text-sm leading-5 text-muted>{{ dietProfile.summary }}</p>
      </section>

      <section flex="~ col" gap-3>
        <h2 class="section-label" m-0>Metas diárias</h2>
        <div grid grid-cols-2 md:grid-cols-4 gap-2.5>
          <div v-for="tile in targetTiles" :key="tile.detail" class="card" p-3.5 flex="~ col" gap-0.5>
            <span text-2xl font-semibold tabular-nums :class="tile.accent && 'text-accent'">{{ tile.value }}</span>
            <span text-sm text-subtle>{{ tile.detail }}</span>
          </div>
        </div>
        <p m-0 text-sm text-subtle tabular-nums>
          Fibras {{ dietTargets.fiber }} · TMB ~{{ formatNumber(dietTargets.bmr) }} kcal · gasto total ~{{ dietTargets.tdee }} kcal
        </p>
      </section>

      <div flex="~ col" gap-7 md:flex-row md:gap-6 md:items-start>
        <section flex-1 min-w-0 flex="~ col" gap-3>
          <h2 class="section-label" m-0>Divisão das refeições</h2>
          <ul class="card divide-white/5" m-0 p-0 list-none overflow-hidden divide-y tabular-nums>
            <li v-for="meal in dietMeals" :key="meal.id" px-4 py-3 flex="~ col" gap-0.5>
              <span flex justify-between class="text-[15px]" font-semibold>
                <span>{{ meal.name }}{{ meal.tag ? ` ${meal.tag.toLowerCase()}` : '' }}</span>
                <span font-medium text-muted>{{ meal.kcal }} kcal</span>
              </span>
              <span text-sm text-subtle>{{ meal.when }} · {{ meal.protein }} P · {{ meal.carbs }} C · {{ meal.fat }} G</span>
            </li>
          </ul>
        </section>

        <section flex-1 min-w-0 flex="~ col" gap-3>
          <h2 class="section-label" m-0>Dia corrido: marmita no almoço</h2>
          <ol m-0 p-0 list-none flex="~ col" gap-2.5>
            <li v-for="(rule, index) in busyDayRules" :key="rule.title" flex gap-3 text-sm leading-5>
              <span w-6 h-6 rounded-full bg-raised grid place-items-center flex-shrink-0 text-xs text-accent tabular-nums>{{ index + 1 }}</span>
              <span><strong font-semibold>{{ rule.title }}:</strong> <span text-muted>{{ rule.text }}</span></span>
            </li>
          </ol>
        </section>
      </div>

      <section flex="~ col" gap-3>
        <h2 class="section-label" m-0>Dicas</h2>
        <div grid gap-2 md:grid-cols-2 md:gap-2.5>
          <div v-for="tip in dietTips" :key="tip.title" class="card" px-4 py-3.5 flex gap-3>
            <component :is="tip.icon" :size="20" :style="{ color: tip.color }" flex-shrink-0 mt-0.25 />
            <span flex="~ col" gap-0.5>
              <span class="text-[15px]" font-semibold>{{ tip.title }}</span>
              <span text-sm leading-5 text-subtle>{{ tip.text }}</span>
            </span>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
