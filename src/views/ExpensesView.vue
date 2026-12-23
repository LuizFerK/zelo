<script setup lang="ts">
import { ref, computed } from 'vue'
import { useFinance } from '../composables/useFinance'
import ExpenseList from '../components/ExpenseList.vue'
import ExpenseModal from '../components/ExpenseModal.vue'
import PageHeader from '../components/PageHeader.vue'
import Spinner from '../components/Spinner.vue'
import { Plus } from 'lucide-vue-next'
import { useConfirmModal } from '../composables/useConfirmModal'
import { categories, formatCurrency } from '../utils'
import type { Category } from '../types'

const { balance, spent, averagePerDay, lastSevenDays, dailyAmount, expenses, loading, clearAll } = useFinance()
const { confirmModal } = useConfirmModal()
const showAddModal = ref(false)

const month = new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

async function handleClearAll() {
  if (await confirmModal('Remover todos os gastos registrados?')) {
    clearAll()
  }
}

const CHART_HEIGHT = 72

const chart = computed(() => {
  const scale = Math.max(dailyAmount, ...lastSevenDays.value.map(day => day.total))
  return {
    budgetOffset: `${(dailyAmount / scale) * CHART_HEIGHT}px`,
    bars: lastSevenDays.value.map(day => ({
      key: day.date.toISOString(),
      label: day.date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', ''),
      height: `${Math.max((day.total / scale) * CHART_HEIGHT, 4)}px`,
      isToday: day.isToday,
      title: `${formatCurrency(day.total)}`
    }))
  }
})

const byCategory = computed(() => {
  const totals = new Map<Category, number>()
  expenses.value.forEach(expense => totals.set(expense.category, (totals.get(expense.category) ?? 0) + expense.amount))
  const sorted = [...totals.entries()].sort((a, b) => b[1] - a[1])
  const max = sorted[0]?.[1] ?? 1
  return sorted.map(([category, total]) => ({
    category,
    total,
    width: `${(total / max) * 100}%`,
    color: categories[category].color
  }))
})
</script>

<template>
  <div h-full overflow-y-auto class="no-scrollbar scroll-pad">
    <div max-w-5xl mx-auto class="page-x" pt-14 md:pt-10 flex="~ col" gap-5 md:gap-7>
      <PageHeader :eyebrow="month" title="Gastos">
        <template #actions>
          <button v-if="expenses.length" @click="handleClearAll" class="btn-ghost" hidden md:block>Limpar tudo</button>
          <button @click="showAddModal = true" class="btn-plus" md:hidden aria-label="Adicionar compra">
            <Plus :size="20" :stroke-width="2.4" />
          </button>
          <button @click="showAddModal = true" class="btn-primary" hidden md:flex>
            <Plus :size="18" :stroke-width="2.4" />
            Nova compra
          </button>
        </template>
      </PageHeader>

      <Spinner v-if="loading" />
      <div v-else flex="~ col" md:flex-row md:flex-wrap md:items-start gap-5>
        <div flex="~ col" gap-5 min-w-0 style="flex: 1 1 340px">
          <section class="card" rounded-6 p-5 md:p-6 flex="~ col" gap-5 relative overflow-hidden>
            <div flex="~ col" gap-1.5>
              <span text-sm text-muted>Saldo disponível</span>
              <span
                class="text-[44px] md:text-[56px]" leading-none font-bold tracking-tight tabular-nums
                :class="balance < 0 ? 'text-negative' : 'text-fg'"
              >{{ formatCurrency(balance) }}</span>
            </div>

            <div flex items-end gap-2 md:gap-2.5 relative role="img" aria-label="Gastos dos últimos 7 dias">
              <div class="border-accent/35" absolute inset-x-0 border-t border-dashed  :style="{ bottom: `calc(${chart.budgetOffset} + 22px)` }" aria-hidden="true" />
              <div class="h-[94px]" v-for="bar in chart.bars" :key="bar.key" flex-1 flex="~ col" items-center justify-end gap-1.5  :title="bar.title">
                <div w-full rounded-1.5 md:rounded-2 :class="bar.isToday ? 'bg-accent' : 'bg-[#2A2A31]'" :style="{ height: bar.height }" />
                <span class="text-[11px]"  md:text-xs capitalize :class="bar.isToday ? 'text-fg font-semibold' : 'text-subtle'">{{ bar.label }}</span>
              </div>
            </div>

            <div grid grid-cols-2 md:grid-cols-3 gap-2>
              <div rounded-3.5 bg-raised px-3 py-2.5 flex="~ col" gap-0.5 min-w-0>
                <span text-xs text-subtle truncate>Orçamento/dia</span>
                <span tabular-nums text-sm font-semibold truncate>{{ formatCurrency(dailyAmount) }}</span>
              </div>
              <div rounded-3.5 bg-raised px-3 py-2.5 hidden md:flex flex-col gap-0.5 min-w-0>
                <span text-xs text-subtle truncate>Média real</span>
                <span tabular-nums text-sm font-semibold truncate>{{ formatCurrency(averagePerDay) }}</span>
              </div>
              <div rounded-3.5 bg-raised px-3 py-2.5 flex="~ col" gap-0.5 min-w-0>
                <span text-xs text-subtle truncate>Gasto no mês</span>
                <span tabular-nums text-sm font-semibold truncate>{{ formatCurrency(spent) }}</span>
              </div>
            </div>
          </section>

          <section v-if="byCategory.length" hidden md:flex class="card" rounded-6 p-6 flex-col gap-4>
            <h2 m-0 text-base font-semibold>Por categoria</h2>
            <div v-for="row in byCategory" :key="row.category" flex="~ col" gap-1.5>
              <div flex justify-between text-sm>
                <span>{{ row.category }}</span>
                <span tabular-nums text-muted>{{ formatCurrency(row.total) }}</span>
              </div>
              <div h-1.5 rounded-full bg-track>
                <div h-full rounded-full :style="{ width: row.width, background: row.color }" />
              </div>
            </div>
          </section>
        </div>

        <section min-w-0 style="flex: 1.4 1 420px" flex="~ col" gap-4>
          <div flex items-center justify-between md:px-1>
            <h2 m-0 text-base font-semibold>Compras recentes</h2>
            <button v-if="expenses.length" @click="handleClearAll" text-sm text-muted hover:text-fg h-9 md:hidden>Limpar tudo</button>
            <span v-if="expenses.length" hidden md:inline text-sm text-subtle>{{ expenses.length }} no mês</span>
          </div>
          <ExpenseList :expenses="expenses" />
        </section>
      </div>
    </div>

    <ExpenseModal v-model="showAddModal" />
  </div>
</template>
