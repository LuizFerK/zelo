<script setup lang="ts">
import type { BookRecipe } from '../types'
import { capitalize } from '../utils'

defineProps<{
  recipe: BookRecipe
}>()

defineEmits<{
  (e: 'select', recipe: BookRecipe): void
}>()
</script>

<template>
  <button
    @click="$emit('select', recipe)"
    w-42 md:w-full flex-shrink-0 min-h-33 box-border p-4 text-left select-none
    class="card" rounded-5.5 flex="~ col" justify-between gap-6 transition-colors hover:bg-raised
  >
    <span flex="~ col" gap-2>
      <span v-if="recipe.fromPlan" class="bg-accent/10 text-[11px]" self-start px-1.75 py-0.25 rounded-1.5 leading-4 font-semibold text-accent>Do plano</span>
      <span class="text-[15px]" leading-5 font-medium line-clamp-3>{{ capitalize(recipe.title) }}</span>
    </span>
    <span v-if="recipe.calories || recipe.protein" flex flex-wrap gap-1.5>
      <span v-if="recipe.calories" px-2 py-0.5 rounded-2 bg-raised tabular-nums text-xs text-muted>{{ recipe.calories }} kcal</span>
      <span class="bg-accent/10" v-if="recipe.protein" px-2 py-0.5 rounded-2  tabular-nums text-xs text-accent>{{ recipe.protein }}g prot</span>
    </span>
  </button>
</template>
