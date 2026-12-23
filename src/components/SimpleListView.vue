<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import draggable from 'vuedraggable'
import SimpleListItem from './SimpleListItem.vue'
import SimpleListAddSheet from './SimpleListAddSheet.vue'
import PageHeader from './PageHeader.vue'
import Spinner from './Spinner.vue'
import { Plus } from 'lucide-vue-next'
import type { ListItem } from '../types'
import { useConfirmModal } from '../composables/useConfirmModal'

const { confirmModal, chooseModal } = useConfirmModal()

const props = defineProps<{
  useList: () => {
    items: import('vue').Ref<ListItem[]>
    loading: import('vue').Ref<boolean>
    addItem: (title: string) => void
    removeItem: (id: string) => void
    clearAll: (onlyCompleted?: boolean) => void
    toggleItem: (id: string) => void
    reorderItems: (orderedIds: string[]) => void
  }
  title: string
  eyebrow?: string
  addSheetTitle: string
  addPlaceholder: string
  addAriaLabel: string
  emptyText: string
  removeConfirmText: string
  clearConfirmText: string
}>()

const { items, loading, addItem, removeItem, clearAll, toggleItem, reorderItems } = props.useList()

const showAdd = ref(false)
const inlineTitle = ref('')
const listEl = ref<HTMLElement | null>(null)

const doneCount = computed(() => items.value.filter(item => item.completed).length)
const progress = computed(() => items.value.length ? `${(doneCount.value / items.value.length) * 100}%` : '0%')

function handleInlineAdd() {
  const title = inlineTitle.value.trim()
  if (!title) return
  addItem(title)
  inlineTitle.value = ''
}

function handleDragEnd() {
  reorderItems(items.value.map(item => item.id))
}

async function handleRemove(id: string) {
  if (await confirmModal(props.removeConfirmText)) {
    removeItem(id)
  }
}

async function handleClearAll() {
  const choice = await chooseModal(props.clearConfirmText, [
    { label: 'Cancelar', value: 'cancel', variant: 'secondary' },
    { label: 'Apagar tudo feito', value: 'completed', variant: 'secondary' },
    { label: 'Apagar tudo', value: 'all', variant: 'danger' }
  ], 'cancel')

  if (choice === 'completed') clearAll(true)
  else if (choice === 'all') clearAll(false)
}

// Manual FLIP animation: toggling completion reorders the list via a Firestore
// round-trip (not a vuedraggable drag), so it needs its own move animation.
// The reorder can land whenever Firestore's listener echoes it back, which may
// be well before or after `toggleItem`'s own promise resolves — so instead of
// awaiting that promise, we watch `items` itself and react the instant Vue
// actually patches the DOM (flush: 'post' guarantees this runs before the
// browser paints, so there's no flash of the already-reordered list first).
let pendingRects: Map<string, DOMRect> | null = null

function handleToggle(id: string) {
  if (listEl.value) {
    const rects = new Map<string, DOMRect>()
    listEl.value.querySelectorAll<HTMLElement>('[data-item-id]').forEach(el => {
      rects.set(el.dataset.itemId as string, el.getBoundingClientRect())
    })
    pendingRects = rects
  }
  toggleItem(id)
}

watch(items, () => {
  if (!pendingRects || !listEl.value) return
  const firstRects = pendingRects
  pendingRects = null

  listEl.value.querySelectorAll<HTMLElement>('[data-item-id]').forEach(el => {
    const itemId = el.dataset.itemId as string
    const first = firstRects.get(itemId)
    if (!first) return

    const last = el.getBoundingClientRect()
    const deltaX = first.left - last.left
    const deltaY = first.top - last.top
    if (!deltaX && !deltaY) return

    // Web Animations API instead of a manual "set transform, then transition
    // back" dance: it doesn't depend on forcing a reflow between two style
    // writes across a requestAnimationFrame boundary, so it can't silently
    // lose the animation to a timing race the way that approach could.
    el.animate(
      [{ transform: `translate(${deltaX}px, ${deltaY}px)` }, { transform: 'translate(0, 0)' }],
      { duration: 400, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
    )
  })
}, { flush: 'post' })
</script>

<template>
  <div h-full overflow-y-auto class="no-scrollbar scroll-pad">
    <div max-w-5xl mx-auto class="page-x" pt-14 md:pt-10 flex="~ col" gap-5>
      <PageHeader :eyebrow="eyebrow" :title="title">
        <template #actions>
          <button v-if="items.length" @click="handleClearAll" class="btn-ghost">Limpar</button>
          <button @click="showAdd = true" class="btn-plus" md:hidden :aria-label="addAriaLabel">
            <Plus :size="20" :stroke-width="2.4" />
          </button>
        </template>
      </PageHeader>

      <slot name="title-extra" />

      <div flex flex-wrap gap-3>
        <form class="border-accent/25 focus-within:border-accent/60"
          hidden md:flex style="flex: 999 1 420px" min-w-0 h-14 items-center gap-3 pl-4.5 pr-2 rounded-4 bg-surface
          border   transition-colors
          @submit.prevent="handleInlineAdd"
        >
          <Plus :size="20" text-accent flex-shrink-0 />
          <label for="inline-add" sr-only>{{ addSheetTitle }}</label>
          <input class="text-[15px]"
            id="inline-add"
            v-model="inlineTitle"
            type="text"
            autocomplete="off"
            flex-1 min-w-0 h-10 bg-transparent text-fg  placeholder-subtle
            :placeholder="`${addSheetTitle}… ${addPlaceholder.toLowerCase()}`"
          />
          <span px-2 py-1 rounded-1.5 bg-raised font-mono text-xs text-subtle>Enter</span>
        </form>

        <div class="border-white/6"
          v-if="items.length"
          style="flex: 1 1 260px" min-h-14 box-border px-4.5 py-3 flex items-center gap-3.5 rounded-4 bg-surface border
        >
          <span text-sm text-muted whitespace-nowrap>Progresso</span>
          <div flex-1 h-1.5 rounded-full bg-track overflow-hidden>
            <div h-full rounded-full bg-accent transition-all duration-300 :style="{ width: progress }" />
          </div>
          <span font-mono text-sm font-semibold tabular>{{ doneCount }}/{{ items.length }}</span>
        </div>
      </div>

      <Spinner v-if="loading" />
      <div v-else ref="listEl">
        <draggable
          v-model="items"
          item-key="id"
          handle=".drag-handle"
          :animation="150"
          :force-fallback="true"
          ghost-class="drag-ghost"
          class="md:grid md:grid-cols-2 xl:grid-cols-3 md:gap-2.5"
          @end="handleDragEnd"
        >
          <template #item="{ element }">
            <SimpleListItem :item="element" @toggle="handleToggle" @remove="handleRemove" />
          </template>
        </draggable>

        <div v-if="items.length === 0" text-center text-subtle py-16>
          {{ emptyText }}
        </div>
      </div>
    </div>

    <SimpleListAddSheet v-model="showAdd" :heading="addSheetTitle" :placeholder="addPlaceholder" @add="addItem" />
  </div>
</template>

<style scoped>
:deep(.drag-ghost) {
  opacity: 0.4;
}
</style>
