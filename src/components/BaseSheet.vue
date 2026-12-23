<script setup lang="ts">
withDefaults(defineProps<{
  modelValue: boolean
  title?: string
  tall?: boolean
  closeLabel?: string | null
}>(), {
  title: '',
  tall: false,
  closeLabel: 'Cancelar'
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

function close() {
  emit('update:modelValue', false)
}
</script>

<template>
  <Teleport to="body">
    <Transition name="sheet">
      <div
        v-if="modelValue"
        fixed inset-0 z-50 flex items-end md:items-center justify-center bg="black/60" backdrop-blur-sm
        @click.self="close"
      >
        <div
          role="dialog"
          aria-modal="true"
          class="sheet-card border-t border-white/8 md:border"
          w-full md:max-w-lg flex="~ col" bg-panel rounded-t-7 md:rounded-6
          shadow-2xl px-6 pt-3 md:pt-6
          :class="tall ? 'h-[88dvh] md:h-[min(80dvh,720px)]' : ''"
        >
          <div md:hidden mx-auto mb-4 w-10 h-1 rounded-full bg="white/15" />

          <div flex items-center justify-between gap-3 mb-6>
            <div flex items-center gap-2 min-w-0>
              <slot name="title">
                <h2 text-xl font-semibold tracking-tight truncate>{{ title }}</h2>
              </slot>
            </div>
            <slot name="action">
              <button v-if="closeLabel" @click="close" text-sm text-muted hover:text-fg h-10 px-1 flex-shrink-0>
                {{ closeLabel }}
              </button>
            </slot>
          </div>

          <div :class="tall ? 'flex-1 min-h-0 overflow-y-auto no-scrollbar' : ''">
            <slot />
          </div>

          <div v-if="$slots.footer" mt-6>
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.sheet-card {
  padding-bottom: calc(1.5rem + env(safe-area-inset-bottom));
}

.sheet-enter-active,
.sheet-leave-active {
  transition: opacity 0.3s ease;
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}

.sheet-enter-active .sheet-card,
.sheet-leave-active .sheet-card {
  transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.sheet-enter-from .sheet-card,
.sheet-leave-to .sheet-card {
  transform: translateY(100%);
}

@media (min-width: 768px) {
  .sheet-enter-from .sheet-card,
  .sheet-leave-to .sheet-card {
    transform: translateY(24px) scale(0.98);
  }
}
</style>
