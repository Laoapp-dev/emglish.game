// ============================================================================
// users/{userId}  — profile, XP, streak, current CEFR level
// ============================================================================
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  increment,
} from 'firebase/firestore'
import { db } from './config'

const userRef = (uid) => doc(db, 'users', uid)

/**
 * Create the user document on first login, or return the existing one.
 * Mirrors the shape requested in the spec:
 * uid, displayName, email, photoURL, currentCEFR, totalXP, streakCount, completedLessons
 */
export async function ensureUserProfile(firebaseUser) {
  const ref = userRef(firebaseUser.uid)
  const snap = await getDoc(ref)

  if (snap.exists()) {
    // Update streak / lastLogin bookkeeping on every login
    const data = snap.data()
    const updated = applyLoginStreak(data)
    await updateDoc(ref, updated)
    return { ...data, ...updated }
  }

  const newProfile = {
    uid: firebaseUser.uid,
    displayName: firebaseUser.displayName || 'Learner',
    email: firebaseUser.email,
    photoURL: firebaseUser.photoURL || null,
    currentCEFR: 'A1',
    totalXP: 0,
    streakCount: 1,
    completedLessons: 0,
    lastLoginISODate: new Date().toISOString().slice(0, 10),
    createdAt: serverTimestamp(),
  }

  await setDoc(ref, newProfile)
  return newProfile
}

/** Simple daily-streak logic: +1 if last login was yesterday, reset if gap > 1 day. */
function applyLoginStreak(data) {
  const today = new Date().toISOString().slice(0, 10)
  if (data.lastLoginISODate === today) return { lastLoginISODate: today }

  const last = data.lastLoginISODate ? new Date(data.lastLoginISODate) : null
  const diffDays = last
    ? Math.round((new Date(today) - last) / (1000 * 60 * 60 * 24))
    : null

  const streakCount = diffDays === 1 ? (data.streakCount || 0) + 1 : 1
  return { lastLoginISODate: today, streakCount }
}

export async function getUserProfile(uid) {
  const snap = await getDoc(userRef(uid))
  return snap.exists() ? snap.data() : null
}

export async function addXP(uid, amount) {
  await updateDoc(userRef(uid), { totalXP: increment(amount) })
}

export async function setCurrentCEFR(uid, level) {
  await updateDoc(userRef(uid), { currentCEFR: level })
}

export async function incrementCompletedLessons(uid) {
  await updateDoc(userRef(uid), { completedLessons: increment(1) })
}
