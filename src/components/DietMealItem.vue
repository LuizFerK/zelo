<script setup lang="ts">
import { Check } from 'lucide-vue-next'
import type { BookRecipe, DietMeal } from '../types'

defineProps<{
  meal: DietMeal
  done: boolean
  recipe?: BookRecipe
}>()

defineEmits<{
  (e: 'toggle'): void
  (e: 'open-recipe', recipe: BookRecipe): void
}>()
</script>

<template>
  <li class="card" min-h-17.5 box-border px-3.5 py-3 md:px-4.5 md:py-4 flex items-center gap-3 md:gap-4 list-none>
    <button
      @click="$emit('toggle')"
      :aria-pressed="done"
      :aria-label="`${done ? 'Desmarcar' : 'Marcar'} ${meal.name}`"
      w-11 h-11 class="-m-2" grid place-items-center flex-shrink-0
    >
      <span
        w-6.5 h-6.5 box-border rounded-full grid place-items-center transition-colors
        :class="done ? 'bg-accent' : 'border-2 border-[#3A3A42]'"
      >
        <Check v-if="done" :size="15" :stroke-width="3" text-ink />
      </span>
    </button>

    <div flex-1 min-w-0 flex="~ col" gap-0.75>
      <div flex items-center gap-2 min-w-0>
        <span class="text-[15px]" md:text-base font-semibold transition-colors :class="done ? 'text-done' : 'text-fg'">{{ meal.name }}</span>
        <span v-if="meal.tag" class="bg-[#8CA9FF]/14 text-[#8CA9FF] text-[11px]" px-1.75 rounded-1.5 leading-4 font-semibold whitespace-nowrap>{{ meal.tag }}</span>
        <span hidden md:inline text-sm text-subtle truncate>{{ meal.when }}</span>
        <span md:hidden ml-auto text-sm text-subtle tabular-nums flex-shrink-0>{{ meal.kcal }} kcal</span>
      </div>
      <button
        v-if="recipe"
        @click="$emit('open-recipe', recipe)"
        text-left text-sm text-subtle md:text-muted truncate hover:text-fg transition-colors
      >
        {{ recipe.title }}<span md:hidden> · {{ meal.protein }} g prot</span>
      </button>
    </div>

    <div hidden md:flex gap-1.5 flex-shrink-0 text-xs tabular-nums>
      <span class="bg-accent/10" px-2 py-0.75 rounded-2 text-accent>{{ meal.protein }}g P</span>
      <span px-2 py-0.75 rounded-2 bg-raised text-muted>{{ meal.carbs }}g C</span>
      <span px-2 py-0.75 rounded-2 bg-raised text-muted>{{ meal.fat }}g G</span>
    </div>
    <span hidden md:block w-18 text-right class="text-[15px]" font-semibold tabular-nums flex-shrink-0>{{ meal.kcal }} kcal</span>
  </li>
</template>
