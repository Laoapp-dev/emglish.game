import { create } from 'zustand'
import { isFirebaseConfigured } from '../firebase/config'
import { signInWithGoogle, signOutUser, subscribeToAuthChanges } from '../firebase/auth'
import { ensureUserProfile, addXP as fbAddXP, incrementCompletedLessons } from '../firebase/users'
import { getAllProgress, saveLessonProgress } from '../firebase/progress'
import { CEFR_LEVELS } from '../data/curriculum'

const DEMO_PROFILE = {
  uid: 'demo-user',
  displayName: 'Demo Learner',
  email: 'demo@example.com',
  photoURL: null,
  currentCEFR: 'A1',
  totalXP: 0,
  streakCount: 1,
  completedLessons: 0,
}

const LEVEL_ORDER = CEFR_LEVELS.map((l) => l.id)

export const useStore = create((set, get) => ({
  // ---- auth / profile state ----
  firebaseUser: null,
  profile: null,
  authLoading: true,
  authError: null,

  // ---- progress state: { [lessonId]: { isCompleted, score, stars } } ----
  progress: {},
  progressLoading: false,

  // ---- UI state ----
  demoMode: !isFirebaseConfigured,

  // ------------------------------------------------------------------
  // AUTH ACTIONS
  // ------------------------------------------------------------------
  initAuthListener: () => {
    if (!isFirebaseConfigured) {
      // No Firebase project configured yet -> run fully local demo mode
      // so the UI/UX can be evaluated without any backend setup.
      set({ authLoading: false })
      return () => {}
    }

    const unsubscribe = subscribeToAuthChanges(async (firebaseUser) => {
      if (firebaseUser) {
        set({ firebaseUser, authLoading: true })
        try {
          const profile = await ensureUserProfile(firebaseUser)
          set({ profile })
          await get().loadProgress()
        } catch (err) {
          console.error(err)
          set({ authError: err.message })
        }
      } else {
        set({ firebaseUser: null, profile: null, progress: {} })
      }
      set({ authLoading: false })
    })
    return unsubscribe
  },

  signIn: async () => {
    if (get().demoMode) {
      set({ profile: DEMO_PROFILE, firebaseUser: { uid: 'demo-user' } })
      return
    }
    set({ authError: null })
    try {
      await signInWithGoogle()
    } catch (err) {
      set({ authError: err.message })
    }
  },

  signOut: async () => {
    if (get().demoMode) {
      set({ profile: null, firebaseUser: null, progress: {} })
      return
    }
    await signOutUser()
  },

  // ------------------------------------------------------------------
  // PROGRESS ACTIONS
  // ------------------------------------------------------------------
  loadProgress: async () => {
    const { firebaseUser, demoMode } = get()
    if (demoMode || !firebaseUser) return
    set({ progressLoading: true })
    try {
      const progress = await getAllProgress(firebaseUser.uid)
      set({ progress })
    } finally {
      set({ progressLoading: false })
    }
  },

  /** Called when a lesson (flashcards + shadowing) is fully completed. */
  completeLesson: async (lessonId, { score, stars, xpEarned }) => {
    const { firebaseUser, demoMode, profile, progress } = get()

    // Optimistic local update
    const nextProgress = {
      ...progress,
      [lessonId]: { isCompleted: true, score, stars, completedAt: Date.now() },
    }
    const nextProfile = {
      ...profile,
      totalXP: (profile?.totalXP || 0) + xpEarned,
      completedLessons: (profile?.completedLessons || 0) + (progress[lessonId]?.isCompleted ? 0 : 1),
    }
    set({ progress: nextProgress, profile: nextProfile })

    if (demoMode || !firebaseUser) return

    try {
      await saveLessonProgress(firebaseUser.uid, lessonId, { score, stars })
      await fbAddXP(firebaseUser.uid, xpEarned)
      if (!progress[lessonId]?.isCompleted) {
        await incrementCompletedLessons(firebaseUser.uid)
      }
    } catch (err) {
      console.error('Failed to persist progress', err)
    }
  },

  /** Advance currentCEFR once every lesson in a level is completed. */
  maybeAdvanceLevel: (levelId, totalLessonsInLevel) => {
    const { progress, profile } = get()
    if (!profile) return
    const completedInLevel = Object.keys(progress).filter(
      (id) => id.startsWith(levelId.toLowerCase()) && progress[id].isCompleted
    ).length
    if (completedInLevel >= totalLessonsInLevel) {
      const idx = LEVEL_ORDER.indexOf(levelId)
      const nextLevel = LEVEL_ORDER[idx + 1]
      if (nextLevel && profile.currentCEFR === levelId) {
        set({ profile: { ...profile, currentCEFR: nextLevel } })
      }
    }
  },

  // ------------------------------------------------------------------
  // DERIVED HELPERS
  // ------------------------------------------------------------------
  isLevelUnlocked: (levelId) => {
    const { profile } = get()
    if (!profile) return levelId === 'A1'
    const currentIdx = LEVEL_ORDER.indexOf(profile.currentCEFR)
    const levelIdx = LEVEL_ORDER.indexOf(levelId)
    return levelIdx <= currentIdx
  },

  isLessonUnlocked: (levelId, lessonIndex, lessonsInLevel) => {
    const { progress, isLevelUnlocked } = get()
    if (!isLevelUnlocked(levelId)) return false
    if (lessonIndex === 0) return true
    const prevLessonId = lessonsInLevel[lessonIndex - 1]?.id
    return Boolean(progress[prevLessonId]?.isCompleted)
  },
}))
