<script setup lang="ts">
import { useRoute } from 'vue-router'
import { navItems } from '../nav'
import ZeloLogo from './ZeloLogo.vue'

const route = useRoute()
</script>

<template>
  <nav class="border-white/6"
    aria-label="Navegação principal"
    w-64 h-full flex-shrink-0 flex-col gap-1 bg-panel border-r  px-4 py-7
  >
    <div flex items-center gap-2.5 px-3 pb-6>
      <ZeloLogo :size="30" />
      <span text-lg font-semibold tracking-tight>Zelo</span>
    </div>

    <router-link
      v-for="item in navItems"
      :key="item.name"
      :to="{ name: item.name }"
      h-11 px-3 flex items-center gap-3 rounded-xl text-sm transition-colors
      :class="route.name === item.name ? 'bg-accent/10 text-accent font-semibold' : 'text-muted font-medium hover:text-fg hover:bg-white/4'"
      :aria-current="route.name === item.name ? 'page' : undefined"
    >
      <component :is="item.icon" :size="18" :stroke-width="1.8" />
      {{ item.label }}
    </router-link>
  </nav>
</template>
