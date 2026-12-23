<script setup lang="ts">
import { ref } from 'vue'
import SimpleListView from '../components/SimpleListView.vue'
import { useTodos, useWorkTodos } from '../composables/useSimpleList'

const tabs = [
  { id: 'personal', label: 'Pessoal', useList: useTodos },
  { id: 'work', label: 'Trabalho', useList: useWorkTodos }
] as const

type TabId = typeof tabs[number]['id']

const activeTab = ref<TabId>('personal')
const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

function useActiveList(id: TabId) {
  return tabs.find(tab => tab.id === id)!.useList
}
</script>

<template>
  <!-- Keyed so switching tabs remounts the view, since SimpleListView binds its store once in setup -->
  <SimpleListView
    :key="activeTab"
    :use-list="useActiveList(activeTab)"
    title="Tarefas"
    :eyebrow="today"
    add-sheet-title="Nova tarefa"
    add-placeholder="Ex: Lavar a louça"
    add-aria-label="Adicionar tarefa"
    empty-text="Nenhuma tarefa cadastrada"
    remove-confirm-text="Remover esta tarefa?"
    clear-confirm-text="Remover todas as tarefas?"
  >
    <template #title-extra>
      <div class="border-white/6" role="tablist" grid grid-cols-2 gap-1 p-1 md:w-60 bg-surface border  rounded-3.5>
        <button
          v-for="tab in tabs"
          :key="tab.id"
          role="tab"
          :aria-selected="activeTab === tab.id"
          @click="activeTab = tab.id"
          h-9 rounded-2.5 text-sm font-semibold transition-colors
          :class="activeTab === tab.id ? 'bg-track text-fg' : 'text-subtle hover:text-fg'"
        >
          {{ tab.label }}
        </button>
      </div>
    </template>
  </SimpleListView>
</template>
