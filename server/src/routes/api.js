import { Router } from 'express'

const ADMIN_TOKEN = 'safecircle-admin-token'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123'

/** Max stored voice payload (~10MB string) */
const MAX_VOICE_MESSAGE_LENGTH = 14_000_000

/**
 * @typedef {Object} SosAlert
 * @property {string} id
 * @property {number} latitude
 * @property {number} longitude
 * @property {'no-communication'|'communicating'} status
 * @property {string|null} message
 * @property {string|null} voiceMessage
 * @property {string} timestamp
 * @property {string} receivedAt
 * @property {boolean} resolved
 * @property {string|null} resolvedAt
 */

/** @type {SosAlert[]} */
const sosAlerts = []

const router = Router()

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization
  if (!auth || typeof auth !== 'string' || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  const token = auth.slice(7).trim()
  if (token !== ADMIN_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  next()
}

router.post('/admin/login', (req, res) => {
  const password =
    typeof req.body?.password === 'string' ? req.body.password : ''
  if (password === ADMIN_PASSWORD) {
    return res.json({ success: true, token: ADMIN_TOKEN })
  }
  return res.status(401).json({ error: 'Unauthorized' })
})

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'safecircle-api',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  })
})

router.get('/brief', (_req, res) => {
  res.json({
    riskLevel: 'low',
    headline: 'Live safety brief',
    nextStep:
      'Share your location with a trusted contact and check-in in 15 minutes.',
    contextSignals: 12,
    confidence: 'high',
  })
})

router.post('/sos', (req, res) => {
  const lat = Number(req.body?.latitude)
  const lng = Number(req.body?.longitude)
  const status = req.body?.status
  const timestamp =
    typeof req.body?.timestamp === 'string' && req.body.timestamp.trim()
      ? req.body.timestamp.trim()
      : new Date().toISOString()

  const rawMessage = req.body?.message
  const message =
    typeof rawMessage === 'string' && rawMessage.trim()
      ? rawMessage.trim()
      : null

  let voiceMessage = null
  const rawVoice = req.body?.voiceMessage
  if (rawVoice !== undefined && rawVoice !== null) {
    if (typeof rawVoice !== 'string') {
      return res.status(400).json({ error: 'voiceMessage must be a string' })
    }
    const trimmed = rawVoice.trim()
    if (trimmed.length > MAX_VOICE_MESSAGE_LENGTH) {
      return res.status(400).json({ error: 'voiceMessage is too large' })
    }
    voiceMessage = trimmed.length > 0 ? trimmed : null
  }

  if (
    Number.isNaN(lat) ||
    Number.isNaN(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    return res.status(400).json({
      error: 'Valid latitude and longitude are required',
    })
  }

  if (status !== 'no-communication' && status !== 'communicating') {
    return res.status(400).json({
      error: 'status must be "no-communication" or "communicating"',
    })
  }

  const receivedAt = new Date().toISOString()
  const alert = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    latitude: lat,
    longitude: lng,
    status,
    message,
    voiceMessage,
    timestamp,
    receivedAt,
    resolved: false,
    resolvedAt: null,
  }

  sosAlerts.unshift(alert)

  console.log(
    `[SOS] id=${alert.id} status=${status} lat=${lat} lng=${lng} msg=${message ?? '(none)'} voice=${voiceMessage ? 'yes' : 'no'} receivedAt=${receivedAt}`,
  )

  return res.status(201).json({
    success: true,
    message: 'SOS received',
  })
})

router.patch('/sos/:id/resolve', requireAdmin, (req, res) => {
  const { id } = req.params
  const alert = sosAlerts.find((a) => a.id === id)
  if (!alert) {
    return res.status(404).json({ error: 'Alert not found' })
  }
  alert.resolved = true
  alert.resolvedAt = new Date().toISOString()
  console.log(`[SOS] resolved id=${id}`)
  return res.json({ success: true })
})

router.get('/sos', requireAdmin, (_req, res) => {
  res.json({ alerts: sosAlerts })
})

export { router as apiRouter }
