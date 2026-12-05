import { useState } from 'react'
import { login } from '../lib/auth'

const inputClass =
  'w-full rounded-md border border-stone-700 bg-stone-900 px-3 py-2 text-stone-100 focus:border-orange-500 focus:outline-none'

export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      onLogin(await login(email, password))
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-stone-950 text-stone-100 flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-xl border border-stone-800 bg-stone-900/60 p-6">
        <h1 className="text-3xl font-bold tracking-wide text-orange-500 text-center">Shinobi Verse</h1>
        <p className="text-center text-sm text-stone-400">Masuk sebagai admin</p>

        <label className="block space-y-1">
          <span className="text-sm text-stone-300">Email</span>
          <input type="email" required autoComplete="username" value={email}
            onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </label>

        <label className="block space-y-1">
          <span className="text-sm text-stone-300">Password</span>
          <input type="password" required autoComplete="current-password" value={password}
            onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </label>

        {error && <p role="alert" className="rounded-md bg-red-950 px-3 py-2 text-sm text-red-300">{error}</p>}

        <button type="submit" disabled={busy}
          className="w-full rounded-md bg-orange-600 py-2 font-semibold text-white hover:bg-orange-500 disabled:opacity-60">
          {busy ? 'Memproses…' : 'Masuk'}
        </button>
      </form>
    </main>
  )
}
