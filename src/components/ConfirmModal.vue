<script setup lang="ts">
import { computed } from 'vue'
import BaseSheet from './BaseSheet.vue'
import { useConfirmModal } from '../composables/useConfirmModal'

const { state, selectButton, dismiss } = useConfirmModal()

// flex-1 only applies in a row: in a column its 0% basis overrides h-12 and squashes the buttons
const stacked = computed(() => state.buttons.length > 2)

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

    <div flex gap-2.5 :class="stacked ? 'flex-col' : 'flex-row'">
      <button
        v-for="button in state.buttons"
        :key="button.label"
        @click="selectButton(button.value)"
        h-12 text-base
        :class="[variantClass[button.variant], { 'flex-1': !stacked }]"
      >
        {{ button.label }}
      </button>
    </div>
  </BaseSheet>
</template>
