<script setup lang="ts" generic="T extends string">
defineProps<{
  tabs: readonly { id: T; label: string }[]
}>()

const activeTab = defineModel<T>({ required: true })
</script>

<template>
  <div class="border-white/6" role="tablist" grid grid-cols-2 gap-1 p-1 md:w-60 bg-surface border rounded-3.5>
    <button
      v-for="tab in tabs"
      :key="tab.id"
      role="tab"
      :aria-selected="activeTab === tab.id"
      @click="activeTab = tab.id"
      h-9 rounded-2.5 text-sm font-semibold transition-colors
      :class="activeTab === tab.id ? 'bg-accent text-ink' : 'text-subtle hover:text-fg'"
    >
      {{ tab.label }}
    </button>
  </div>
</template>
