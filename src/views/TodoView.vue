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
    add-sheet-title="Nova tarefa"
    add-placeholder="Ex: Lavar a louça"
    add-aria-label="Adicionar tarefa"
    empty-text="Nenhuma tarefa cadastrada"
    remove-confirm-text="Remover esta tarefa?"
    clear-confirm-text="Remover todas as tarefas?"
  >
    <template #title-extra>
      <div flex bg="zinc-800/60" rounded-lg p-0.5 gap-0.5 role="tablist">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          role="tab"
          :aria-selected="activeTab === tab.id"
          @click="activeTab = tab.id"
          px-2.5 py-1 rounded-md text-xs font-semibold transition-colors
          :class="activeTab === tab.id ? 'bg-green-600 text-white' : 'text-gray-400 hover:text-gray-200'"
        >
          {{ tab.label }}
        </button>
      </div>
    </template>
  </SimpleListView>
</template>
