<script setup lang="ts">
import { computed } from 'vue'
import dayjs from 'dayjs'
import { Zap } from 'lucide-vue-next'
import type { Expense } from '../types'
import { capitalize, categories, formatCurrency, toDate } from '../utils'

const props = defineProps<{
  expense: Expense
}>()

const category = computed(() => categories[props.expense.category])
const time = computed(() => dayjs(toDate(props.expense.createdAt)).format('HH:mm'))
</script>

<template>
  <div flex items-center gap-3 md:gap-3.5 px-3.5 md:px-4 py-3 select-none>
    <span w-10 h-10 rounded-3 grid place-items-center flex-shrink-0 :style="{ background: `${category.color}24`, color: category.color }">
      <component :is="category.icon" :size="20" />
    </span>
    <span flex-1 min-w-0 flex="~ col" gap-0.5>
      <span class="text-[15px]"  font-medium truncate>{{ capitalize(expense.name) }}</span>
      <span class="md:text-[13px]" text-xs text-subtle flex items-center gap-1>
        {{ expense.category }} · {{ time }}
        <Zap v-if="expense.source === 'notification'" :size="12" aria-label="Importado automaticamente" />
      </span>
    </span>
    <span tabular-nums text-sm font-semibold text-negative whitespace-nowrap>{{ formatCurrency(-expense.amount) }}</span>
  </div>
</template>
