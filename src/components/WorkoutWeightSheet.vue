<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'
import BaseSheet from './BaseSheet.vue'

const props = defineProps<{
  modelValue: boolean
  exerciseName: string
  initialValue: number | undefined
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'save', weight: number): void
}>()

const weight = ref<number | undefined>(undefined)
const weightInput = ref<HTMLInputElement | null>(null)

watch(() => props.modelValue, async (open) => {
  if (!open) return
  weight.value = props.initialValue
  await nextTick()
  weightInput.value?.focus()
})

function handleSave() {
  if (!weight.value || weight.value <= 0) return
  emit('save', Math.round(weight.value))
  close()
}

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <BaseSheet :model-value="modelValue" :title="exerciseName" @update:model-value="close">
    <label for="weight-input" text-sm text-muted mb-2 block>Peso (kg)</label>
    <input
      id="weight-input"
      ref="weightInput"
      v-model.number="weight"
      type="number"
      inputmode="numeric"
      autocomplete="off"
      class="field"
      tabular-nums
      placeholder="Ex: 20"
      @keydown.enter="handleSave"
    />

    <template #footer>
      <button @click="handleSave" class="btn-primary" w-full h-12 text-base :disabled="!weight || weight <= 0">
        Salvar
      </button>
    </template>
  </BaseSheet>
</template>
