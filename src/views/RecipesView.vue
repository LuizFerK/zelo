<script setup lang="ts">
import { ref, computed, onMounted, nextTick, type ComponentPublicInstance } from 'vue'
import dayjs from 'dayjs'
import { useElementSize } from '@vueuse/core'
import { useRecipes } from '../composables/useRecipes'
import RecipeSection from '../components/RecipeSection.vue'
import RecipeDetailModal from '../components/RecipeDetailModal.vue'
import RecipeFormModal from '../components/RecipeFormModal.vue'
import PageHeader from '../components/PageHeader.vue'
import DietTabs from '../components/DietTabs.vue'
import { Plus, Search } from 'lucide-vue-next'
import { mealCategories } from '../utils'
import type { MealCategory, BookRecipe, Recipe } from '../types'

const { groupedRecipes } = useRecipes()

const search = ref('')
const activeCategory = ref<MealCategory>(currentMealCategory())

const visibleRecipes = computed(() => {
  const term = search.value.trim().toLowerCase()
  if (!term) return groupedRecipes.value

  return Object.fromEntries(
    mealCategories.map(category => [
      category,
      groupedRecipes.value[category].filter(recipe => recipe.title.toLowerCase().includes(term))
    ])
  ) as Record<MealCategory, BookRecipe[]>
})

const sectionRefs: Record<string, HTMLElement | null> = {}

function setSectionRef(category: MealCategory) {
  return (el: Element | ComponentPublicInstance | null) => {
    sectionRefs[category] = el as HTMLElement | null
  }
}

function currentMealCategory(): MealCategory {
  const hour = dayjs().hour()
  if (hour >= 5 && hour < 11) return 'Café da manhã'
  if (hour >= 11 && hour < 14) return 'Almoço'
  if (hour >= 14 && hour < 18) return 'Lanche da tarde'
  return 'Janta'
}

const listRef = ref<HTMLElement | null>(null)
const chipsRef = ref<HTMLElement | null>(null)
const { height: listHeight } = useElementSize(listRef)

// scrollTo on each container instead of scrollIntoView: Chrome runs only one smooth scrollIntoView
// at a time, so scrolling the chip into view cancelled the list scroll and the chips did nothing
function jumpTo(category: MealCategory, behavior: ScrollBehavior = 'smooth') {
  activeCategory.value = category
  const section = sectionRefs[category]
  const list = listRef.value
  if (section && list) {
    list.scrollTo({ top: section.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop - 8, behavior })
  }

  const chip = chipsRef.value?.querySelector<HTMLElement>(`[data-chip="${category}"]`)
  const chips = chipsRef.value
  if (chip && chips) {
    chips.scrollTo({ left: chip.offsetLeft - (chips.clientWidth - chip.offsetWidth) / 2, behavior })
  }
}

onMounted(async () => {
  await nextTick()
  jumpTo(activeCategory.value, 'auto')
})

const showForm = ref(false)
const showDetail = ref(false)
const selectedRecipe = ref<BookRecipe | null>(null)
const editingRecipe = ref<Recipe | null>(null)

function openAdd() {
  editingRecipe.value = null
  showForm.value = true
}

function openDetail(recipe: BookRecipe) {
  selectedRecipe.value = recipe
  showDetail.value = true
}

function openEditFromDetail() {
  const recipe = selectedRecipe.value
  if (!recipe || recipe.fromPlan) return

  showDetail.value = false
  editingRecipe.value = recipe
  showForm.value = true
}
</script>

<template>
  <div h-full flex="~ col">
    <div max-w-5xl w-full mx-auto box-border class="page-x" pt-14 md:pt-10 pb-4 flex="~ col" gap-5>
      <PageHeader eyebrow="Livro de receitas" title="Dieta">
        <template #actions>
          <DietTabs hidden md:grid />
          <label class="border-white/8 focus-within:border-accent/50" hidden md:flex items-center gap-2.5 h-11 w-64 box-border px-3.5 rounded-xl bg-surface border  text-subtle >
            <Search :size="18" flex-shrink-0 />
            <span sr-only>Buscar prato</span>
            <input v-model="search" type="search" placeholder="Buscar prato" flex-1 min-w-0 bg-transparent text-fg text-sm placeholder-subtle />
          </label>
          <button @click="openAdd" class="btn-plus" md:hidden aria-label="Adicionar prato">
            <Plus :size="20" :stroke-width="2.4" />
          </button>
          <button @click="openAdd" class="btn-primary" hidden md:flex>
            <Plus :size="18" :stroke-width="2.4" />
            Novo prato
          </button>
        </template>
      </PageHeader>

      <DietTabs md:hidden />

      <div ref="chipsRef" flex gap-2 overflow-x-auto class="no-scrollbar" relative -mx-5 px-5 md:mx-0 md:px-0 md:flex-wrap>
        <button
          v-for="category in mealCategories"
          :key="category"
          :data-chip="category"
          @click="jumpTo(category)"
          h-9 px-3.5 flex-shrink-0 rounded-full text-sm whitespace-nowrap border transition-colors
          :class="activeCategory === category ? 'bg-fg border-fg text-ink font-semibold' : 'bg-surface border-white/8 text-muted font-medium hover:text-fg'"
        >
          {{ category }}
        </button>
      </div>
    </div>

    <main ref="listRef" flex-1 min-h-0 overflow-y-auto class="no-scrollbar scroll-pad">
      <div max-w-5xl mx-auto class="page-x" flex="~ col" gap-7 pt-2>
        <!-- The last section is as tall as the list so every category can be scrolled to the top -->
        <div
          v-for="category in mealCategories"
          :key="category"
          :ref="setSectionRef(category)"
          :style="category === mealCategories[mealCategories.length - 1] ? { minHeight: `${listHeight}px` } : undefined"
        >
          <RecipeSection
            :category="category"
            :recipes="visibleRecipes[category]"
            @select="openDetail"
          />
        </div>
      </div>
    </main>

    <RecipeDetailModal v-model="showDetail" :recipe="selectedRecipe" @edit="openEditFromDetail" />
    <RecipeFormModal v-model="showForm" :recipe="editingRecipe" />
  </div>
</template>
