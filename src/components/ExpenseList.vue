<script setup lang="ts">
import { computed } from 'vue'
import dayjs from 'dayjs'
import type { Expense } from '../types'
import ExpenseRow from './ExpenseRow.vue'
import { formatCurrency, toDate } from '../utils'

const props = defineProps<{
  expenses: Expense[]
}>()

function dayLabel(day: dayjs.Dayjs): string {
  const today = dayjs().startOf('day')
  if (day.isSame(today, 'day')) return 'Hoje'
  if (day.isSame(today.subtract(1, 'day'), 'day')) return 'Ontem'
  return day.toDate().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric' })
}

const groups = computed(() => {
  const byDay = new Map<string, Expense[]>()
  props.expenses.forEach(expense => {
    const key = dayjs(toDate(expense.createdAt)).format('YYYY-MM-DD')
    byDay.set(key, [...(byDay.get(key) ?? []), expense])
  })

  return [...byDay.entries()].map(([key, items]) => ({
    key,
    label: dayLabel(dayjs(key)),
    total: items.reduce((acc, expense) => acc + expense.amount, 0),
    items
  }))
})
</script>

<template>
  <div flex="~ col" gap-5>
    <section v-for="group in groups" :key="group.key" flex="~ col" gap-2.5>
      <div flex items-center justify-between px-1>
        <h3 class="text-[15px]" m-0  font-semibold first-letter:uppercase>{{ group.label }}</h3>
        <span class="text-[13px]" tabular-nums  text-subtle>{{ formatCurrency(-group.total) }}</span>
      </div>
      <div class="card divide-white/5" overflow-hidden divide-y >
        <ExpenseRow v-for="expense in group.items" :key="expense.id" :expense="expense" />
      </div>
    </section>

    <div v-if="expenses.length === 0" text-center text-subtle py-16>
      Nenhuma compra registrada
    </div>
  </div>
</template>
