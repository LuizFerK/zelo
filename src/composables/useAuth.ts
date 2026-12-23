import { ref } from 'vue'
import {
  browserPopupRedirectResolver,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut,
  type User
} from 'firebase/auth'
import { doc, onSnapshot, type Unsubscribe } from 'firebase/firestore'
import { auth, db } from '../firebase'

// signed-out → checking (signed in, looking up allowed/{uid}) → allowed | denied
export type AuthStatus = 'loading' | 'signed-out' | 'checking' | 'allowed' | 'denied'

const user = ref<User | null>(null)
const status = ref<AuthStatus>('loading')
const error = ref<string | null>(null)

let initialized = false

const FALLBACK_TO_REDIRECT = new Set(['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'])
const REDIRECT_PENDING_KEY = 'zelo:auth-redirect-pending'
const IGNORED_ERRORS = new Set(['auth/popup-closed-by-user', 'auth/cancelled-popup-request'])

export function useAuth() {
  if (!initialized) {
    init()
    initialized = true
  }

  async function signIn() {
    error.value = null
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ prompt: 'select_account' })

    try {
      await signInWithPopup(auth, provider, browserPopupRedirectResolver)
    } catch (cause) {
      const code = (cause as { code?: string }).code ?? ''
      if (FALLBACK_TO_REDIRECT.has(code)) {
        sessionStorage.setItem(REDIRECT_PENDING_KEY, '1')
        return signInWithRedirect(auth, provider, browserPopupRedirectResolver)
      }
      if (!IGNORED_ERRORS.has(code)) error.value = 'Não foi possível entrar. Tente de novo.'
    }
  }

  // Reloading drops every Firestore listener bound to the previous session
  async function signOut() {
    await firebaseSignOut(auth)
    window.location.reload()
  }

  return { user, status, error, signIn, signOut }
}

function init() {
  let unsubscribeAccess: Unsubscribe | undefined

  // The redirect result is only picked up when a redirect was started, so normal launches skip
  // loading the popup/redirect resolver entirely
  if (sessionStorage.getItem(REDIRECT_PENDING_KEY)) {
    sessionStorage.removeItem(REDIRECT_PENDING_KEY)
    getRedirectResult(auth, browserPopupRedirectResolver).catch(() => {
      error.value = 'Não foi possível entrar. Tente de novo.'
    })
  }

  onAuthStateChanged(auth, nextUser => {
    user.value = nextUser
    unsubscribeAccess?.()

    if (!nextUser) {
      status.value = 'signed-out'
      return
    }

    status.value = 'checking'
    // NOTE(LuizFerK): Access is granted by creating allowed/{uid} in the Firebase console, which keeps
    // the owner's identity out of the public repo. A cache miss while offline is not a denial yet.
    unsubscribeAccess = onSnapshot(
      doc(db, 'allowed', nextUser.uid),
      { includeMetadataChanges: true },
      snapshot => {
        if (snapshot.exists()) status.value = 'allowed'
        else if (!snapshot.metadata.fromCache) status.value = 'denied'
      },
      () => { status.value = 'denied' }
    )
  })
}
