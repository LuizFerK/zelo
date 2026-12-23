<script setup lang="ts">
import { computed } from 'vue'
import { CloudOff, RefreshCw } from 'lucide-vue-next'
import { useSyncStatus } from '../composables/useSyncStatus'

const { online, hasPending } = useSyncStatus()

const status = computed(() => {
  if (!online.value) {
    return hasPending.value
      ? { icon: CloudOff, text: 'Offline · alterações na fila', spin: false }
      : { icon: CloudOff, text: 'Offline · mostrando dados salvos', spin: false }
  }
  if (hasPending.value) return { icon: RefreshCw, text: 'Sincronizando…', spin: true }
  return null
})
</script>

<template>
  <Transition name="pill">
    <div
      v-if="status"
      role="status"
      class="sync-pill border-white/10"
      fixed z-40 left="1/2" flex items-center gap-2 h-9 px-3.5 rounded-full
      bg="raised/90" backdrop-blur-xl border  shadow-lg
      text-xs font-medium text-muted whitespace-nowrap
    >
      <component :is="status.icon" :size="14" :class="status.spin ? 'animate-spin text-accent' : 'text-negative'" />
      {{ status.text }}
    </div>
  </Transition>
</template>

<style scoped>
.sync-pill {
  top: calc(0.75rem + env(safe-area-inset-top));
  transform: translateX(-50%);
}

.pill-enter-active,
.pill-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.pill-enter-from,
.pill-leave-to {
  opacity: 0;
  transform: translate(-50%, -8px);
}
</style>
