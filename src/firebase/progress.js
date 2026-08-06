// ============================================================================
// user_progress/{userId}/lessons/{lessonId}
//   -> isCompleted, score, stars, completedAt
// ============================================================================
import {
  collection,
  doc,
  getDocs,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './config'

const lessonsCol = (uid) => collection(db, 'user_progress', uid, 'lessons')
const lessonDoc = (uid, lessonId) => doc(db, 'user_progress', uid, 'lessons', lessonId)

/** Fetch ALL lesson progress docs for a user, keyed by lessonId. */
export async function getAllProgress(uid) {
  const snap = await getDocs(lessonsCol(uid))
  const map = {}
  snap.forEach((d) => {
    map[d.id] = d.data()
  })
  return map
}

/**
 * Write/merge lesson completion result.
 * stars: 1-3, score: 0-100
 */
export async function saveLessonProgress(uid, lessonId, { score, stars }) {
  await setDoc(
    lessonDoc(uid, lessonId),
    {
      isCompleted: true,
      score,
      stars,
      completedAt: serverTimestamp(),
    },
    { merge: true }
  )
}
