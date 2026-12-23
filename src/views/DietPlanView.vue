<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { BookOpen, Clock, ShoppingBasket } from 'lucide-vue-next'
import PageHeader from '../components/PageHeader.vue'
import DietTabs from '../components/DietTabs.vue'
import DietProgressCard from '../components/DietProgressCard.vue'
import DietMealItem from '../components/DietMealItem.vue'
import EssentialsSheet from '../components/EssentialsSheet.vue'
import RecipeDetailModal from '../components/RecipeDetailModal.vue'
import Spinner from '../components/Spinner.vue'
import { useDietLog } from '../composables/useDietLog'
import { dietMeals, suggestedRecipe } from '../data/diet'
import type { BookRecipe } from '../types'
import { todayLabel } from '../utils'

const { log, loading, eaten, doneCount, dayIndex, toggleMeal, addWater } = useDietLog()

const today = todayLabel()

const meals = computed(() => dietMeals.map(meal => ({
  meal,
  done: !!log.value.meals[meal.id],
  recipe: suggestedRecipe(meal.id, dayIndex.value)
})))

const essentialsOpen = ref(false)
// Mounted on first use so the shopping list listener only starts when the sheet is actually needed
const essentialsMounted = ref(false)
const recipeOpen = ref(false)
const selectedRecipe = ref<BookRecipe | null>(null)

async function openEssentials() {
  essentialsMounted.value = true
  await nextTick()
  essentialsOpen.value = true
}

function openRecipe(recipe: BookRecipe) {
  selectedRecipe.value = recipe
  recipeOpen.value = true
}
</script>

<template>
  <div h-full overflow-y-auto class="no-scrollbar scroll-pad">
    <div max-w-5xl mx-auto class="page-x" pt-14 md:pt-10 flex="~ col" gap-5>
      <PageHeader :eyebrow="today" title="Dieta">
        <template #actions>
          <DietTabs hidden md:grid />
          <button @click="openEssentials" class="btn-ghost md:btn-secondary" w-11 px-0 md:w-auto md:px-4 flex items-center justify-center gap-2 aria-label="Repor essenciais">
            <ShoppingBasket :size="18" />
            <span hidden md:inline>Repor essenciais</span>
          </button>
          <router-link :to="{ name: 'diet-guide' }" class="btn-ghost md:btn-secondary" w-11 px-0 md:w-auto md:px-4 flex items-center justify-center gap-2 aria-label="Guia do plano">
            <BookOpen :size="18" />
            <span hidden md:inline>Guia do plano</span>
          </router-link>
        </template>
      </PageHeader>

      <DietTabs md:hidden />

      <Spinner v-if="loading" />
      <div v-else flex="~ col" gap-4 md:flex-row md:items-start md:gap-5>
        <aside flex="~ col" gap-3 md:order-2 md:w-90 md:flex-shrink-0>
          <DietProgressCard :eaten="eaten" :water-steps="log.water" @add-water="addWater()" />

          <router-link
            :to="{ name: 'diet-guide' }"
            class="bg-accent/6 border-accent/16 hover:bg-accent/10"
            hidden md:flex gap-3.5 px-5 py-4 rounded-5 border transition-colors
          >
            <Clock :size="20" text-accent flex-shrink-0 mt-0.5 />
            <span flex="~ col" gap-0.5>
              <span class="text-[15px]" font-semibold>Dia corrido?</span>
              <span text-sm text-muted>Veja as 4 regras para pedir marmita sem sair do plano.</span>
            </span>
          </router-link>
        </aside>

        <section aria-labelledby="meals-title" flex-1 min-w-0 flex="~ col" gap-2.5 md:order-1>
          <div flex justify-between items-baseline>
            <h2 id="meals-title" class="section-label" m-0>Refeições</h2>
            <span text-sm text-subtle tabular-nums>{{ doneCount }} de {{ dietMeals.length }}</span>
          </div>
          <ul m-0 p-0 flex="~ col" gap-2 md:gap-2.5>
            <DietMealItem
              v-for="item in meals"
              :key="item.meal.id"
              :meal="item.meal"
              :done="item.done"
              :recipe="item.recipe"
              @toggle="toggleMeal(item.meal.id)"
              @open-recipe="openRecipe"
            />
          </ul>
        </section>
      </div>
    </div>

    <EssentialsSheet v-if="essentialsMounted" v-model="essentialsOpen" />
    <RecipeDetailModal v-model="recipeOpen" :recipe="selectedRecipe" />
  </div>
</template>
