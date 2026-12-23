<script setup lang="ts">
import { ref, nextTick, watch } from 'vue'
import BaseSheet from './BaseSheet.vue'

const props = defineProps<{
  modelValue: boolean
  heading: string
  placeholder: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'add', title: string): void
}>()

const title = ref('')
const titleInput = ref<HTMLInputElement | null>(null)

watch(() => props.modelValue, async (open) => {
  if (!open) return
  title.value = ''
  await nextTick()
  titleInput.value?.focus()
})

function handleSave() {
  if (!title.value.trim()) return
  emit('add', title.value.trim())
  close()
}

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <BaseSheet :model-value="modelValue" :title="heading" @update:model-value="close">
    <label for="simple-list-title" text-sm text-muted mb-2 block>Título</label>
    <input
      id="simple-list-title"
      ref="titleInput"
      v-model="title"
      type="text"
      autocomplete="off"
      class="field"
      :placeholder="placeholder"
      @keydown.enter="handleSave"
    />

    <template #footer>
      <button @click="handleSave" class="btn-primary" w-full h-12 text-base :disabled="!title.trim()">
        Salvar
      </button>
    </template>
  </BaseSheet>
</template>
