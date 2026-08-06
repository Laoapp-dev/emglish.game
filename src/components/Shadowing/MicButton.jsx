import { useCallback, useEffect, useRef, useState } from 'react'
import { Mic, MicOff, Loader2 } from 'lucide-react'
import { createRecognizer, isSpeechRecognitionSupported } from '../../utils/speechUtils'

/**
 * Click to start/stop listening. Streams interim transcripts via onTranscript,
 * and reports the final transcript via onResult when recognition ends.
 */
export default function MicButton({ onResult, onTranscript, disabled }) {
  const [listening, setListening] = useState(false)
  const [unsupported, setUnsupported] = useState(false)
  const recognizerRef = useRef(null)

  useEffect(() => {
    if (!isSpeechRecognitionSupported()) {
      setUnsupported(true)
    }
  }, [])

  const startListening = useCallback(() => {
    if (unsupported || disabled) return
    const recognizer = createRecognizer()
    if (!recognizer) {
      setUnsupported(true)
      return
    }
    recognizerRef.current = recognizer
    let finalTranscript = ''

    recognizer.onstart = () => setListening(true)
    recognizer.onresult = (event) => {
      let interim = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript
        if (event.results[i].isFinal) finalTranscript += transcript
        else interim += transcript
      }
      onTranscript?.(finalTranscript + interim)
    }
    recognizer.onerror = () => setListening(false)
    recognizer.onend = () => {
      setListening(false)
      onResult(finalTranscript.trim())
    }

    recognizer.start()
  }, [disabled, onResult, onTranscript, unsupported])

  const stopListening = useCallback(() => {
    recognizerRef.current?.stop()
  }, [])

  if (unsupported) {
    return (
      <div className="flex flex-col items-center gap-2">
        <div className="w-20 h-20 rounded-full bg-ink-200 flex items-center justify-center">
          <MicOff size={28} className="text-ink-400" />
        </div>
        <p className="text-xs text-ink-400 max-w-[180px] text-center">
          Speech recognition isn't supported in this browser. Try Chrome on desktop or Android.
        </p>
      </div>
    )
  }

  return (
    <button
      onClick={listening ? stopListening : startListening}
      disabled={disabled}
      className={[
        'w-20 h-20 rounded-full flex items-center justify-center transition-all btn-3d disabled:opacity-50',
        listening ? 'bg-coral-500 scale-105 animate-pulse-ring' : 'bg-brand-500 hover:bg-brand-400',
      ].join(' ')}
      style={{ '--btn-shadow': listening ? '#b8332c' : '#127942' }}
    >
      {listening ? <Loader2 size={30} className="text-white animate-spin" /> : <Mic size={30} className="text-white" />}
    </button>
  )
}
