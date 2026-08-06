import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Volume2, RotateCcw, Check, RefreshCcw, BookOpen, Quote, Languages, Sparkles } from 'lucide-react'
import { speak } from '../../utils/speechUtils'

export default function Flashcard({ card, category, onAssess }) {
  const [flipped, setFlipped] = useState(false)
  const [speaking, setSpeaking] = useState(false)

  // Auto flip reset when card changes
  useEffect(() => {
    setFlipped(false)
  }, [card.id])

  const playAudio = async (e) => {
    if (e) e.stopPropagation()
    setSpeaking(true)
    try {
      await speak(card.word, { rate: 0.9 })
    } catch {
      /* SpeechSynthesis unsupported — silently ignore */
    } finally {
      setSpeaking(false)
    }
  }

  const handleAssess = (e, level) => {
    e.stopPropagation()
    onAssess(level) // 'got_it' | 'review'
  }

  // Highlight word in sentence
  const renderExample = (example, word) => {
    if (!example || !word) return example
    const regex = new RegExp(`(${word})`, 'gi')
    const parts = example.split(regex)
    return parts.map((part, i) =>
      part.toLowerCase() === word.toLowerCase() ? (
        <span key={i} className="text-brand-300 font-bold underline decoration-brand-400 underline-offset-2">
          {part}
        </span>
      ) : (
        part
      )
    )
  }

  return (
    <div className="perspective-1000 w-full max-w-md mx-auto h-[440px] select-none">
      <motion.div
        className="relative w-full h-full preserve-3d cursor-pointer"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
        onClick={() => setFlipped((f) => !f)}
      >
        {/* ================================================================= */}
        {/* FRONT SIDE */}
        {/* ================================================================= */}
        <div className="absolute inset-0 backface-hidden bg-gradient-to-b from-white via-slate-50 to-slate-100/90 rounded-3xl border border-slate-200/80 shadow-2xl p-6 sm:p-7 flex flex-col justify-between overflow-hidden">
          {/* Decorative Background Mesh Glow */}
          <div className="absolute -top-20 -right-20 w-44 h-44 bg-brand-200/40 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -left-20 w-44 h-44 bg-sky-brand-400/20 rounded-full blur-3xl pointer-events-none" />

          {/* Top Bar: Category & Part of Speech */}
          <div className="flex items-center justify-between z-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider bg-brand-100 text-brand-800 rounded-full px-3 py-1 border border-brand-200/60 shadow-sm">
              <BookOpen size={13} className="text-brand-600" />
              {category}
            </span>
            {card.partOfSpeech && (
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 bg-slate-200/70 rounded-full px-3 py-1 border border-slate-300/50">
                {card.partOfSpeech}
              </span>
            )}
          </div>

          {/* Center Hero Content */}
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center z-10 py-2">
            <div className="space-y-1">
              <h3 className="font-display text-4xl sm:text-5xl font-black text-slate-900 tracking-tight drop-shadow-sm">
                {card.word}
              </h3>
              {card.pronunciation && (
                <div className="inline-block bg-slate-100 text-slate-600 font-mono text-sm px-3 py-1 rounded-full border border-slate-200/80">
                  {card.pronunciation}
                </div>
              )}
            </div>

            {/* Audio Button */}
            <button
              type="button"
              onClick={playAudio}
              className={`group relative w-16 h-16 rounded-full bg-gradient-to-tr from-sky-brand-500 to-cyan-400 text-white flex items-center justify-center shadow-lg hover:shadow-cyan-400/30 hover:scale-105 active:scale-95 transition-all duration-200 btn-3d ${
                speaking ? 'ring-4 ring-sky-brand-400/50 animate-pulse' : ''
              }`}
              style={{ '--btn-shadow': '#0e7fa8' }}
              title="Listen Pronunciation"
            >
              <Volume2 size={28} className="group-hover:scale-110 transition-transform" />
              {speaking && (
                <span className="absolute -inset-1 rounded-full border-2 border-sky-400 animate-ping opacity-75" />
              )}
            </button>
            <span className="text-xs font-semibold text-slate-400 tracking-wide">
              {speaking ? 'Speaking...' : 'Click to listen'}
            </span>
          </div>

          {/* Bottom Card Prompt */}
          <div className="z-10 bg-slate-100/90 rounded-2xl p-3 flex items-center justify-center gap-2 border border-slate-200/60 shadow-inner">
            <RotateCcw size={15} className="text-brand-600 animate-spin-slow" />
            <span className="text-xs font-bold text-slate-600 tracking-wide">
              Tap card or click anywhere to flip
            </span>
          </div>
        </div>

        {/* ================================================================= */}
        {/* BACK SIDE */}
        {/* ================================================================= */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-2xl p-6 flex flex-col justify-between overflow-hidden">
          {/* Gradient Overlay */}
          <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-brand-600/20 to-transparent pointer-events-none" />

          {/* Top Bar: Word Title + Audio Quick Replay */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 z-10">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-display text-2xl font-black text-brand-300">{card.word}</h4>
                {card.partOfSpeech && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                    {card.partOfSpeech}
                  </span>
                )}
              </div>
              {card.pronunciation && (
                <p className="text-xs text-slate-400 font-mono">{card.pronunciation}</p>
              )}
            </div>

            <button
              type="button"
              onClick={playAudio}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-400 hover:text-sky-300 border border-slate-700 transition-colors"
              title="Listen again"
            >
              <Volume2 size={18} />
            </button>
          </div>

          {/* Middle Body: Definition & Example & Translations */}
          <div className="flex-1 my-3 overflow-y-auto pr-1 space-y-3.5 z-10 text-left">
            {/* Definition Box */}
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-3.5 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-brand-400 block mb-1">
                Definition
              </span>
              <p className="text-sm font-medium text-slate-100 leading-snug">{card.definition}</p>
            </div>

            {/* Example Sentence */}
            {card.example && (
              <div className="bg-slate-800/40 border-l-4 border-brand-400 rounded-r-2xl p-3 bg-slate-800/30">
                <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  <Quote size={11} className="text-brand-400" /> Example
                </div>
                <p className="text-xs sm:text-sm italic text-slate-300 leading-relaxed">
                  "{renderExample(card.example, card.word)}"
                </p>
              </div>
            )}

            {/* Lao & Thai Translations */}
            {(card.laoTranslation || card.thaiTranslation) && (
              <div className="bg-slate-800/50 rounded-xl p-3 border border-slate-800 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Languages size={12} className="text-sky-400" /> Translation
                </span>
                <div className="flex flex-wrap gap-2 text-xs">
                  {card.laoTranslation && (
                    <span className="bg-slate-900/90 text-emerald-300 px-2.5 py-1 rounded-lg border border-slate-700/60 font-medium">
                      🇱🇦 Lao: <strong className="text-white">{card.laoTranslation}</strong>
                    </span>
                  )}
                  {card.thaiTranslation && (
                    <span className="bg-slate-900/90 text-sky-300 px-2.5 py-1 rounded-lg border border-slate-700/60 font-medium">
                      🇹🇭 Thai: <strong className="text-white">{card.thaiTranslation}</strong>
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Synonyms & Antonyms */}
            {(card.synonym || card.antonym) && (
              <div className="flex flex-wrap gap-2 text-xs pt-0.5">
                {card.synonym && (
                  <span className="bg-emerald-950/80 text-emerald-300 px-2.5 py-1 rounded-lg border border-emerald-800/60">
                    Synonym: <strong className="text-white">{card.synonym}</strong>
                  </span>
                )}
                {card.antonym && (
                  <span className="bg-coral-950/80 text-coral-300 px-2.5 py-1 rounded-lg border border-coral-800/60">
                    Antonym: <strong className="text-white">{card.antonym}</strong>
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons: Review vs Got It */}
          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800 z-10">
            <button
              type="button"
              onClick={(e) => handleAssess(e, 'review')}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-coral-500 to-rose-600 hover:from-coral-400 hover:to-rose-500 text-white rounded-xl py-3 text-sm font-bold shadow-md btn-3d"
              style={{ '--btn-shadow': '#991b1b' }}
            >
              <RefreshCcw size={16} /> Need Review
            </button>
            <button
              type="button"
              onClick={(e) => handleAssess(e, 'got_it')}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-brand-500 to-emerald-600 hover:from-brand-400 hover:to-emerald-500 text-white rounded-xl py-3 text-sm font-bold shadow-md btn-3d"
              style={{ '--btn-shadow': '#124e30' }}
            >
              <Check size={18} /> Got It! <Sparkles size={14} className="text-gold-300" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
