import * as Lucide from 'lucide-vue-next'
import type { CategoryIcon, MealCategory, MealCategoryIcon } from './types'

export function capitalize(text: string): string {
  const trimmed = text.trim()
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
}

export const categories: CategoryIcon = {
  Mercado: { icon: Lucide.ShoppingCart, color: '#A3DC9A' },
  Restaurante: { icon: Lucide.Utensils, color: '#CD5656' },
  Delivery: { icon: Lucide.HamburgerIcon, color: '#B77466' },
  'Uber/99': { icon: Lucide.CarTaxiFront, color: '#FD7979' },
  BlaBlaCar: { icon: Lucide.Luggage, color: '#BBDCE5' },
  Ônibus: { icon: Lucide.BusFront, color: '#BBDCE5' },
  Farmácia: { icon: Lucide.HeartPlus, color: '#8CA9FF' },
  Cinema: { icon: Lucide.Clapperboard, color: '#DEE791' },
  Ingresso: { icon: Lucide.Ticket, color: '#7F55B1' },
  Outros: { icon: Lucide.Box, color: '#f98fa5' },
}

export const mealCategories: MealCategory[] = [
  'Café da manhã',
  'Almoço',
  'Lanche da tarde',
  'Janta',
  'Refeição líquida',
  'Doces'
]

export const mealCategoryIcons: MealCategoryIcon = {
  'Café da manhã': { icon: Lucide.Coffee, color: '#F6C177' },
  'Almoço': { icon: Lucide.UtensilsCrossed, color: '#A3DC9A' },
  'Lanche da tarde': { icon: Lucide.Cookie, color: '#DEE791' },
  'Janta': { icon: Lucide.Moon, color: '#8CA9FF' },
  'Refeição líquida': { icon: Lucide.GlassWater, color: '#BBDCE5' },
  'Doces': { icon: Lucide.Candy, color: '#f98fa5' },
}

type DateLike = Date | { toDate: () => Date } | null | undefined

export function toDate(value: DateLike): Date {
  if (!value) return new Date()
  return value instanceof Date ? value : value.toDate()
}

export function formatCurrency(value: number): string {
  const sign = value < 0 ? '-' : ''
  const formatted = Math.abs(value).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return `${sign}R$ ${formatted}`
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return value.toLocaleString('pt-BR', options)
}

// "terça-feira, 23 de dezembro"; page headers capitalize the first letter
export function todayLabel(): string {
  return new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
}

// "3 a 4 séries de 8 a 12 repetições" -> "3–4 × 8–12"; anything else is shown as written
export function formatSets(sets: string): string {
  const match = sets.match(/^(\d+)(?: a (\d+))? séries? (?:de (\d+)(?: a (\d+))? repetições|(.+))$/)
  if (!match) return sets

  const [, setsMin, setsMax, repsMin, repsMax, rest] = match
  const setsPart = setsMax ? `${setsMin}–${setsMax}` : setsMin
  if (rest) return `${setsPart} × ${rest}`

  const repsPart = repsMax ? `${repsMin}–${repsMax}` : repsMin
  return `${setsPart} × ${repsPart}`
}

// "Puxar (Costas & Bíceps)" -> { name: "Puxar", detail: "Costas & Bíceps" }
export function splitDayLabel(label: string): { name: string; detail: string } {
  const match = label.match(/^(.*?)\s*\((.*)\)$/)
  if (!match) return { name: label, detail: '' }
  return { name: match[1] ?? label, detail: match[2] ?? '' }
}
