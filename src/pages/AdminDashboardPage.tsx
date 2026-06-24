import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import {
  ADMIN_TOKEN_STORAGE_KEY,
  getSosAlerts,
  resolveSosAlert,
  type SosAlert,
} from '../lib/api'

function formatTime(iso: string) {
  try {
    const d = new Date(iso)
    return d.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'medium',
    })
  } catch {
    return iso
  }
}

function voiceSrc(raw: string | null): string | null {
  if (!raw) return null
  if (raw.startsWith('data:')) return raw
  return `data:audio/webm;base64,${raw}`
}

function statusLabel(status: SosAlert['status']) {
  return status === 'no-communication'
    ? 'NO COMMUNICATION'
    : 'COMMUNICATING'
}

function cardTone(alert: SosAlert) {
  if (alert.resolved) {
    return 'border-white/10 bg-slate-900/50 ring-white/10'
  }
  if (alert.status === 'no-communication') {
    return 'border-red-500/45 bg-red-950/40 ring-red-500/35'
  }
  return 'border-orange-500/40 bg-orange-950/35 ring-orange-500/30'
}

export function AdminDashboardPage() {
  const navigate = useNavigate()
  const [alerts, setAlerts] = useState<SosAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [resolvingId, setResolvingId] = useState<string | null>(null)
  const refreshRef = useRef<() => Promise<void>>(async () => {})

  const hasToken = () => !!localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY)

  useEffect(() => {
    if (!hasToken()) {
      navigate('/admin/login', { replace: true })
      return
    }

    let cancelled = false

    async function refresh() {
      const token = localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY)
      if (!token) {
        navigate('/admin/login', { replace: true })
        return
      }
      try {
        const data = await getSosAlerts(token)
        if (cancelled) return
        setAlerts(data.alerts)
        setError('')
      } catch (err) {
        if (cancelled) return
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY)
          navigate('/admin/login', { replace: true })
          return
        }
        setError(
          axios.isAxiosError(err)
            ? 'Could not load alerts. Is the API running on port 3001?'
            : 'Failed to load alerts.',
        )
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    refreshRef.current = refresh

    void refresh()
    const id = window.setInterval(() => {
      void refresh()
    }, 5000)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [navigate])

  function logout() {
    localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY)
    navigate('/admin/login', { replace: true })
  }

  async function handleResolve(alertId: string) {
    const token = localStorage.getItem(ADMIN_TOKEN_STORAGE_KEY)
    if (!token) {
      navigate('/admin/login', { replace: true })
      return
    }
    setResolvingId(alertId)
    try {
      await resolveSosAlert(alertId, token)
      await refreshRef.current()
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        localStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY)
        navigate('/admin/login', { replace: true })
        return
      }
      setError('Could not mark alert as resolved.')
    } finally {
      setResolvingId(null)
    }
  }

  if (!hasToken()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        Redirecting…
      </div>
    )
  }

  const activeCount = alerts.filter((a) => !a.resolved).length

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-amber-500/20 bg-slate-900/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-500/90">
              Admin · Response console
            </p>
            <h1 className="text-lg font-semibold text-white">
              SafeCircle — SOS alerts
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-xs text-slate-500">
              Refresh: every 5s · Open:{' '}
              <span className="font-semibold text-amber-200/90">{activeCount}</span>
            </span>
            <button
              type="button"
              onClick={logout}
              className="text-sm font-medium text-slate-400 hover:text-white"
            >
              Sign out
            </button>
            <Link
              to="/"
              className="text-sm font-medium text-slate-400 hover:text-white"
            >
              Public site
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        {loading && alerts.length === 0 ? (
          <p className="text-sm text-slate-400">Loading alerts…</p>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-amber-500/40 bg-amber-950/40 px-4 py-3 text-sm text-amber-100"
          >
            {error}
          </div>
        ) : null}

        {!loading && alerts.length === 0 && !error ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center">
            <p className="text-slate-300">No SOS alerts in the queue.</p>
            <p className="mt-2 text-sm text-slate-500">
              User alerts appear when someone completes the flow on the{' '}
              <Link to="/sos" className="text-amber-400 hover:underline">
                SOS page
              </Link>
              .
            </p>
          </div>
        ) : null}

        {alerts.length > 0 ? (
          <ul className="flex flex-col gap-4">
            {alerts.map((a) => {
              const audioSrc = voiceSrc(a.voiceMessage)
              return (
                <li
                  key={a.id}
                  className={`rounded-2xl border p-5 ring-1 transition ${cardTone(a)} ${
                    a.resolved ? 'opacity-70' : ''
                  }`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ring-1 ${
                            a.status === 'no-communication'
                              ? 'bg-red-600/90 text-white ring-red-400/50'
                              : 'bg-orange-500/90 text-slate-950 ring-orange-300/50'
                          }`}
                        >
                          {statusLabel(a.status)}
                        </span>
                        {a.resolved ? (
                          <span className="rounded-full bg-slate-600/50 px-2.5 py-0.5 text-[11px] font-semibold uppercase text-slate-300">
                            Resolved
                          </span>
                        ) : null}
                        <span className="text-sm text-slate-300">
                          Received: {formatTime(a.receivedAt)}
                        </span>
                      </div>
                      <p className="font-mono text-sm text-slate-200">
                        {a.latitude.toFixed(5)}, {a.longitude.toFixed(5)}
                      </p>
                      <p className="text-xs text-slate-500">
                        Device time: {formatTime(a.timestamp)}
                      </p>
                      {a.message ? (
                        <div className="rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Message
                          </p>
                          <p className="mt-1 text-sm text-slate-200">{a.message}</p>
                        </div>
                      ) : (
                        <p className="text-xs italic text-slate-500">No text message</p>
                      )}
                      {audioSrc ? (
                        <div className="rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                            Voice message
                          </p>
                          <audio
                            src={audioSrc}
                            controls
                            className="mt-2 h-10 w-full max-w-md"
                          />
                        </div>
                      ) : (
                        <p className="text-xs italic text-slate-500">No voice message</p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col">
                      <a
                        href={`https://www.openstreetmap.org/?mlat=${a.latitude}&mlon=${a.longitude}&zoom=16`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center rounded-full bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/15 hover:bg-white/15"
                      >
                        Open map
                      </a>
                      {!a.resolved ? (
                        <button
                          type="button"
                          onClick={() => void handleResolve(a.id)}
                          disabled={resolvingId === a.id}
                          className="inline-flex items-center justify-center rounded-full bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {resolvingId === a.id ? 'Updating…' : 'Mark as resolved'}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : null}
      </main>
    </div>
  )
}
