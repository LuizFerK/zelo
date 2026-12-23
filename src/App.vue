<script setup lang="ts">
import SidebarNav from './components/SidebarNav.vue'
import BottomNav from './components/BottomNav.vue'
import ConfirmModal from './components/ConfirmModal.vue'
import SyncStatus from './components/SyncStatus.vue'
import LoginScreen from './components/LoginScreen.vue'
import { useAuth } from './composables/useAuth'

// Views only mount once access is confirmed, so no Firestore listener starts before the rules allow it
const { status } = useAuth()
</script>

<template>
  <LoginScreen v-if="status !== 'allowed'" />
  <div v-else h-screen w-full overflow-hidden flex relative bg-ink text-fg font-sans>
    <SidebarNav hidden md:flex />

    <div flex-1 h-full overflow-hidden relative>
      <div class="glow" aria-hidden="true" />
      <div h-full w-full relative>
        <router-view />
      </div>
    </div>

    <BottomNav md:hidden />
    <SyncStatus />
    <ConfirmModal />
  </div>
</template>

