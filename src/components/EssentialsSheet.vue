<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Check } from 'lucide-vue-next'
import BaseSheet from './BaseSheet.vue'
import { useShoppingList } from '../composables/useSimpleList'
import { essentials } from '../data/diet'

const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()

const { items, addItems } = useShoppingList()
const selected = ref<Set<string>>(new Set())

function normalize(text: string) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase()
}

// Only items still to buy count as "on the list"; checked ones were already bought
const pending = computed(() => new Set(items.value.filter(item => !item.completed).map(item => normalize(item.title))))
const isOnList = (label: string) => pending.value.has(normalize(label))

const ctaLabel = computed(() => {
  const count = selected.value.size
  if (!count) return 'Nada selecionado'
  return `Adicionar ${count} ${count === 1 ? 'item' : 'itens'} ao Mercado`
})

watch(() => props.modelValue, open => {
  if (open) selected.value = new Set()
})

function toggle(label: string) {
  const next = new Set(selected.value)
  if (next.has(label)) next.delete(label)
  else next.add(label)
  selected.value = next
}

function close() {
  emit('update:modelValue', false)
}

function submit() {
  addItems([...selected.value])
  close()
}
</script>

<template>
  <BaseSheet :model-value="modelValue" title="Repor essenciais" close-label="Fechar" tall @update:model-value="close">
    <p m-0 mb-5 text-sm text-subtle>Toque no que está acabando. O que já está na lista do Mercado aparece marcado.</p>

    <div flex="~ col" gap-5.5>
      <div v-for="group in essentials" :key="group.name" flex="~ col" gap-2.5>
        <h3 class="section-label" m-0>{{ group.name }}</h3>
        <div flex flex-wrap gap-2>
          <button
            v-for="label in group.items"
            :key="label"
            @click="toggle(label)"
            :disabled="isOnList(label)"
            :aria-pressed="selected.has(label)"
            h-10 px-3.5 rounded-full text-sm flex items-center gap-1.5 border transition-colors
            :class="isOnList(label)
              ? 'border-dashed border-white/12 text-done font-medium cursor-not-allowed'
              : selected.has(label)
                ? 'bg-accent border-accent text-ink font-semibold'
                : 'bg-surface border-white/8 text-muted font-medium hover:text-fg'"
          >
            <Check v-if="selected.has(label)" :size="15" :stroke-width="2.6" />
            {{ label }}
            <span v-if="isOnList(label)" text-xs>na lista</span>
          </button>
        </div>
      </div>
    </div>

    <template #footer>
      <div flex gap-2.5>
        <button @click="close" class="btn-secondary" h-12 text-base>Cancelar</button>
        <button @click="submit" :disabled="!selected.size" class="btn-primary" flex-1 h-12 text-base>{{ ctaLabel }}</button>
      </div>
    </template>
  </BaseSheet>
</template>
