import { useCallback, useEffect, useRef, useState } from 'react'

type Props = {
  /** Full data URL (`data:audio/...;base64,...`) for API + playback */
  onVoiceChange: (dataUrl: string | null) => void
  disabled?: boolean
}

function pickMimeType(): string {
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
  ]
  for (const t of candidates) {
    if (MediaRecorder.isTypeSupported(t)) return t
  }
  return ''
}

export function SosVoiceRecorder({ onVoiceChange, disabled }: Props) {
  const [supported, setSupported] = useState(
    () =>
      typeof MediaRecorder !== 'undefined' &&
      !!navigator.mediaDevices?.getUserMedia,
  )
  const [phase, setPhase] = useState<'idle' | 'recording' | 'recorded'>('idle')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [seconds, setSeconds] = useState(0)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const blobUrlRef = useRef<string | null>(null)

  const revokeBlobUrl = useCallback(() => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current)
      blobUrlRef.current = null
    }
  }, [])

  const stopTracks = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  const clearTick = useCallback(() => {
    if (tickRef.current) {
      clearInterval(tickRef.current)
      tickRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      clearTick()
      stopTracks()
      revokeBlobUrl()
    }
  }, [clearTick, stopTracks, revokeBlobUrl])

  const resetRecording = useCallback(() => {
    clearTick()
    stopTracks()
    mediaRecorderRef.current = null
    chunksRef.current = []
    revokeBlobUrl()
    setPreviewUrl(null)
    setPhase('idle')
    setSeconds(0)
    onVoiceChange(null)
  }, [clearTick, stopTracks, revokeBlobUrl, onVoiceChange])

  const startRecording = useCallback(async () => {
    if (disabled || !supported) return
    resetRecording()
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mime = pickMimeType()
      const rec = mime
        ? new MediaRecorder(stream, { mimeType: mime })
        : new MediaRecorder(stream)
      mediaRecorderRef.current = rec
      chunksRef.current = []

      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      rec.onstop = () => {
        clearTick()
        stopTracks()
        const blob = new Blob(chunksRef.current, {
          type: rec.mimeType || 'audio/webm',
        })
        const url = URL.createObjectURL(blob)
        revokeBlobUrl()
        blobUrlRef.current = url
        setPreviewUrl(url)
        setPhase('recorded')

        const reader = new FileReader()
        reader.onloadend = () => {
          const result = reader.result
          if (typeof result === 'string') onVoiceChange(result)
        }
        reader.readAsDataURL(blob)
      }

      rec.start(200)
      setPhase('recording')
      setSeconds(0)
      tickRef.current = setInterval(() => {
        setSeconds((s) => s + 1)
      }, 1000)
    } catch {
      setSupported(false)
    }
  }, [
    disabled,
    supported,
    resetRecording,
    clearTick,
    stopTracks,
    revokeBlobUrl,
    onVoiceChange,
  ])

  const stopRecording = useCallback(() => {
    const rec = mediaRecorderRef.current
    if (rec && rec.state !== 'inactive') {
      rec.stop()
    }
    clearTick()
  }, [clearTick])

  if (!supported) {
    return (
      <p className="text-xs text-zinc-500">
        Voice recording isn&apos;t available in this browser. You can still send
        your alert without audio.
      </p>
    )
  }

  return (
    <div className="rounded-xl border border-white/10 bg-zinc-900/40 p-4">
      <p className="text-sm font-medium text-zinc-200">Record voice message</p>
      <p className="mt-1 text-xs text-zinc-500">Optional. Tap record, then stop.</p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {phase !== 'recording' ? (
          <button
            type="button"
            disabled={disabled}
            onClick={() => void startRecording()}
            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-600 disabled:opacity-50"
          >
            Record voice message
          </button>
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={stopRecording}
            className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600 disabled:opacity-50"
          >
            Stop ({seconds}s)
          </button>
        )}

        {phase === 'recorded' && previewUrl ? (
          <>
            <audio src={previewUrl} controls className="h-9 max-w-full flex-1" />
            <button
              type="button"
              disabled={disabled}
              onClick={resetRecording}
              className="rounded-lg border border-white/15 bg-zinc-800 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 disabled:opacity-50"
            >
              Remove
            </button>
          </>
        ) : null}
      </div>

      {phase === 'recording' ? (
        <p className="mt-2 text-xs text-red-300/90">Recording… speak clearly.</p>
      ) : null}
    </div>
  )
}
