import { Timestamp } from 'firebase/firestore'
import type { LucideIcon } from 'lucide-vue-next'

export type Category =
  | 'Mercado'
  | 'Restaurante'
  | 'Delivery'
  | 'Uber/99'
  | 'BlaBlaCar'
  | 'Ônibus'
  | 'Farmácia'
  | 'Cinema'
  | 'Ingresso'
  | 'Outros'

export interface Expense {
  id: string
  name: string
  category: Category
  amount: number
  createdAt: Timestamp
  // Set only on expenses imported from bank notifications; manual ones have no source
  source?: 'notification'
}

export interface ExpenseInput {
  name: string
  category: Category
  amount: number
}

export type CategoryIcon = {
  [key in Category]: {
    icon: LucideIcon
    color: string
  }
}

export type MealCategory =
  | 'Café da manhã'
  | 'Almoço'
  | 'Lanche da tarde'
  | 'Janta'
  | 'Refeição líquida'
  | 'Doces'

export interface Ingredient {
  quantity: string
  name: string
}

export interface RecipeInput {
  title: string
  category: MealCategory
  ingredients: Ingredient[]
  steps: string[]
  calories?: number
  protein?: number
}

interface RecipeBase extends RecipeInput {
  id: string
}

// A user's recipe, stored in Firestore. `fromPlan` is only a type-level discriminant, never persisted.
export interface Recipe extends RecipeBase {
  fromPlan?: false
  createdAt: Timestamp
}

// Read-only recipe bundled with the diet plan
export interface PlanRecipe extends RecipeBase {
  fromPlan: true
}

// What the recipe book shows; narrowing on `fromPlan` tells which ones can be edited
export type BookRecipe = Recipe | PlanRecipe

export type MealCategoryIcon = {
  [key in MealCategory]: {
    icon: LucideIcon
    color: string
  }
}

export interface ListItem {
  id: string
  title: string
  completed: boolean
  order: number
  createdAt: Timestamp
}

export type ListItemInput = Omit<ListItem, 'id' | 'createdAt'>

export type WorkoutDayId = 'a' | 'b' | 'c'

export interface Exercise {
  id: string
  name: string
  sets: string
}

export interface MuscleGroup {
  name: string
  exercises: Exercise[]
}

export interface WorkoutDay {
  id: WorkoutDayId
  label: string
  groups: MuscleGroup[]
}

export type DietMealId = 'cafe' | 'almoco' | 'lanche' | 'jantar'

export interface Macros {
  kcal: number
  protein: number
  carbs: number
  fat: number
}

export interface DietMeal extends Macros {
  id: DietMealId
  name: string
  tag?: string
  when: string
}

export interface DietLog {
  meals: Partial<Record<DietMealId, boolean>>
  water: number
}

export interface EssentialsGroup {
  name: string
  items: string[]
}
