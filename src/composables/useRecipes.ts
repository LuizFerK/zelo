import { ref, computed } from 'vue'
import { db } from '../firebase'
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
  query,
  orderBy
} from 'firebase/firestore'
import { capitalize, mealCategories } from '../utils'
import type { BookRecipe, Recipe, RecipeInput, MealCategory } from '../types'
import { planRecipes } from '../data/diet'
import { queueWrite, reportSnapshot } from './useSyncStatus'

const recipes = ref<Recipe[]>([])
const loading = ref(true)

// Singleton state
let initialized = false

export function useRecipes() {
  if (!initialized) {
    init()
    initialized = true
  }

  const groupedRecipes = computed(() => {
    const groups = Object.fromEntries(
      mealCategories.map(category => [category, [] as BookRecipe[]])
    ) as Record<MealCategory, BookRecipe[]>

    for (const recipe of [...planRecipes, ...recipes.value]) {
      groups[recipe.category]?.push(recipe)
    }

    return groups
  })

  function addRecipe(recipe: RecipeInput) {
    queueWrite(addDoc(collection(db, 'recipes'), {
      ...normalizeRecipe(recipe),
      createdAt: serverTimestamp()
    }))
  }

  function updateRecipe(id: string, recipe: RecipeInput) {
    queueWrite(updateDoc(doc(db, 'recipes', id), { ...normalizeRecipe(recipe) }))
  }

  return {
    recipes,
    groupedRecipes,
    loading,
    addRecipe,
    updateRecipe
  }
}

function normalizeRecipe(recipe: RecipeInput): RecipeInput {
  return {
    ...recipe,
    title: capitalize(recipe.title),
    ingredients: recipe.ingredients.map(ingredient => ({ ...ingredient, name: capitalize(ingredient.name) })),
    steps: recipe.steps.map(capitalize)
  }
}

function init() {
  const recipesQuery = query(collection(db, 'recipes'), orderBy('createdAt', 'desc'))
  onSnapshot(recipesQuery, { includeMetadataChanges: true }, snapshot => {
    recipes.value = snapshot.docs.map(snap => ({
      id: snap.id,
      ...snap.data({ serverTimestamps: 'estimate' })
    } as Recipe))
    loading.value = false
    reportSnapshot('recipes', snapshot)
  })
}
