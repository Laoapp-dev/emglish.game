// ============================================================================
// Web Speech API helpers
//   - speak(): SpeechSynthesis playback (native prompt audio) with pitch/rate
//   - createRecognizer(): SpeechRecognition wrapper for shadowing input
// ============================================================================

export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function isSpeechRecognitionSupported() {
  return typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
}

let cachedVoices = []
export function loadVoices() {
  return new Promise((resolve) => {
    if (!isSpeechSynthesisSupported()) return resolve([])
    const voices = window.speechSynthesis.getVoices()
    if (voices.length) {
      cachedVoices = voices
      return resolve(voices)
    }
    window.speechSynthesis.onvoiceschanged = () => {
      cachedVoices = window.speechSynthesis.getVoices()
      resolve(cachedVoices)
    }
  })
}

/**
 * Speak text using SpeechSynthesis.
 * @param {string} text
 * @param {{ rate?: number, pitch?: number, lang?: string }} opts
 */
export function speak(text, opts = {}) {
  return new Promise((resolve, reject) => {
    if (!isSpeechSynthesisSupported()) {
      reject(new Error('SpeechSynthesis not supported in this browser.'))
      return
    }
    window.speechSynthesis.cancel() // stop any current utterance
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = opts.lang || 'en-US'
    utterance.rate = opts.rate ?? 0.95
    utterance.pitch = opts.pitch ?? 1
    const preferred = cachedVoices.find((v) => v.lang === utterance.lang)
    if (preferred) utterance.voice = preferred

    utterance.onend = () => resolve()
    utterance.onerror = (e) => reject(e)
    window.speechSynthesis.speak(utterance)
  })
}

export function cancelSpeech() {
  if (isSpeechSynthesisSupported()) window.speechSynthesis.cancel()
}

/**
 * Creates a SpeechRecognition instance configured for shadowing exercises.
 * Returns null if unsupported so callers can gracefully fall back.
 */
export function createRecognizer({ lang = 'en-US' } = {}) {
  const SpeechRecognitionImpl = typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null
  if (!SpeechRecognitionImpl) return null

  const recognizer = new SpeechRecognitionImpl()
  recognizer.lang = lang
  recognizer.continuous = false
  recognizer.interimResults = true
  recognizer.maxAlternatives = 3
  return recognizer
}
