import axios from 'axios'

const baseURL =
  (import.meta.env.VITE_API_URL?.replace(/\/$/, '') as string | undefined) ?? ''

export const apiClient = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
})

/** Longer timeout for SOS payloads that include voice (base64). */
const sosClient = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 120_000,
})

export const ADMIN_TOKEN_STORAGE_KEY = 'safecircle_admin_token'

export type HealthResponse = {
  ok: boolean
  service: string
  version: string
  timestamp: string
}

export type BriefResponse = {
  riskLevel: 'low' | 'medium' | 'high'
  headline: string
  nextStep: string
  contextSignals: number
  confidence: string
}

export type SosStatus = 'no-communication' | 'communicating'

export type SosAlert = {
  id: string
  latitude: number
  longitude: number
  status: SosStatus
  message: string | null
  voiceMessage: string | null
  timestamp: string
  receivedAt: string
  resolved: boolean
  resolvedAt: string | null
}

export type SosPostResponse = {
  success: boolean
  message: string
}

export type SosListResponse = {
  alerts: SosAlert[]
}

export type AdminLoginResponse = {
  success: boolean
  token: string
}

export async function getHealth() {
  const { data } = await apiClient.get<HealthResponse>('/api/health')
  return data
}

export async function getBrief() {
  const { data } = await apiClient.get<BriefResponse>('/api/brief')
  return data
}

export async function postAdminLogin(password: string) {
  const { data } = await apiClient.post<AdminLoginResponse>('/api/admin/login', {
    password,
  })
  return data
}

export async function postSos(body: {
  latitude: number
  longitude: number
  status: SosStatus
  timestamp: string
  message?: string
  /** Base64 audio (we send a full `data:audio/...;base64,...` URL string for reliable playback). */
  voiceMessage?: string
}) {
  const payload: Record<string, unknown> = {
    latitude: body.latitude,
    longitude: body.longitude,
    status: body.status,
    timestamp: body.timestamp,
  }
  if (body.message !== undefined && body.message !== '') {
    payload.message = body.message
  }
  if (body.voiceMessage !== undefined && body.voiceMessage !== '') {
    payload.voiceMessage = body.voiceMessage
  }
  const { data } = await sosClient.post<SosPostResponse>('/api/sos', payload)
  return data
}

export async function getSosAlerts(token: string) {
  const { data } = await apiClient.get<SosListResponse>('/api/sos', {
    headers: { Authorization: `Bearer ${token}` },
  })
  return data
}

export async function resolveSosAlert(id: string, token: string) {
  const { data } = await apiClient.patch<{ success: boolean }>(
    `/api/sos/${encodeURIComponent(id)}/resolve`,
    {},
    { headers: { Authorization: `Bearer ${token}` } },
  )
  return data
}
