<script setup lang="ts">
import { ref } from 'vue'
import { Copy, Check } from 'lucide-vue-next'
import ZeloLogo from './ZeloLogo.vue'
import Spinner from './Spinner.vue'
import { useAuth } from '../composables/useAuth'

const { user, status, error, signIn, signOut } = useAuth()
const copied = ref(false)

async function copyUid() {
  if (!user.value) return
  await navigator.clipboard.writeText(user.value.uid)
  copied.value = true
  setTimeout(() => { copied.value = false }, 2000)
}
</script>

<template>
  <main h-screen w-full bg-ink text-fg font-sans flex items-center justify-center px-6 relative overflow-hidden>
    <div class="glow" aria-hidden="true" />

    <Spinner v-if="status === 'loading' || status === 'checking'" />

    <div v-else w-full max-w-sm flex="~ col" items-center text-center gap-6 relative>
      <ZeloLogo :size="64" />

      <template v-if="status === 'denied'">
        <div flex="~ col" gap-2>
          <h1 m-0 text-2xl font-extrabold tracking-tight>Conta sem acesso</h1>
          <p m-0 text-sm text-muted>
            Para liberar, crie o documento <code text-fg>allowed/{UID}</code> no Firestore com o UID abaixo.
          </p>
        </div>
        <button @click="copyUid" class="card hover:bg-raised" w-full px-4 py-3 flex items-center gap-3 text-left transition-colors>
          <code flex-1 min-w-0 truncate text-sm>{{ user?.uid }}</code>
          <component :is="copied ? Check : Copy" :size="18" :class="copied ? 'text-accent' : 'text-muted'" flex-shrink-0 />
          <span sr-only>Copiar UID</span>
        </button>
        <button @click="signOut" class="btn-secondary" w-full h-12 text-base>Entrar com outra conta</button>
      </template>

      <template v-else>
        <div flex="~ col" gap-2>
          <h1 m-0 text-4xl font-extrabold tracking-tighter>Zelo</h1>
          <p m-0 text-sm text-muted>Entre com sua conta Google para continuar.</p>
        </div>
        <button @click="signIn" class="btn-primary" w-full h-12 text-base>Entrar com Google</button>
        <p v-if="error" m-0 text-sm text-negative role="alert">{{ error }}</p>
      </template>
    </div>
  </main>
</template>

