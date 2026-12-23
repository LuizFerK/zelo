<script setup lang="ts">
import type { BookRecipe, MealCategory } from '../types'
import { mealCategoryIcons } from '../utils'
import RecipeCard from './RecipeCard.vue'

const props = defineProps<{
  category: MealCategory
  recipes: BookRecipe[]
}>()

defineEmits<{
  (e: 'select', recipe: BookRecipe): void
}>()

const { icon, color } = mealCategoryIcons[props.category]
</script>

<template>
  <section flex="~ col" gap-3.5>
    <div flex items-center gap-2.5>
      <span w-7.5 h-7.5 rounded-2.5 grid place-items-center flex-shrink-0 :style="{ background: `${color}24`, color }">
        <component :is="icon" :size="16" />
      </span>
      <h2 class="text-[17px]" m-0 flex-1  md:text-lg font-semibold>{{ category }}</h2>
      <span text-sm text-subtle>{{ recipes.length }} {{ recipes.length === 1 ? 'prato' : 'pratos' }}</span>
    </div>

    <div
      v-if="recipes.length"
      class="recipe-row no-scrollbar"
      flex gap-2.5 overflow-x-auto -mx-5 px-5 md:mx-0 md:px-0 md:grid md:gap-3 md:overflow-visible
    >
      <RecipeCard
        v-for="recipe in recipes"
        :key="recipe.id"
        :recipe="recipe"
        @select="$emit('select', recipe)"
      />
    </div>
    <div v-else text-sm text-subtle py-1>
      Nenhum prato cadastrado ainda
    </div>
  </section>
</template>

<style scoped>
@media (min-width: 768px) {
  .recipe-row {
    grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  }
}
</style>
