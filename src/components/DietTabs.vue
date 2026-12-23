<script setup lang="ts">
import SegmentedTabs from './SegmentedTabs.vue'
import { useDietTab } from '../composables/useDietTab'

const tabs = [
  { id: 'plano', label: 'Plano' },
  { id: 'receitas', label: 'Receitas' }
] as const

const activeTab = useDietTab()
</script>

<template>
  <SegmentedTabs v-model="activeTab" :tabs="tabs" />
</template>
