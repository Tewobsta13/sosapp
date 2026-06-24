import axios from 'axios'
import { type FormEvent, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ADMIN_TOKEN_STORAGE_KEY, postAdminLogin } from '../lib/api'

export function AdminLoginPage() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY)) {
      navigate('/admin', { replace: true })
    }
  }, [navigate])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await postAdminLogin(password)
      localStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, res.token)
      navigate('/admin', { replace: true })
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        setError('Invalid password.')
      } else {
        setError('Could not sign in. Is the API running?')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-white/10 px-6 py-4">
        <Link to="/" className="text-sm font-medium text-slate-400 hover:text-white">
          ← SafeCircle AI
        </Link>
      </header>

      <main className="mx-auto flex max-w-md flex-col px-6 pt-16">
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-500/90">
          Restricted
        </p>
        <h1 className="mt-2 text-2xl font-semibold text-white">Admin sign-in</h1>
        <p className="mt-2 text-sm text-slate-400">
          Enter the operations password to open the response console.
        </p>

        <form onSubmit={onSubmit} className="mt-10 space-y-4">
          <label className="block">
            <span className="text-xs font-medium text-slate-400">Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-amber-500/40 focus:ring-2 focus:ring-amber-500/20"
              required
            />
          </label>

          {error ? (
            <p className="text-sm text-red-300" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-amber-600 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-500 disabled:opacity-60"
          >
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </main>
    </div>
  )
}
