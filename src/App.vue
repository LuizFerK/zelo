<script setup lang="ts">
import SidebarNav from './components/SidebarNav.vue'
import BottomNav from './components/BottomNav.vue'
import ConfirmModal from './components/ConfirmModal.vue'
import SyncStatus from './components/SyncStatus.vue'
</script>

<template>
  <div h-screen w-full overflow-hidden flex relative bg-ink text-fg font-sans>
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

<style scoped>
.glow {
  position: absolute;
  top: -140px;
  right: -80px;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  background: #C5F05A;
  opacity: 0.06;
  filter: blur(80px);
  pointer-events: none;
}
</style>
