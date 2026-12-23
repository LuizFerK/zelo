<script setup lang="ts">
import { Loader2 } from 'lucide-vue-next'
</script>

<template>
  <div flex items-center justify-center w-full py-16>
    <Loader2 class="animate-spin" text-accent :size="32" />
  </div>
</template>
