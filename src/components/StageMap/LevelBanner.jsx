import { Lock } from 'lucide-react'

const GRADIENT_MAP = {
  brand: 'from-brand-500 to-brand-600',
  'sky-brand': 'from-sky-brand-500 to-sky-brand-400',
  gold: 'from-gold-500 to-gold-400',
  coral: 'from-coral-500 to-coral-400',
  violet: 'from-violet-500 to-violet-400',
  ink: 'from-ink-700 to-ink-800',
}

export default function LevelBanner({ level, unlocked, completedCount }) {
  const pct = Math.round((completedCount / level.lessonCount) * 100)

  return (
    <div
      className={[
        'mx-auto max-w-md w-full rounded-2xl px-5 py-4 mb-8 shadow-card text-white bg-gradient-to-r',
        unlocked ? GRADIENT_MAP[level.color] : 'from-ink-300 to-ink-400',
      ].join(' ')}
    >
      <div className="flex items-center justify-between mb-2">
        <h2 className="font-display text-xl font-bold flex items-center gap-2">
          {!unlocked && <Lock size={16} />}
          {level.label}
        </h2>
        <span className="text-xs font-semibold bg-white/20 rounded-full px-2.5 py-1">
          {completedCount}/{level.lessonCount}
        </span>
      </div>
      <div className="h-2.5 rounded-full bg-white/25 overflow-hidden">
        <div
          className="h-full bg-white rounded-full transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}
