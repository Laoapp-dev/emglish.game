import { useEffect } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Star, Gem, ArrowRight } from 'lucide-react'

export default function LessonComplete({ stars, xpEarned, avgScore, onContinue }) {
  useEffect(() => {
    const duration = 1200
    const end = Date.now() + duration
    ;(function frame() {
      confetti({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0 }, colors: ['#1abc64', '#ffcd3c', '#17aee0'] })
      confetti({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1 }, colors: ['#1abc64', '#ffcd3c', '#17aee0'] })
      if (Date.now() < end) requestAnimationFrame(frame)
    })()
  }, [])

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-sm mx-auto bg-white rounded-3xl shadow-card p-8 text-center flex flex-col items-center gap-4"
    >
      <h2 className="font-display text-2xl font-extrabold text-ink-900">Lesson Complete! 🎉</h2>
      <p className="text-ink-400 text-sm">Average accuracy: {avgScore}%</p>

      <div className="flex gap-1.5 my-2">
        {[1, 2, 3].map((n) => (
          <motion.div
            key={n}
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.15 * n, type: 'spring' }}
          >
            <Star size={40} className={n <= stars ? 'fill-gold-400 text-gold-400' : 'fill-ink-100 text-ink-100'} />
          </motion.div>
        ))}
      </div>

      <div className="flex items-center gap-2 bg-sky-brand-400/10 text-sky-brand-600 font-bold rounded-full px-4 py-2">
        <Gem size={18} /> +{xpEarned} XP
      </div>

      <button
        onClick={onContinue}
        className="mt-2 w-full flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-400 text-white font-bold rounded-2xl py-3 btn-3d"
        style={{ '--btn-shadow': '#127942' }}
      >
        Continue <ArrowRight size={18} />
      </button>
    </motion.div>
  )
}
