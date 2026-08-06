import { motion } from 'framer-motion'
import { Lock, Star, Check, Play } from 'lucide-react'

const COLOR_MAP = {
  brand: { bg: 'bg-brand-500', shadow: '#127942', ring: 'ring-brand-300' },
  'sky-brand': { bg: 'bg-sky-brand-500', shadow: '#0e7fa8', ring: 'ring-sky-brand-400' },
  gold: { bg: 'bg-gold-500', shadow: '#b78400', ring: 'ring-gold-400' },
  coral: { bg: 'bg-coral-500', shadow: '#b8332c', ring: 'ring-coral-400' },
  violet: { bg: 'bg-violet-500', shadow: '#6b3fc2', ring: 'ring-violet-400' },
  ink: { bg: 'bg-ink-700', shadow: '#14151d', ring: 'ring-ink-400' },
}

/**
 * offset: horizontal wobble (px) to create the winding Duolingo-style path
 * status: 'locked' | 'unlocked' | 'completed'
 */
export default function LessonNode({ lesson, index, offset, status, stars, color, onClick }) {
  const c = COLOR_MAP[color] || COLOR_MAP.brand
  const isLocked = status === 'locked'
  const isCompleted = status === 'completed'

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.6 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.02, 0.4) }}
      style={{ marginLeft: offset }}
      className="flex flex-col items-center w-fit"
    >
      {isCompleted && (
        <div className="flex gap-0.5 mb-1">
          {[1, 2, 3].map((n) => (
            <Star
              key={n}
              size={14}
              className={n <= stars ? 'fill-gold-400 text-gold-400' : 'fill-ink-200 text-ink-200'}
            />
          ))}
        </div>
      )}

      <button
        onClick={onClick}
        disabled={isLocked}
        title={lesson.title}
        className={[
          'relative w-16 h-16 rounded-full flex items-center justify-center transition-transform',
          isLocked ? 'bg-ink-200 cursor-not-allowed' : `${c.bg} btn-3d hover:-translate-y-0.5`,
          !isLocked && !isCompleted ? `ring-4 ${c.ring} animate-pulse-ring` : '',
        ].join(' ')}
        style={!isLocked ? { '--btn-shadow': c.shadow } : {}}
      >
        {isLocked ? (
          <Lock size={22} className="text-ink-400" />
        ) : isCompleted ? (
          <Check size={26} className="text-white" strokeWidth={3} />
        ) : (
          <Play size={22} className="text-white fill-white ml-0.5" />
        )}
      </button>
      <span className="mt-1.5 text-[11px] font-semibold text-ink-500 text-center max-w-[80px] leading-tight">
        {lesson.title}
      </span>
    </motion.div>
  )
}
