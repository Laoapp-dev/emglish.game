// ============================================================================
// CEFR LEVEL METADATA + REAL VOCABULARY CURRICULUM LOADER
// ============================================================================
// Lesson content for all 140 lessons (A1:20, A2:20, B1:30, B2:30, C1:20, C2:20)
// is generated offline from a cleaned, deduplicated 9,940-word vocabulary
// bank and shipped as a static asset at `public/data/curriculum.json`
// (fetched once at runtime and cached in memory below). This keeps the JS
// bundle small while still giving every learner real, non-placeholder
// vocabulary, definitions, example sentences, and Lao/Thai translations.
//
// See `src/firebase/curriculum.js` for how this is consumed: Firestore data
// is preferred when present, falling back to this local dataset otherwise.
// ============================================================================

export const CEFR_LEVELS = [
  { id: 'A1', label: 'A1 · Beginner', lessonCount: 20, color: 'brand' },
  { id: 'A2', label: 'A2 · Elementary', lessonCount: 20, color: 'sky-brand' },
  { id: 'B1', label: 'B1 · Intermediate', lessonCount: 30, color: 'gold' },
  { id: 'B2', label: 'B2 · Upper-Intermediate', lessonCount: 30, color: 'coral' },
  { id: 'C1', label: 'C1 · Advanced', lessonCount: 20, color: 'violet' },
  { id: 'C2', label: 'C2 · Mastery', lessonCount: 20, color: 'ink' },
]

let cachedCurriculum = null
let inFlightFetch = null

/** Fetches + caches the generated curriculum.json (all 140 lessons, keyed by level). */
export async function loadLocalCurriculum() {
  if (cachedCurriculum) return cachedCurriculum
  if (inFlightFetch) return inFlightFetch

  inFlightFetch = fetch(`${import.meta.env.BASE_URL}data/curriculum.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to load curriculum.json (${res.status})`)
      return res.json()
    })
    .then((data) => {
      cachedCurriculum = data
      return data
    })
    .finally(() => {
      inFlightFetch = null
    })

  return inFlightFetch
}

export async function getLocalLessonsForLevel(levelId) {
  const data = await loadLocalCurriculum()
  return data[levelId] || []
}

export async function getLocalLesson(levelId, lessonId) {
  const lessons = await getLocalLessonsForLevel(levelId)
  return lessons.find((l) => l.id === lessonId) || null
}

