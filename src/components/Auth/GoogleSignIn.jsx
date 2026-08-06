import { motion } from 'framer-motion'
import { Sparkles, BookOpen, Mic, Trophy } from 'lucide-react'
import { useStore } from '../../store/useStore'

const FEATURES = [
  { icon: BookOpen, text: '140 lessons from A1 to C2' },
  { icon: Mic, text: 'AI-style speaking & shadowing practice' },
  { icon: Trophy, text: 'XP, streaks, and star ratings' },
]

export default function GoogleSignIn() {
  const signIn = useStore((s) => s.signIn)
  const authError = useStore((s) => s.authError)
  const demoMode = useStore((s) => s.demoMode)

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-brand-500 via-brand-600 to-sky-brand-500 flex items-center justify-center p-6 relative overflow-hidden">
      {/* decorative floating blobs */}
      <div className="absolute -top-20 -left-20 w-72 h-72 bg-gold-400/30 rounded-full blur-3xl animate-float" />
      <div className="absolute -bottom-24 -right-16 w-96 h-96 bg-violet-400/30 rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md bg-white rounded-3xl shadow-card p-8 sm:p-10"
      >
        <div className="flex items-center gap-2 justify-center mb-2">
          <Sparkles className="text-gold-500" size={28} />
          <h1 className="font-display text-3xl font-extrabold text-ink-900">
            English<span className="text-brand-500">Game</span>
          </h1>
        </div>
        <p className="text-center text-ink-400 mb-8">
          Level up your English from A1 to C2, one gamified lesson at a time.
        </p>

        <div className="space-y-3 mb-8">
          {FEATURES.map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3 bg-ink-50 rounded-xl px-4 py-3">
              <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
                <Icon size={18} className="text-brand-600" />
              </div>
              <span className="text-sm font-medium text-ink-700">{text}</span>
            </div>
          ))}
        </div>

        <button
          onClick={signIn}
          className="w-full flex items-center justify-center gap-3 bg-white border-2 border-ink-200 hover:border-brand-400 hover:bg-brand-50 text-ink-800 font-semibold rounded-2xl py-3.5 px-4 transition-colors btn-3d"
          style={{ '--btn-shadow': '#dde1ee' }}
        >
          <GoogleIcon />
          Continue with Google
        </button>

        {demoMode && (
          <p className="mt-4 text-xs text-center text-gold-600 bg-gold-50 rounded-lg py-2 px-3">
            Firebase isn't configured yet — you're in <strong>Demo Mode</strong>.
            Sign-in will create a local demo profile so you can explore the app.
          </p>
        )}

        {authError && (
          <p className="mt-4 text-xs text-center text-coral-500 bg-coral-50 rounded-lg py-2 px-3">
            {authError}
          </p>
        )}
      </motion.div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.8 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l6-6C34.6 5.1 29.6 3 24 3 12.4 3 3 12.4 3 24s9.4 21 21 21 21-9.4 21-21c0-1.4-.1-2.5-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.5 15.9 18.9 13 24 13c3.1 0 5.8 1.1 8 3l6-6C34.6 5.1 29.6 3 24 3 16.3 3 9.6 7.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 45c5.2 0 9.9-1.7 13.6-4.7l-6.3-5.3C29.2 36.6 26.7 37.5 24 37.5c-5.3 0-9.7-3.4-11.3-8.1l-6.5 5C9.5 40.6 16.2 45 24 45z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1 2.6-2.8 4.8-5.1 6.3l6.3 5.3C39.9 37 44 31.4 44 24c0-1.4-.1-2.5-.4-3.5z" />
    </svg>
  )
}
