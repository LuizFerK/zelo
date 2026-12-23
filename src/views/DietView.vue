<script setup lang="ts">
import RecipesView from './RecipesView.vue'
import DietPlanView from './DietPlanView.vue'
import { useDietTab } from '../composables/useDietTab'

const activeTab = useDietTab()
</script>

<template>
  <RecipesView v-if="activeTab === 'receitas'" />
  <DietPlanView v-else />
</template>
