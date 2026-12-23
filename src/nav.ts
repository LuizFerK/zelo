import { ListChecks, ShoppingCart, Salad, Dumbbell, PiggyBank } from 'lucide-vue-next'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import type { LucideIcon } from 'lucide-vue-next'

export interface NavItem {
  name: string
  label: string
  icon: LucideIcon
}

export const navItems: NavItem[] = [
  { name: 'todo', label: 'Tarefas', icon: ListChecks },
  { name: 'shopping', label: 'Mercado', icon: ShoppingCart },
  { name: 'diet', label: 'Dieta', icon: Salad },
  { name: 'workouts', label: 'Treinos', icon: Dumbbell },
  { name: 'expenses', label: 'Gastos', icon: PiggyBank }
]

// Sub-pages (like the diet guide) declare which nav entry they belong to through meta.nav
export function isNavActive(route: RouteLocationNormalizedLoaded, name: string): boolean {
  return (route.meta.nav ?? route.name) === name
}
