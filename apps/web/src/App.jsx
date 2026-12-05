import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import LoginPage from './components/LoginPage'
import WorldLoading from './components/WorldLoading'
import { worldFrame } from './components/ui'
import { fetchMe, getToken, logout, onUnauthorized } from './lib/auth'
import { MASTERS } from './lib/masters'
import { ALL_PAGES } from './navigation'
import MasterPage from './pages/MasterPage'
import ShinobiPage from './pages/ShinobiPage'

// three.js besar: hanya diunduh saat membuka Dunia
const WorldPage = lazy(() => import('./pages/WorldPage'))

// session: 'checking' | 'error' | null (belum login) | objek user
export default function App() {
  const [session, setSession] = useState(() => (getToken() ? 'checking' : null))

  const loadMe = useCallback(() => {
    fetchMe()
      .then(setSession)
      .catch(() => setSession(getToken() ? 'error' : null))
  }, [])

  useEffect(() => {
    if (getToken()) loadMe()
    return onUnauthorized(() => setSession(null))
  }, [loadMe])

  function retry() {
    setSession('checking')
    loadMe()
  }

  async function handleLogout() {
    await logout()
    setSession(null)
  }

  if (session === 'checking') {
    return <Centered><p role="status" className="text-kabut">Memeriksa sesi…</p></Centered>
  }
  if (session === 'error') {
    return (
      <Centered>
        <p role="alert" className="text-red-400">Tidak dapat terhubung ke server.</p>
        <button onClick={retry} className="rounded-md bg-bara px-4 py-2 font-bold text-malam hover:bg-bara-terang">
          Coba lagi
        </button>
      </Centered>
    )
  }
  if (!session) return <LoginPage onLogin={setSession} />
  return (
    <Routes>
      <Route element={<AppShell user={session} onLogout={handleLogout} />}>
        {ALL_PAGES.map((page) => (
          <Route key={page.to} path={page.to} element={pageElement(page)} />
        ))}
        <Route path="*" element={<Navigate to="/dunia" replace />} />
      </Route>
    </Routes>
  )
}

function pageElement(page) {
  if (page.to === '/dunia') {
    return (
      <Suspense fallback={<section className={worldFrame}><WorldLoading /></section>}>
        <WorldPage page={page} />
      </Suspense>
    )
  }
  if (page.to === '/shinobi') return <ShinobiPage page={page} />
  // key: ganti menu master = halaman baru (state tidak terbawa)
  return <MasterPage key={page.to} page={page} master={MASTERS[page.to]} />
}

function Centered({ children }) {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4">
      {children}
    </main>
  )
}
