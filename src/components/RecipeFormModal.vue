<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRecipes } from '../composables/useRecipes'
import { ChevronLeft, Plus, Trash2 } from 'lucide-vue-next'
import BaseSheet from './BaseSheet.vue'
import CategoryGrid from './CategoryGrid.vue'
import type { Ingredient, MealCategory, Recipe, RecipeInput } from '../types'
import { mealCategoryIcons, mealCategories } from '../utils'

const props = defineProps<{
  modelValue: boolean
  recipe?: Recipe | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const { addRecipe, updateRecipe } = useRecipes()

const stepTitles = ['Categoria', 'Informações', 'Ingredientes', 'Modo de preparo']
const totalSteps = stepTitles.length
const currentStep = ref(1)
const stepTitle = computed(() => stepTitles[currentStep.value - 1])
const categoryOptions = mealCategories.map(category => ({ value: category, ...mealCategoryIcons[category] }))

const title = ref('')
const category = ref<MealCategory | ''>('')
const ingredients = ref<Ingredient[]>([{ quantity: '', name: '' }])
const steps = ref<string[]>([''])
const calories = ref<number | undefined>(undefined)
const protein = ref<number | undefined>(undefined)

watch([() => props.modelValue, () => props.recipe], ([open]) => {
  if (!open) return

  currentStep.value = 1

  if (props.recipe) {
    title.value = props.recipe.title
    category.value = props.recipe.category
    ingredients.value = props.recipe.ingredients.map(ingredient => ({ ...ingredient }))
    steps.value = [...props.recipe.steps]
    calories.value = props.recipe.calories
    protein.value = props.recipe.protein
  } else {
    title.value = ''
    category.value = ''
    ingredients.value = [{ quantity: '', name: '' }]
    steps.value = ['']
    calories.value = undefined
    protein.value = undefined
  }
}, { immediate: true })

function nextStep() {
  if (currentStep.value < totalSteps) currentStep.value++
}

function backStep() {
  if (currentStep.value > 1) currentStep.value--
}

function addIngredientRow() {
  ingredients.value.push({ quantity: '', name: '' })
}

function removeIngredientRow(index: number) {
  ingredients.value.splice(index, 1)
}

function addStepRow() {
  steps.value.push('')
}

function removeStepRow(index: number) {
  steps.value.splice(index, 1)
}

function handleSave() {
  if (!title.value || !category.value) return

  const payload: RecipeInput = {
    title: title.value,
    category: category.value,
    ingredients: ingredients.value.filter(ingredient => ingredient.name.trim()),
    steps: steps.value.map(step => step.trim()).filter(step => step),
    ...(calories.value ? { calories: calories.value } : {}),
    ...(protein.value ? { protein: protein.value } : {})
  }

  if (props.recipe) {
    updateRecipe(props.recipe.id, payload)
  } else {
    addRecipe(payload)
  }
  close()
}

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <BaseSheet :model-value="modelValue" tall @update:model-value="close">
    <template #title>
      <button v-if="currentStep > 1" @click="backStep" w-9 h-9 -ml-2 grid place-items-center rounded-full text-muted hover:text-fg aria-label="Voltar">
        <ChevronLeft :size="22" />
      </button>
      <h2 m-0 text-xl font-semibold tracking-tight>{{ stepTitle }}</h2>
      <span tabular-nums text-xs text-subtle>{{ currentStep }}/{{ totalSteps }}</span>
    </template>

    <CategoryGrid v-if="currentStep === 1" v-model="category" :options="categoryOptions" />

    <div v-if="currentStep === 2" flex="~ col" gap-5>
      <div>
        <label for="recipe-title" text-sm text-muted mb-2 block>Nome do prato</label>
        <input id="recipe-title" v-model="title" type="text" autocomplete="off" class="field" placeholder="Ex: Omelete de queijo" autofocus />
      </div>
      <div grid grid-cols-2 gap-3>
        <div>
          <label for="recipe-calories" text-sm text-muted mb-2 block>Calorias (kcal)</label>
          <input id="recipe-calories" v-model.number="calories" type="number" inputmode="numeric" autocomplete="off" placeholder="Opcional" class="field" tabular-nums />
        </div>
        <div>
          <label for="recipe-protein" text-sm text-muted mb-2 block>Proteínas (g)</label>
          <input id="recipe-protein" v-model.number="protein" type="number" inputmode="numeric" autocomplete="off" placeholder="Opcional" class="field" tabular-nums />
        </div>
      </div>
    </div>

    <div v-if="currentStep === 3" flex="~ col" gap-2>
      <div v-for="(ingredient, index) in ingredients" :key="index" flex gap-2 items-center>
        <input v-model="ingredient.quantity" type="text" autocomplete="off" placeholder="Qtd." aria-label="Quantidade" class="field" w-24 flex-shrink-0 />
        <input v-model="ingredient.name" type="text" autocomplete="off" placeholder="Ingrediente" aria-label="Ingrediente" class="field" flex-1 min-w-0 />
        <button @click="removeIngredientRow(index)" w-11 h-11 grid place-items-center flex-shrink-0 rounded-xl text-faint hover:text-fg aria-label="Remover ingrediente">
          <Trash2 :size="18" />
        </button>
      </div>
      <button @click="addIngredientRow" class="btn-ghost" self-start flex items-center gap-1.5 text-accent mt-1>
        <Plus :size="16" /> Ingrediente
      </button>
    </div>

    <div v-if="currentStep === 4" flex="~ col" gap-2>
      <div v-for="(_, index) in steps" :key="index" flex gap-2 items-center>
        <span w-6 h-6 rounded-full bg-raised grid place-items-center flex-shrink-0 tabular-nums text-xs text-accent>{{ index + 1 }}</span>
        <input v-model="steps[index]" type="text" autocomplete="off" placeholder="Descreva a etapa" :aria-label="`Etapa ${index + 1}`" class="field" flex-1 min-w-0 />
        <button @click="removeStepRow(index)" w-11 h-11 grid place-items-center flex-shrink-0 rounded-xl text-faint hover:text-fg aria-label="Remover etapa">
          <Trash2 :size="18" />
        </button>
      </div>
      <button @click="addStepRow" class="btn-ghost" self-start flex items-center gap-1.5 text-accent mt-1>
        <Plus :size="16" /> Etapa
      </button>
    </div>

    <template #footer>
      <button
        v-if="currentStep < totalSteps"
        @click="nextStep"
        class="btn-primary" w-full h-12 text-base
        :disabled="(currentStep === 1 && !category) || (currentStep === 2 && !title)"
      >
        Próximo
      </button>
      <button v-else @click="handleSave" class="btn-primary" w-full h-12 text-base :disabled="!title || !category">
        Salvar
      </button>
    </template>
  </BaseSheet>
</template>
