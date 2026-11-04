<script setup lang="ts">
import SimpleListView from '../components/SimpleListView.vue'
import { useWorkTodos } from '../composables/useSimpleList'
</script>

<template>
  <SimpleListView
    :use-list="useWorkTodos"
    title="Trabalho"
    add-sheet-title="Nova tarefa"
    add-placeholder="Ex: Revisar o relatório"
    add-aria-label="Adicionar tarefa"
    empty-text="Nenhuma tarefa cadastrada"
    remove-confirm-text="Remover esta tarefa?"
    clear-confirm-text="Remover todas as tarefas?"
  />
</template>
