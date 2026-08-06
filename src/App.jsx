import { useEffect, Suspense, lazy } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useStore } from './store/useStore'
import GoogleSignIn from './components/Auth/GoogleSignIn'
import Navbar from './components/Layout/Navbar'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const LessonPage = lazy(() => import('./pages/LessonPage'))

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-24">
      <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  )
}

export default function App() {
  const initAuthListener = useStore((s) => s.initAuthListener)
  const authLoading = useStore((s) => s.authLoading)
  const profile = useStore((s) => s.profile)

  useEffect(() => {
    const unsubscribe = initAuthListener()
    return unsubscribe
  }, [initAuthListener])

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-50">
        <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!profile) {
    return <GoogleSignIn />
  }

  return (
    <HashRouter>
      <div className="min-h-screen bg-ink-50">
        <Navbar />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/lesson/:levelId/:lessonId" element={<LessonPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </div>
    </HashRouter>
  )
}
