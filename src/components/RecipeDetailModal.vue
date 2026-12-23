<script setup lang="ts">
import { computed } from 'vue'
import BaseSheet from './BaseSheet.vue'
import type { BookRecipe } from '../types'
import { capitalize, mealCategoryIcons } from '../utils'

const props = defineProps<{
  modelValue: boolean
  recipe: BookRecipe | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'edit'): void
}>()

const meta = computed(() => props.recipe ? mealCategoryIcons[props.recipe.category] : null)

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <BaseSheet :model-value="modelValue && !!recipe" tall @update:model-value="close">
    <template #title>
      <span v-if="meta" w-7.5 h-7.5 rounded-2.5 grid place-items-center flex-shrink-0 :style="{ background: `${meta.color}24`, color: meta.color }">
        <component :is="meta.icon" :size="16" />
      </span>
      <span text-sm font-medium text-muted>{{ recipe?.category }}</span>
    </template>
    <template #action>
      <span v-if="recipe?.fromPlan" class="bg-accent/10" px-2.5 py-1 rounded-2 text-xs font-semibold text-accent>Do plano</span>
      <button v-else @click="emit('edit')" class="btn-ghost" h-9>Editar</button>
    </template>

    <template v-if="recipe">
      <h1 m-0 text-2xl font-semibold tracking-tight leading-tight>{{ capitalize(recipe.title) }}</h1>

      <div v-if="recipe.calories || recipe.protein" flex gap-2 mt-3>
        <span v-if="recipe.calories" px-2.5 py-1 rounded-2 bg-raised tabular-nums text-sm text-muted>{{ recipe.calories }} kcal</span>
        <span class="bg-accent/10" v-if="recipe.protein" px-2.5 py-1 rounded-2  tabular-nums text-sm text-accent>{{ recipe.protein }}g proteína</span>
      </div>

      <section mt-7>
        <h3 class="section-label" mb-3>Ingredientes</h3>
        <ul class="card divide-white/5" m-0 p-0 list-none overflow-hidden divide-y >
          <li class="text-[15px]" v-for="(ingredient, index) in recipe.ingredients" :key="index" flex gap-3 px-4 py-3 >
            <span tabular-nums text-sm text-subtle min-w-14>{{ ingredient.quantity }}</span>
            <span>{{ capitalize(ingredient.name) }}</span>
          </li>
        </ul>
      </section>

      <section mt-7>
        <h3 class="section-label" mb-3>Modo de preparo</h3>
        <ol m-0 p-0 list-none flex="~ col" gap-3>
          <li class="text-[15px]" v-for="(step, index) in recipe.steps" :key="index" flex gap-3  leading-6>
            <span w-6 h-6 mt-0.5 rounded-full bg-raised grid place-items-center flex-shrink-0 tabular-nums text-xs text-accent>{{ index + 1 }}</span>
            <span>{{ capitalize(step) }}</span>
          </li>
        </ol>
      </section>
    </template>

    <template #footer>
      <button @click="close" class="btn-secondary" w-full h-12 text-base>Fechar</button>
    </template>
  </BaseSheet>
</template>
