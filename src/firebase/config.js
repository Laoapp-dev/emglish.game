// ============================================================================
// FIREBASE CONFIGURATION
// ============================================================================
// 1. Go to https://console.firebase.google.com -> Create/select a project.
// 2. Project Settings -> General -> "Your apps" -> Web app -> copy the config.
// 3. Enable Authentication -> Sign-in method -> Google provider.
// 4. Create a Firestore database (production or test mode).
// 5. Paste your values into a `.env.local` file at the project root (see
//    `.env.example`) — never commit real keys to source control.
// ============================================================================

import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// Flag used across the app to detect a missing/placeholder config so we can
// fall back to a local "demo mode" instead of crashing during development.
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId
)

let app = null
let auth = null
let db = null
let googleProvider = null

if (isFirebaseConfigured) {
  app = getApps().length ? getApp() : initializeApp(firebaseConfig)
  auth = getAuth(app)
  db = getFirestore(app)
  googleProvider = new GoogleAuthProvider()
  googleProvider.setCustomParameters({ prompt: 'select_account' })
}

export { auth, db, googleProvider }
export default app
