import { Flame, Gem, LogOut } from 'lucide-react'
import { useStore } from '../../store/useStore'

export default function Navbar() {
  const profile = useStore((s) => s.profile)
  const signOut = useStore((s) => s.signOut)

  if (!profile) return null

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-ink-100">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-display text-xl font-extrabold text-ink-900">
            English<span className="text-brand-500">Game</span>
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <Stat icon={<Flame size={18} className="text-coral-500" />} value={profile.streakCount ?? 0} bg="bg-coral-50" />
          <Stat icon={<Gem size={18} className="text-sky-brand-500" />} value={profile.totalXP ?? 0} bg="bg-sky-brand-400/10" />

          <span className="hidden sm:inline-block text-xs font-bold uppercase tracking-wide bg-brand-100 text-brand-700 rounded-full px-3 py-1">
            {profile.currentCEFR}
          </span>

          <div className="flex items-center gap-2 pl-2 border-l border-ink-100">
            {profile.photoURL ? (
              <img src={profile.photoURL} alt={profile.displayName} className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-violet-400 text-white flex items-center justify-center text-sm font-bold">
                {profile.displayName?.[0]?.toUpperCase() || 'U'}
              </div>
            )}
            <button
              onClick={signOut}
              title="Sign out"
              className="text-ink-400 hover:text-coral-500 transition-colors p-1.5 rounded-lg hover:bg-coral-50"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

function Stat({ icon, value, bg }) {
  return (
    <div className={`flex items-center gap-1.5 ${bg} rounded-full px-3 py-1.5`}>
      {icon}
      <span className="text-sm font-bold text-ink-700">{value}</span>
    </div>
  )
}
