import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { getLesson } from '../firebase/curriculum'
import { CEFR_LEVELS } from '../data/curriculum'
import { useStore } from '../store/useStore'
import FlashcardEngine from '../components/Flashcard/FlashcardEngine'
import ShadowingStage from '../components/Shadowing/ShadowingStage'
import LessonComplete from '../components/Shadowing/LessonComplete'
import { scoreToStars } from '../utils/scoring'

const XP_PER_LESSON = 20
const XP_STAR_BONUS = 10

const STAGES = { FLASHCARDS: 'flashcards', SHADOWING: 'shadowing', COMPLETE: 'complete' }

export default function LessonPage() {
  const { levelId, lessonId } = useParams()
  const navigate = useNavigate()
  const completeLesson = useStore((s) => s.completeLesson)
  const maybeAdvanceLevel = useStore((s) => s.maybeAdvanceLevel)

  const [lesson, setLesson] = useState(null)
  const [stage, setStage] = useState(STAGES.FLASHCARDS)
  const [result, setResult] = useState(null)

  useEffect(() => {
    let mounted = true
    getLesson(levelId, lessonId).then((l) => mounted && setLesson(l))
    return () => {
      mounted = false
    }
  }, [levelId, lessonId])

  if (!lesson) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const handleShadowingComplete = async (scores) => {
    const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    const stars = scoreToStars(avgScore)
    const xpEarned = XP_PER_LESSON + stars * XP_STAR_BONUS

    setResult({ avgScore, stars, xpEarned })
    setStage(STAGES.COMPLETE)

    await completeLesson(lessonId, { score: avgScore, stars, xpEarned })
    const levelMeta = CEFR_LEVELS.find((l) => l.id === levelId)
    if (levelMeta) maybeAdvanceLevel(levelId, levelMeta.lessonCount)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-20">
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-1.5 text-sm font-semibold text-ink-400 hover:text-ink-700 mb-6"
      >
        <ArrowLeft size={16} /> Back to map
      </button>

      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wide bg-brand-100 text-brand-700 rounded-full px-3 py-1">
          {lesson.category} · {lesson.cefrLevel}
        </span>
        <h1 className="font-display text-2xl font-extrabold text-ink-900 mt-2">{lesson.title}</h1>
        <StageIndicator stage={stage} />
      </div>

      {stage === STAGES.FLASHCARDS && (
        <FlashcardEngine lesson={lesson} onComplete={() => setStage(STAGES.SHADOWING)} />
      )}

      {stage === STAGES.SHADOWING && (
        <ShadowingStage lesson={lesson} onComplete={handleShadowingComplete} />
      )}

      {stage === STAGES.COMPLETE && result && (
        <LessonComplete
          stars={result.stars}
          xpEarned={result.xpEarned}
          avgScore={result.avgScore}
          onContinue={() => navigate('/')}
        />
      )}
    </div>
  )
}

function StageIndicator({ stage }) {
  const steps = [STAGES.FLASHCARDS, STAGES.SHADOWING, STAGES.COMPLETE]
  return (
    <div className="flex items-center justify-center gap-2 mt-4">
      {steps.map((s, i) => (
        <div
          key={s}
          className={`h-1.5 rounded-full transition-all ${
            steps.indexOf(stage) >= i ? 'bg-brand-500 w-8' : 'bg-ink-200 w-4'
          }`}
        />
      ))}
    </div>
  )
}
