import { useState } from 'react'
import { Link } from 'react-router-dom'
import { login } from '../lib/auth'
import Logo from './Logo'
import { alertClass, inputClass } from './ui'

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
    <main className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-xl border border-malam-3 bg-malam-2 p-6">
        <Logo size="lg" as="h1" />
        <p className="text-center text-sm text-kabut">Masuk sebagai admin</p>

        <label className="block space-y-1">
          <span className="text-sm text-kertas/80">Email</span>
          <input type="email" required autoComplete="username" value={email}
            onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </label>

        <label className="block space-y-1">
          <span className="text-sm text-kertas/80">Password</span>
          <input type="password" required autoComplete="current-password" value={password}
            onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </label>

        {error && <p role="alert" className={alertClass}>{error}</p>}

        <button type="submit" disabled={busy}
          className="w-full rounded-md bg-bara py-2 font-bold text-malam hover:bg-bara-terang disabled:opacity-60">
          {busy ? 'Memproses…' : 'Masuk'}
        </button>
        <Link to="/" className="block text-center text-sm text-kabut hover:text-kertas">Kembali ke Dunia</Link>
      </form>
    </main>
  )
}
