// ============================================================================
// curriculum/{levelId}/lessons/{lessonId}
//   -> title, category, cefrLevel, wordsList[], shadowingPhrases[]
// ============================================================================
// In a full production build, lessons for all 140 slots (20+20+30+30+20+20)
// would be authored by curriculum designers and stored in Firestore under
// this path. To keep the app fully runnable out-of-the-box (and cheap to
// seed/test), we ship a local generator (`src/data/curriculum.js`) that
// produces a structurally-identical dataset, and these helpers transparently
// prefer Firestore data when it exists, falling back to the local set.
// ============================================================================
import { collection, getDocs, doc, getDoc, writeBatch } from 'firebase/firestore'
import { db, isFirebaseConfigured } from './config'
import { getLocalLessonsForLevel, getLocalLesson, loadLocalCurriculum } from '../data/curriculum'

export async function getLessonsForLevel(levelId) {
  if (isFirebaseConfigured) {
    try {
      const snap = await getDocs(collection(db, 'curriculum', levelId, 'lessons'))
      if (!snap.empty) {
        return snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => a.order - b.order)
      }
    } catch (e) {
      console.warn('Falling back to local curriculum for', levelId, e.message)
    }
  }
  return getLocalLessonsForLevel(levelId)
}

export async function getLesson(levelId, lessonId) {
  if (isFirebaseConfigured) {
    try {
      const snap = await getDoc(doc(db, 'curriculum', levelId, 'lessons', lessonId))
      if (snap.exists()) return { id: snap.id, ...snap.data() }
    } catch (e) {
      console.warn('Falling back to local lesson lookup', e.message)
    }
  }
  return getLocalLesson(levelId, lessonId)
}

/**
 * One-time admin utility: pushes the local curriculum into Firestore.
 * Run manually from a browser console (import + call) when you're ready to
 * move content authoring into the database instead of the static file.
 */
export async function seedCurriculumToFirestore() {
  const localCurriculum = await loadLocalCurriculum()
  const batch = writeBatch(db)
  Object.entries(localCurriculum).forEach(([levelId, lessons]) => {
    lessons.forEach((lesson) => {
      const ref = doc(db, 'curriculum', levelId, 'lessons', lesson.id)
      batch.set(ref, lesson)
    })
  })
  await batch.commit()
}
