<script setup lang="ts">
import BaseSheet from './BaseSheet.vue'
import { useConfirmModal } from '../composables/useConfirmModal'

const { state, selectButton, dismiss } = useConfirmModal()

const variantClass: Record<string, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  danger: 'btn-danger'
}
</script>

<template>
  <BaseSheet :model-value="state.visible" :close-label="null" @update:model-value="dismiss">
    <template #title>
      <p text-lg font-medium leading-snug>{{ state.message }}</p>
    </template>

    <div flex gap-2.5 :class="state.buttons.length > 2 ? 'flex-col' : 'flex-row'">
      <button
        v-for="button in state.buttons"
        :key="button.label"
        @click="selectButton(button.value)"
        flex-1
        :class="variantClass[button.variant]"
      >
        {{ button.label }}
      </button>
    </div>
  </BaseSheet>
</template>
