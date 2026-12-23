<script setup lang="ts">
import { useRoute } from 'vue-router'
import { useEventListener, useLocalStorage } from '@vueuse/core'
import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-vue-next'
import { useAuth } from '../composables/useAuth'
import { navItems, isNavActive } from '../nav'
import ZeloLogo from './ZeloLogo.vue'

const route = useRoute()
const { signOut } = useAuth()
const collapsed = useLocalStorage('zelo:sidebar-collapsed', false)

function toggle() {
  collapsed.value = !collapsed.value
}

function isToggleShortcut(event: KeyboardEvent) {
  return (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'b'
}

useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  if (!isToggleShortcut(event)) return
  event.preventDefault()
  toggle()
})
</script>

<template>
  <nav class="border-white/6 transition-[width]"
    aria-label="Navegação principal"
    h-full flex-shrink-0 flex-col gap-1 bg-panel border-r px-4 py-7 overflow-hidden
    duration-200 ease-out
    :class="collapsed ? 'w-[75px]' : 'w-64'"
  >
    <!-- Collapsed width centers the 18px icons: 16px nav padding + 12px item padding per side, plus the 1px border.
         The wider logo needs less inset to share that center. -->
    <div class="transition-[padding]" flex items-center gap-2.5 pb-6 duration-200 :class="collapsed ? 'px-1.5' : 'px-3'">
      <ZeloLogo :size="30" />
      <span text-lg font-semibold tracking-tight whitespace-nowrap transition-opacity :class="collapsed && 'opacity-0'">Zelo</span>
    </div>

    <router-link
      v-for="item in navItems"
      :key="item.name"
      :to="{ name: item.name }"
      :title="collapsed ? item.label : undefined"
      h-11 px-3 flex items-center gap-3 rounded-xl text-sm whitespace-nowrap transition-colors
      :class="isNavActive(route, item.name) ? 'bg-accent/10 text-accent font-semibold' : 'text-muted font-medium hover:text-fg hover:bg-white/4'"
      :aria-current="isNavActive(route, item.name) ? 'page' : undefined"
    >
      <component :is="item.icon" :size="18" :stroke-width="1.8" flex-shrink-0 />
      <span transition-opacity :class="collapsed && 'opacity-0'">{{ item.label }}</span>
    </router-link>

    <button
      type="button"
      mt-auto h-11 px-3 flex items-center gap-3 rounded-xl text-sm font-medium text-muted whitespace-nowrap
      class="hover:bg-white/4" transition-colors hover:text-fg
      :title="collapsed ? 'Sair' : undefined"
      aria-label="Sair"
      @click="signOut"
    >
      <LogOut :size="18" :stroke-width="1.8" flex-shrink-0 />
      <span transition-opacity :class="collapsed && 'opacity-0'">Sair</span>
    </button>

    <button
      type="button"
      h-11 px-3 flex items-center gap-3 rounded-xl text-sm font-medium text-muted whitespace-nowrap
      class="hover:bg-white/4" transition-colors hover:text-fg
      :title="collapsed ? 'Expandir menu (Ctrl+B)' : undefined"
      :aria-label="collapsed ? 'Expandir menu' : 'Recolher menu'"
      :aria-expanded="!collapsed"
      aria-keyshortcuts="Control+B"
      @click="toggle"
    >
      <component :is="collapsed ? PanelLeftOpen : PanelLeftClose" :size="18" :stroke-width="1.8" flex-shrink-0 />
      <span flex-1 flex items-center justify-between gap-3 transition-opacity :class="collapsed && 'opacity-0'">
        Recolher
        <kbd text-xs font-sans text-faint>Ctrl B</kbd>
      </span>
    </button>
  </nav>
</template>
