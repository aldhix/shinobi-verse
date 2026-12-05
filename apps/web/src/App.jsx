import { useCallback, useEffect, useState } from 'react'
import HomePage from './components/HomePage'
import LoginPage from './components/LoginPage'
import { fetchMe, getToken, logout, onUnauthorized } from './lib/auth'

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
    return <Centered><p role="status" className="text-stone-400">Memeriksa sesi…</p></Centered>
  }
  if (session === 'error') {
    return (
      <Centered>
        <p role="alert" className="text-red-400">Tidak dapat terhubung ke server.</p>
        <button onClick={retry} className="rounded-md bg-orange-600 px-4 py-2 font-semibold text-white hover:bg-orange-500">
          Coba lagi
        </button>
      </Centered>
    )
  }
  if (!session) return <LoginPage onLogin={setSession} />
  return <HomePage user={session} onLogout={handleLogout} />
}

function Centered({ children }) {
  return (
    <main className="min-h-screen bg-stone-950 text-stone-100 flex flex-col items-center justify-center gap-4">
      {children}
    </main>
  )
}
