import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export type DietTab = 'plano' | 'receitas'

// The active tab lives in the query string so a reload, or the old /recipes link, lands on the right one
export function useDietTab() {
  const route = useRoute()
  const router = useRouter()

  return computed<DietTab>({
    get: () => (route.query.tab === 'receitas' ? 'receitas' : 'plano'),
    set: tab => {
      router.replace({ query: { ...route.query, tab: tab === 'plano' ? undefined : tab } })
    }
  })
}
