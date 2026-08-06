import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Volume2, Mic as MicIcon, ArrowRight } from 'lucide-react'
import MicButton from './MicButton'
import { speak } from '../../utils/speechUtils'
import { scoreSpokenPhrase } from '../../utils/scoring'

const TIER_STYLES = {
  green: { bar: 'bg-brand-500', text: 'text-brand-600', bg: 'bg-brand-50', label: 'Excellent!' },
  yellow: { bar: 'bg-gold-500', text: 'text-gold-600', bg: 'bg-gold-50', label: 'Good try' },
  red: { bar: 'bg-coral-500', text: 'text-coral-600', bg: 'bg-coral-50', label: 'Keep practicing' },
  null: { bar: 'bg-ink-200', text: 'text-ink-400', bg: 'bg-ink-50', label: '' },
}

function fireConfetti() {
  confetti({
    particleCount: 90,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#1abc64', '#ffcd3c', '#17aee0', '#8b5cf6'],
  })
}

export default function ShadowingStage({ lesson, onComplete }) {
  const phrases = lesson.shadowingPhrases
  const [index, setIndex] = useState(0)
  const [liveTranscript, setLiveTranscript] = useState('')
  const [result, setResult] = useState(null) // { score, tier }
  const [scores, setScores] = useState([])
  const [playing, setPlaying] = useState(false)

  const targetPhrase = phrases[index]
  const isLast = index === phrases.length - 1
  const tierStyle = TIER_STYLES[result?.tier ?? null]

  const playPrompt = async () => {
    setPlaying(true)
    try {
      await speak(targetPhrase, { rate: 0.85, pitch: 1.02 })
    } catch {
      /* unsupported browser — ignore */
    } finally {
      setPlaying(false)
    }
  }

  const handleTranscript = (text) => setLiveTranscript(text)

  const handleResult = (finalTranscript) => {
    setLiveTranscript(finalTranscript)
    const evaluation = scoreSpokenPhrase(targetPhrase, finalTranscript)
    setResult(evaluation)
    setScores((s) => [...s, evaluation.score])
    if (evaluation.tier === 'green') fireConfetti()
  }

  const handleNext = () => {
    if (isLast) {
      onComplete(scores)
      return
    }
    setIndex((i) => i + 1)
    setLiveTranscript('')
    setResult(null)
  }

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-md mx-auto">
      <div className="w-full">
        <div className="flex items-center justify-between text-xs font-semibold text-ink-400 mb-1.5">
          <span className="flex items-center gap-1">
            <MicIcon size={13} /> Shadowing
          </span>
          <span>{index + 1}/{phrases.length}</span>
        </div>
        <div className="h-2.5 rounded-full bg-ink-100 overflow-hidden">
          <div
            className="h-full bg-sky-brand-500 rounded-full transition-all duration-400"
            style={{ width: `${((index + (result ? 1 : 0)) / phrases.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="w-full bg-white rounded-3xl shadow-card p-6 flex flex-col items-center gap-5">
        <p className="text-center font-display text-xl font-bold text-ink-900 leading-snug">
          "{targetPhrase}"
        </p>

        <button
          onClick={playPrompt}
          className={`flex items-center gap-2 text-sm font-semibold text-sky-brand-600 bg-sky-brand-400/10 hover:bg-sky-brand-400/20 rounded-full px-4 py-2 transition-colors ${playing ? 'animate-pulse' : ''}`}
        >
          <Volume2 size={16} /> Listen to native audio
        </button>

        <MicButton onResult={handleResult} onTranscript={handleTranscript} disabled={playing} />

        <p className="text-xs text-ink-400 text-center min-h-[16px]">
          {liveTranscript ? `“${liveTranscript}”` : 'Tap the mic and repeat the phrase'}
        </p>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`w-full rounded-2xl p-4 ${tierStyle.bg}`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className={`text-sm font-bold ${tierStyle.text}`}>{tierStyle.label}</span>
                <span className={`text-sm font-bold ${tierStyle.text}`}>{result.score}%</span>
              </div>
              <div className="h-2 rounded-full bg-white/60 overflow-hidden mb-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${result.score}%` }}
                  transition={{ duration: 0.5 }}
                  className={`h-full rounded-full ${tierStyle.bar}`}
                />
              </div>
              <button
                onClick={handleNext}
                className="w-full flex items-center justify-center gap-2 bg-ink-800 hover:bg-ink-900 text-white font-semibold rounded-xl py-2.5 btn-3d"
                style={{ '--btn-shadow': '#000000' }}
              >
                {isLast ? 'Finish Lesson' : 'Next Phrase'} <ArrowRight size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
