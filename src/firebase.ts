import { initializeApp } from 'firebase/app'
import { indexedDBLocalPersistence, initializeAuth } from 'firebase/auth'
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager
} from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
}

const app = initializeApp(firebaseConfig)

// NOTE(LuizFerK): The persistent cache is what makes the app work offline. Reads are served
// from IndexedDB when there is no connection, and writes made offline are kept in Firestore's
// own durable queue (surviving app restarts) and flushed automatically once the client reconnects.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
})

// Auth state is kept in IndexedDB, so a signed-in session survives restarts and offline launches.
// No popup/redirect resolver here: getAuth() would load the auth iframe on every mobile launch,
// so sign-in passes it explicitly instead.
export const auth = initializeAuth(app, { persistence: indexedDBLocalPersistence })
