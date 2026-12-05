import { Suspense, lazy, startTransition, useCallback, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import AppShell from './components/AppShell'
import LoginPage from './components/LoginPage'
import WorldLoading from './components/WorldLoading'
import { worldFrame } from './components/ui'
import { fetchMe, getToken, logout, onUnauthorized } from './lib/auth'
import { MASTERS } from './lib/masters'
import { ALL_PAGES } from './navigation'
import DashboardPage from './pages/DashboardPage'
import MasterPage from './pages/MasterPage'
import ShinobiPage from './pages/ShinobiPage'

// three.js besar: hanya diunduh saat membuka Dunia
const WorldPage = lazy(() => import('./pages/WorldPage'))

// Rute: '/' Dunia publik (tanpa login) · '/login' · '/admin/*' khusus admin.
// session: 'checking' | 'error' | null (belum login) | objek user
export default function App() {
  const navigate = useNavigate()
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
    // satu transition bersama perpindahan rute (React Router v7), agar area admin
    // tidak sempat melihat sesi kosong lalu mengarahkan ke /login
    startTransition(() => {
      setSession(null)
      navigate('/', { replace: true })
    })
  }

  const signedIn = typeof session === 'object' && session !== null
  return (
    <Routes>
      <Route path="/" element={
        <Suspense fallback={<section className={worldFrame}><WorldLoading /></section>}>
          <WorldPage signedIn={signedIn} />
        </Suspense>
      } />
      <Route path="/login" element={session === null ? <LoginPage onLogin={setSession} /> : <Navigate to="/admin" replace />} />
      <Route path="/admin/*" element={<AdminArea session={session} onRetry={retry} onLogout={handleLogout} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

// Area admin: tunggu cek sesi; belum login → halaman login.
function AdminArea({ session, onRetry, onLogout }) {
  if (session === 'checking') {
    return <Centered><p role="status" className="text-kabut">Memeriksa sesi…</p></Centered>
  }
  if (session === 'error') {
    return (
      <Centered>
        <p role="alert" className="text-red-400">Tidak dapat terhubung ke server.</p>
        <button onClick={onRetry} className="rounded-md bg-bara px-4 py-2 font-bold text-malam hover:bg-bara-terang">
          Coba lagi
        </button>
      </Centered>
    )
  }
  if (!session) return <Navigate to="/login" replace />
  return (
    <Routes>
      <Route element={<AppShell user={session} onLogout={onLogout} />}>
        {ALL_PAGES.map((page) => (
          <Route key={page.to} path={page.to.replace(/^\/admin\/?/, '') || undefined} index={page.to === '/admin'}
            element={pageElement(page)} />
        ))}
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  )
}

function pageElement(page) {
  if (page.to === '/admin') return <DashboardPage page={page} />
  if (page.to === '/admin/shinobi') return <ShinobiPage page={page} />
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
