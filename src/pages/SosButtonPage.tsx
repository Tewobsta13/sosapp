import axios from 'axios'
import { Link } from 'react-router-dom'
import {
  type FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { postSos, type SosStatus } from '../lib/api'
import { SosVoiceRecorder } from '../shared/SosVoiceRecorder'

const REASSURE_MS = 2600

type FlowPhase =
  | 'idle'
  | 'reassuring'
  | 'talk-question'
  | 'no-guidance'
  | 'yes-details'
  | 'sending'
  | 'complete'
  | 'error'

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('no-geolocation'))
      return
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 25_000,
      maximumAge: 0,
    })
  })
}

function sleep(ms: number) {
  return new Promise<void>((r) => {
    window.setTimeout(r, ms)
  })
}

export function SosButtonPage() {
  const [phase, setPhase] = useState<FlowPhase>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [latitude, setLatitude] = useState<number | null>(null)
  const [longitude, setLongitude] = useState<number | null>(null)
  const [optionalMessage, setOptionalMessage] = useState('')
  const [sendBranch, setSendBranch] = useState<'no' | 'yes' | null>(null)
  const [voiceDataUrl, setVoiceDataUrl] = useState<string | null>(null)
  const flowSessionRef = useRef(0)

  const sendAlert = useCallback(
    async (status: SosStatus, message?: string) => {
      if (latitude === null || longitude === null) {
        setPhase('error')
        setErrorMessage('Location is required to send an alert.')
        return
      }
      setPhase('sending')
      setErrorMessage('')
      const timestamp = new Date().toISOString()
      try {
        await postSos({
          latitude,
          longitude,
          status,
          timestamp,
          ...(message !== undefined && message !== '' ? { message } : {}),
          ...(voiceDataUrl ? { voiceMessage: voiceDataUrl } : {}),
        })
        setPhase('complete')
      } catch (err) {
        setPhase('error')
        if (axios.isAxiosError(err) && err.response?.data?.error) {
          setErrorMessage(
            String((err.response.data as { error?: string }).error),
          )
        } else {
          setErrorMessage(
            'Could not reach the safety server. Check that the API is running.',
          )
        }
      }
    },
    [latitude, longitude, voiceDataUrl],
  )

  useEffect(() => {
    if (phase !== 'reassuring') return

    const session = flowSessionRef.current
    let cancelled = false

    ;(async () => {
      setErrorMessage('')
      try {
        const [pos] = await Promise.all([getPosition(), sleep(REASSURE_MS)])
        if (cancelled || flowSessionRef.current !== session) return
        setLatitude(pos.coords.latitude)
        setLongitude(pos.coords.longitude)
        setPhase('talk-question')
      } catch {
        if (cancelled || flowSessionRef.current !== session) return
        setPhase('error')
        setErrorMessage(
          'We need your location to alert the Safety Team. Please allow location access and try again.',
        )
      }
    })()

    return () => {
      cancelled = true
    }
  }, [phase])

  function handleSosClick() {
    if (!('geolocation' in navigator)) {
      setPhase('error')
      setErrorMessage('Location is not available in this browser.')
      return
    }
    flowSessionRef.current += 1
    setLatitude(null)
    setLongitude(null)
    setOptionalMessage('')
    setSendBranch(null)
    setVoiceDataUrl(null)
    setPhase('reassuring')
  }

  function handleTalkNo() {
    setSendBranch('no')
    setPhase('no-guidance')
  }

  function handleNoContinue() {
    void sendAlert('no-communication')
  }

  function handleTalkYes() {
    setSendBranch('yes')
    setPhase('yes-details')
  }

  function handleYesSubmit(e: FormEvent) {
    e.preventDefault()
    void sendAlert('communicating', optionalMessage.trim())
  }

  function handleStartOver() {
    setPhase('idle')
    setErrorMessage('')
    setOptionalMessage('')
    setLatitude(null)
    setLongitude(null)
    setSendBranch(null)
    setVoiceDataUrl(null)
  }

  const showSosButton = phase === 'idle' || phase === 'error'
  const showReassuring = phase === 'reassuring'
  const showTalk = phase === 'talk-question'
  const showNoPath =
    phase === 'no-guidance' || (phase === 'sending' && sendBranch === 'no')
  const showYesForm =
    phase === 'yes-details' || (phase === 'sending' && sendBranch === 'yes')
  const showSending = phase === 'sending'

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-white/10 bg-black/40 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <Link
            to="/"
            className="text-sm font-semibold tracking-wide text-white hover:text-zinc-300"
          >
            ← SafeCircle AI
          </Link>
        </div>
      </header>

      <main className="mx-auto flex max-w-lg flex-col items-center px-6 pb-16 pt-10 sm:pt-16">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div className="absolute left-1/2 top-0 h-[380px] w-[520px] -translate-x-1/2 rounded-full bg-teal-900/20 blur-3xl" />
        </div>

        <div className="relative w-full text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-teal-400/90">
            Emergency support
          </p>
          {!showReassuring && phase === 'idle' ? (
            <>
              <h1 className="mt-3 text-balance text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Help is one step away
              </h1>
              <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
                Tap only if you need the Safety Team. Your location is shared
                after you answer a few quick questions.
              </p>
            </>
          ) : null}
        </div>

        {showSosButton ? (
          <div className="relative mt-12 flex w-full flex-col items-center">
            <button
              type="button"
              onClick={handleSosClick}
              className="group relative flex h-48 w-48 items-center justify-center rounded-full bg-gradient-to-b from-red-600 to-red-800 text-center shadow-[0_0_50px_rgba(185,28,28,0.4)] ring-4 ring-red-600/25 transition hover:from-red-500 hover:to-red-700 hover:shadow-[0_0_70px_rgba(248,113,113,0.45)] sm:h-56 sm:w-56"
            >
              <span className="absolute inset-3 rounded-full border border-white/15" />
              <span className="relative px-4 text-base font-bold uppercase leading-tight tracking-wide text-white drop-shadow-md sm:text-lg">
                I NEED HELP / SOS
              </span>
            </button>
          </div>
        ) : null}

        {showReassuring ? (
          <div
            className="relative mt-14 w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900/60 px-8 py-10 text-center backdrop-blur-sm"
            role="status"
            aria-live="polite"
          >
            <p className="text-xl font-medium leading-snug text-zinc-100">
              It&apos;s okay. We are here for you.
            </p>
            <p className="mt-4 text-lg text-teal-200/90">Help is on the way.</p>
            <div className="mt-8 flex justify-center">
              <span
                className="inline-block h-10 w-10 animate-spin rounded-full border-2 border-teal-400/30 border-t-teal-400"
                aria-hidden="true"
              />
            </div>
            <p className="mt-6 text-xs text-zinc-500">
              Securing your location…
            </p>
          </div>
        ) : null}

        {showTalk ? (
          <div className="relative mt-12 w-full max-w-md">
            <p className="text-center text-lg font-medium text-zinc-100">
              Can you talk right now?
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={handleTalkYes}
                className="rounded-2xl bg-teal-600 px-8 py-4 text-base font-semibold text-white hover:bg-teal-500"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={handleTalkNo}
                className="rounded-2xl bg-zinc-800 px-8 py-4 text-base font-semibold text-zinc-100 ring-1 ring-white/15 hover:bg-zinc-700"
              >
                No
              </button>
            </div>
          </div>
        ) : null}

        {showNoPath ? (
          <div className="relative mt-10 w-full max-w-md space-y-6">
            <div className="rounded-2xl border border-white/10 bg-zinc-900/50 p-6 text-left">
              <p className="font-medium text-zinc-100">
                That&apos;s okay. Focus on staying safe.
              </p>
              <p className="mt-2 text-sm text-zinc-400">Follow these steps:</p>
              <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-zinc-300">
                <li>Move to a safer location if possible</li>
                <li>Stay calm and breathe slowly</li>
                <li>Keep your phone charged and nearby</li>
                <li>Do not engage with danger if unsafe</li>
              </ol>
            </div>
            <SosVoiceRecorder
              onVoiceChange={setVoiceDataUrl}
              disabled={showSending}
            />
            <button
              type="button"
              onClick={handleNoContinue}
              disabled={showSending}
              className="w-full rounded-2xl bg-red-600 py-4 text-base font-semibold text-white hover:bg-red-500 disabled:opacity-60"
            >
              {showSending ? 'Sending alert…' : 'Send alert to Safety Team'}
            </button>
          </div>
        ) : null}

        {showYesForm ? (
          <form
            onSubmit={handleYesSubmit}
            className="relative mt-10 w-full max-w-md space-y-6"
          >
            <label className="block text-left">
              <span className="text-sm font-medium text-zinc-300">
                Briefly describe your situation (optional)
              </span>
              <textarea
                value={optionalMessage}
                onChange={(e) => setOptionalMessage(e.target.value)}
                rows={4}
                className="mt-3 w-full resize-none rounded-xl border border-white/10 bg-zinc-900/60 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-teal-500/50 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                placeholder="Optional — any detail helps responders prepare."
              />
            </label>
            <SosVoiceRecorder
              onVoiceChange={setVoiceDataUrl}
              disabled={showSending}
            />
            <button
              type="submit"
              disabled={showSending}
              className="w-full rounded-2xl bg-red-600 py-4 text-base font-semibold text-white hover:bg-red-500 disabled:opacity-60"
            >
              {showSending ? 'Sending…' : 'Send alert to Safety Team'}
            </button>
          </form>
        ) : null}

        {showSending && !showNoPath && !showYesForm ? (
          <p className="relative mt-8 text-sm text-zinc-400">Sending alert…</p>
        ) : null}

        {phase === 'complete' ? (
          <div
            role="status"
            className="relative mt-12 w-full max-w-md rounded-2xl border border-emerald-500/30 bg-emerald-950/35 p-8 text-center"
          >
            <p className="text-lg font-semibold text-emerald-100">
              You are connected to the Safety Team
            </p>
            <p className="mt-3 text-sm text-emerald-200/90">
              Your alert has been sent
            </p>
            <button
              type="button"
              onClick={handleStartOver}
              className="mt-8 text-sm font-medium text-zinc-400 underline decoration-zinc-600 underline-offset-4 hover:text-zinc-300"
            >
              Done
            </button>
          </div>
        ) : null}

        {phase === 'error' && errorMessage ? (
          <div
            role="alert"
            className="relative mt-10 w-full max-w-md rounded-2xl border border-red-500/40 bg-red-950/40 p-6 text-center"
          >
            <p className="text-sm text-red-100">{errorMessage}</p>
            <button
              type="button"
              onClick={handleStartOver}
              className="mt-6 rounded-full bg-white/10 px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/15 hover:bg-white/15"
            >
              Try again
            </button>
          </div>
        ) : null}

        <p className="relative mt-16 max-w-md text-center text-xs text-zinc-600">
          Demo for hackathon presentation. For life-threatening emergencies,
          contact local emergency services.
        </p>
      </main>
    </div>
  )
}
