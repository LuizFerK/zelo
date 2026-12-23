<script setup lang="ts">
defineProps<{
  eyebrow?: string
  title: string
}>()
</script>

<template>
  <header flex flex-wrap items-end justify-between gap-x-3 gap-y-4>
    <div flex="~ col" gap-1 min-w-0>
      <span v-if="eyebrow" text-sm font-medium text-subtle first-letter:uppercase>{{ eyebrow }}</span>
      <h1 class="md:text-[40px]" m-0 text-4xl  leading-none font-extrabold tracking-tighter>{{ title }}</h1>
    </div>
    <div flex items-center gap-2>
      <slot name="actions" />
    </div>
  </header>
</template>
