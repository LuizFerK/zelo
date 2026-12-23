<script setup lang="ts">
import { ref, computed, nextTick } from 'vue'
import { useFinance } from '../composables/useFinance'
import { ChevronLeft } from 'lucide-vue-next'
import BaseSheet from './BaseSheet.vue'
import CategoryGrid from './CategoryGrid.vue'
import type { Category } from '../types'
import { categories } from '../utils'

defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const { addExpense } = useFinance()

const stepTitles = ['Categoria', 'Valor', 'Nome']
const currentStep = ref(1)
const name = ref('')
const category = ref<Category | ''>('')
const amount = ref(0)

const categoryOptions = (Object.keys(categories) as Category[]).map(value => ({ value, ...categories[value] }))

const formattedAmount = computed(() => {
  return amount.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })
})

function handleAmountInput(e: Event) {
  const input = e.target as HTMLInputElement
  const digits = input.value.replace(/\D/g, '')
  amount.value = Number(digits) / 100

  // Force update input value to matches formatted state
  // This fixes cases where value doesn't change (0 -> 0)
  // or when invalid chars are typed
  input.value = amount.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })
}

const amountInput = ref<HTMLInputElement | null>(null)
const nameInput = ref<HTMLInputElement | null>(null)

async function nextStep() {
  if (currentStep.value === 1 && category.value) {
    currentStep.value = 2
    await nextTick()
    amountInput.value?.focus()
  } else if (currentStep.value === 2 && amount.value > 0) {
    currentStep.value = 3
    await nextTick()
    nameInput.value?.focus()
  }
}

function handleSave() {
  if (!name.value || !amount.value || !category.value) return

  addExpense({
    name: name.value,
    category: category.value,
    amount: amount.value
  })
  close()
}

function close() {
  currentStep.value = 1
  name.value = ''
  category.value = ''
  amount.value = 0
  emit('update:modelValue', false)
}
</script>

<template>
  <BaseSheet :model-value="modelValue" tall @update:model-value="close">
    <template #title>
      <button v-if="currentStep > 1" @click="currentStep--" w-9 h-9 -ml-2 grid place-items-center rounded-full text-muted hover:text-fg aria-label="Voltar">
        <ChevronLeft :size="22" />
      </button>
      <h2 m-0 text-xl font-semibold tracking-tight>{{ stepTitles[currentStep - 1] }}</h2>
      <span tabular-nums text-xs text-subtle>{{ currentStep }}/3</span>
    </template>

    <CategoryGrid v-if="currentStep === 1" v-model="category" :options="categoryOptions" />

    <div v-if="currentStep === 2" flex="~ col" items-center pt-8>
      <label for="expense-amount" text-sm text-muted mb-4>Quanto foi?</label>
      <div flex items-baseline justify-center gap-2 w-full>
        <span text-2xl text-subtle font-medium>R$</span>
        <input
          id="expense-amount"
          ref="amountInput"
          type="tel"
          inputmode="numeric"
          autocomplete="off"
          :value="formattedAmount"
          @input="handleAmountInput"
          w-full max-w-60 bg-transparent text-5xl font-bold tracking-tight tabular-nums text-fg text-center
          placeholder="0,00"
          @keydown.enter="nextStep"
        />
      </div>
    </div>

    <div v-if="currentStep === 3">
      <label for="expense-name" text-sm text-muted mb-2 block>Nome da compra</label>
      <input
        id="expense-name"
        ref="nameInput"
        v-model="name"
        type="text"
        autocomplete="off"
        class="field"
        placeholder="Ex: Almoço de domingo"
        @keydown.enter="handleSave"
      />
    </div>

    <template #footer>
      <button
        v-if="currentStep < 3"
        @click="nextStep"
        class="btn-primary" w-full h-12 text-base
        :disabled="(currentStep === 1 && !category) || (currentStep === 2 && !amount)"
      >
        Próximo
      </button>
      <button v-else @click="handleSave" class="btn-primary" w-full h-12 text-base :disabled="!name">
        Salvar
      </button>
    </template>
  </BaseSheet>
</template>
