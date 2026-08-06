import { useState, useEffect, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Layers, Sparkles, RefreshCcw, CheckCircle2, RotateCcw } from 'lucide-react'
import Flashcard from './Flashcard'

export default function FlashcardEngine({ lesson, onComplete }) {
  const [queue, setQueue] = useState(
    lesson.wordsList.map((c, i) => ({ ...c, _key: `${c.id}-${i}` }))
  )
  const [totalSeen, setTotalSeen] = useState(0)
  const [masteredCount, setMasteredCount] = useState(0)

  const total = lesson.wordsList.length
  const progressPct = Math.min(100, Math.round((masteredCount / total) * 100))

  const handleAssess = useCallback(
    (level) => {
      setQueue((prevQueue) => {
        if (prevQueue.length === 0) return prevQueue
        const [current, ...rest] = prevQueue
        setTotalSeen((n) => n + 1)

        if (level === 'got_it') {
          setMasteredCount((n) => n + 1)
          if (rest.length === 0) {
            setTimeout(() => onComplete(), 400)
            return []
          }
          return rest
        } else {
          // Re-queue card to back of deck
          return [...rest, { ...current, _key: `${current._key}-r${totalSeen}` }]
        }
      })
    },
    [totalSeen, onComplete]
  )

  const current = queue[0]

  // Keyboard Navigation Support
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return

      if (e.code === 'Digit1' || e.code === 'ArrowLeft') {
        e.preventDefault()
        handleAssess('review')
      } else if (e.code === 'Digit2' || e.code === 'ArrowRight') {
        e.preventDefault()
        handleAssess('got_it')
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleAssess])

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-xl mx-auto px-2 select-none">
      {/* Engine Top Header: Deck Progress */}
      <div className="w-full max-w-md bg-white/80 backdrop-blur-md rounded-2xl p-4 border border-slate-200/80 shadow-sm">
        <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-2">
          <span className="flex items-center gap-1.5 text-brand-700">
            <Layers size={16} className="text-brand-500" />
            Deck Progress
          </span>
          <span className="flex items-center gap-1 bg-brand-50 text-brand-700 px-2.5 py-0.5 rounded-full border border-brand-200">
            <Sparkles size={13} className="text-gold-500" />
            {masteredCount} of {total} Mastered ({progressPct}%)
          </span>
        </div>

        {/* Progress Bar Container */}
        <div className="h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200/60 p-0.5 shadow-inner">
          <motion.div
            className="h-full bg-gradient-to-r from-brand-400 to-brand-600 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Card Deck Container with Stack Visual Effect */}
      <div className="relative w-full max-w-md flex justify-center items-center my-2">
        {/* Layer 2 (Bottom stacked card) */}
        {queue.length > 2 && (
          <div className="absolute inset-0 w-full h-[440px] bg-slate-200/80 rounded-3xl border border-slate-300 transform scale-90 translate-y-6 rotate-3 opacity-40 shadow-md pointer-events-none" />
        )}

        {/* Layer 1 (Middle stacked card) */}
        {queue.length > 1 && (
          <div className="absolute inset-0 w-full h-[440px] bg-slate-100 rounded-3xl border border-slate-200 transform scale-95 translate-y-3 -rotate-2 opacity-70 shadow-lg pointer-events-none" />
        )}

        {/* Active Top Card */}
        <AnimatePresence mode="wait">
          {current && (
            <motion.div
              key={current._key}
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, x: -120, rotate: -10 }}
              transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
              className="w-full z-10"
            >
              <Flashcard card={current} category={lesson.category} onAssess={handleAssess} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls & Keyboard Shortcuts Bar */}
      <div className="w-full max-w-md bg-slate-100/90 rounded-xl p-3 border border-slate-200 text-center">
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500 font-medium">
          <span className="flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs">
            <kbd className="font-bold text-slate-700">Click Card</kbd> Flip
          </span>
          <span className="flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs">
            <kbd className="font-bold text-coral-600">1</kbd> or <kbd className="font-bold text-coral-600">←</kbd> Review
          </span>
          <span className="flex items-center gap-1 bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs">
            <kbd className="font-bold text-brand-600">2</kbd> or <kbd className="font-bold text-brand-600">→</kbd> Got It
          </span>
        </div>
      </div>
    </div>
  )
}
