import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CEFR_LEVELS } from '../../data/curriculum'
import { getLessonsForLevel } from '../../firebase/curriculum'
import { useStore } from '../../store/useStore'
import LevelBanner from './LevelBanner'
import LessonNode from './LessonNode'

// Winding wave pattern for node horizontal offsets (px), Duolingo-style path
const WAVE = [0, 40, 70, 40, 0, -40, -70, -40]

export default function StageMap() {
  const navigate = useNavigate()
  const profile = useStore((s) => s.profile)
  const progress = useStore((s) => s.progress)
  const isLevelUnlocked = useStore((s) => s.isLevelUnlocked)
  const isLessonUnlocked = useStore((s) => s.isLessonUnlocked)

  const [lessonsByLevel, setLessonsByLevel] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      const entries = await Promise.all(
        CEFR_LEVELS.map(async (lvl) => [lvl.id, await getLessonsForLevel(lvl.id)])
      )
      if (mounted) {
        setLessonsByLevel(Object.fromEntries(entries))
        setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 pb-24 pt-6">
      <WelcomeHeader profile={profile} />

      {CEFR_LEVELS.map((level) => {
        const lessons = lessonsByLevel[level.id] || []
        const unlocked = isLevelUnlocked(level.id)
        const completedCount = lessons.filter((l) => progress[l.id]?.isCompleted).length

        return (
          <section key={level.id} className="mb-4">
            <LevelBanner level={level} unlocked={unlocked} completedCount={completedCount} />
            <div className="flex flex-col items-center gap-6">
              {lessons.map((lesson, i) => {
                const done = progress[lesson.id]?.isCompleted
                const nodeUnlocked = isLessonUnlocked(level.id, i, lessons)
                const status = done ? 'completed' : nodeUnlocked ? 'unlocked' : 'locked'
                return (
                  <LessonNode
                    key={lesson.id}
                    lesson={lesson}
                    index={i}
                    offset={WAVE[i % WAVE.length]}
                    status={status}
                    stars={progress[lesson.id]?.stars || 0}
                    color={level.color}
                    onClick={() => status !== 'locked' && navigate(`/lesson/${level.id}/${lesson.id}`)}
                  />
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function WelcomeHeader({ profile }) {
  const greeting = useMemo(() => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  }, [])

  return (
    <div className="text-center mb-8">
      <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink-900">
        {greeting}, {profile?.displayName?.split(' ')[0] || 'Learner'} 👋
      </h1>
      <p className="text-ink-400 mt-1">Continue your journey to English mastery.</p>
    </div>
  )
}
