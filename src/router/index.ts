import { createRouter, createWebHashHistory } from 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    nav?: string
  }
}

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      name: 'todo',
      path: '/',
      component: () => import('../views/TodoView.vue')
    },
    {
      name: 'diet',
      path: '/diet',
      component: () => import('../views/DietView.vue')
    },
    {
      name: 'diet-guide',
      path: '/diet/guide',
      component: () => import('../views/DietGuideView.vue'),
      meta: { nav: 'diet' }
    },
    {
      path: '/recipes',
      redirect: { name: 'diet', query: { tab: 'receitas' } }
    },
    {
      name: 'shopping',
      path: '/shopping',
      component: () => import('../views/ShoppingView.vue')
    },
    {
      name: 'workouts',
      path: '/workouts',
      component: () => import('../views/WorkoutsView.vue')
    },
    {
      name: 'expenses',
      path: '/expenses',
      component: () => import('../views/ExpensesView.vue')
    }
  ]
})

export default router
