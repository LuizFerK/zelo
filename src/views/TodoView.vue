<script setup lang="ts">
import { ref } from 'vue'
import SimpleListView from '../components/SimpleListView.vue'
import SegmentedTabs from '../components/SegmentedTabs.vue'
import { useTodos, useWorkTodos } from '../composables/useSimpleList'
import { todayLabel } from '../utils'

const tabs = [
  { id: 'personal', label: 'Pessoal', useList: useTodos },
  { id: 'work', label: 'Trabalho', useList: useWorkTodos }
] as const

type TabId = typeof tabs[number]['id']

const activeTab = ref<TabId>('personal')
const today = todayLabel()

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
      <SegmentedTabs v-model="activeTab" :tabs="tabs" />
    </template>
  </SimpleListView>
</template>
