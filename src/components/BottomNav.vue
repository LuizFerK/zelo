<script setup lang="ts">
import { useRoute } from 'vue-router'
import { navItems, isNavActive } from '../nav'

const route = useRoute()
</script>

<template>
  <div class="dock-wrap" fixed inset-x-0 bottom-0 z-40 pointer-events-none>
    <nav class="border-white/8 shadow-black/50 bg-[#1A1A1F]/85"
      aria-label="Navegação principal"
      pointer-events-auto mx-3.5 h-16 p-1.5 flex gap-0.5 rounded-6
      backdrop-blur-xl border  shadow-2xl
    >
      <router-link class="text-[11px]"
        v-for="item in navItems"
        :key="item.name"
        :to="{ name: item.name }"
        flex-1 min-w-0 flex="~ col" items-center justify-center gap-0.5 rounded-4.5  transition-colors
        :class="isNavActive(route, item.name) ? 'bg-accent text-ink font-semibold' : 'text-subtle font-medium hover:text-fg'"
        :aria-current="isNavActive(route, item.name) ? 'page' : undefined"
      >
        <component :is="item.icon" :size="20" :stroke-width="1.8" />
        {{ item.label }}
      </router-link>
    </nav>
  </div>
</template>

<style scoped>
.dock-wrap {
  padding-bottom: calc(1rem + env(safe-area-inset-bottom));
  background: linear-gradient(to bottom, rgba(10, 10, 12, 0), #0A0A0C 65%);
  padding-top: 1.5rem;
}
</style>
