import { createHmac, createHash, timingSafeEqual, randomBytes } from 'node:crypto'
const SITE = 'https://s3nexsolution.vercel.app'
const PAGES = 'https://shiva-prajapati.github.io'
const cookieName = '__Host-s3nex'
const ttl = 8 * 60 * 60
const phases = ['New', 'Contacted', 'In progress', 'Completed']
const sizes = {
  name: 80,
  business: 120,
  phone: 25,
  email: 150,
  industry: 100,
  service: 100,
  budget: 70,
  message: 1800,
  request: 250,
}
const validId = (value) =>
  typeof value === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(value)
function parseClient(data) {
  if (!validId(data.id) || data._gotcha !== '') return
  const row = { id: data.id }
  for (const [field, limit] of Object.entries(sizes)) {
    const text = data[field]
    if (
      typeof text !== 'string' ||
      text.length > limit ||
      (!text.trim() && field !== 'budget') ||
      text.includes('\0')
    )
      return
    row[field] = text.trim()
  }
  if (
    !/^[^\s@]+@[^\s@]+$/.test(row.email) ||
    /[\r\n]/.test(row.email) ||
    !/^[+0-9 ()-]+$/.test(row.phone) ||
    !/^\d{7,15}$/.test(row.phone.replace(/\D/g, ''))
  )
    return
  return { ...row, status: 'New', notes: '', created: Date.now(), revision: 1 }
}

function equalHex(a, b) {
  return (
    /^[0-9a-f]{64}$/.test(a) &&
    /^[0-9a-f]{64}$/.test(b) &&
    timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'))
  )
}
function sign(value, secret) {
  return createHmac('sha256', secret).update(value).digest('hex')
}
function hasSession(cookies, secret) {
  const value = cookies
    ?.split(';')
    .map((v) => v.trim())
    .find((v) => v.startsWith(cookieName + '='))
    ?.slice(cookieName.length + 1)
  if (!value || !/^\d{13}\.[0-9a-f]{32}\.[0-9a-f]{64}$/.test(value)) return false
  const [expires, nonce, sig] = value.split('.')
  return Number(expires) > Date.now() && equalHex(sig, sign(expires + '.' + nonce, secret))
}

export function createHandler(store, env = process.env, telegram) {
  // Per-instance throttle. Use a random 192-bit key, never a human-chosen password.
  const counters = new Map()
  function limited(req, operation) {
    const address = req.headers['x-real-ip'] || req.socket?.remoteAddress || 'unknown'
    const key = operation + ':' + address
    const now = Date.now()
    let count = counters.get(key)
    if (!count || count.end <= now) {
      if (counters.size >= 4096) counters.delete(counters.keys().next().value)
      count = { hits: 0, end: now + 60000 }
      counters.set(key, count)
    }
    return ++count.hits > 10
  }

  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    const reply = (code, obj = { ok: code < 300 }) => {
      res.statusCode = code
      res.end(JSON.stringify(obj))
    }
    const origin = req.headers.origin
    const action = new URL(req.url, 'https://localhost').searchParams.get('action')
    const capture = action === 'submit'
    const method = req.method
    if (capture && origin === PAGES) {
      res.setHeader('Access-Control-Allow-Origin', PAGES)
      res.setHeader('Access-Control-Allow-Methods', 'POST')
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
      res.setHeader('Vary', 'Origin')
      if (method === 'OPTIONS') return reply(204)
    }
    if (method !== 'GET' && method !== 'POST') return reply(405)
    if (method === 'POST') {
      if (origin !== SITE && !(capture && origin === PAGES)) return reply(403)
      if (req.headers['content-type']?.split(';')[0] !== 'application/json') return reply(415)
      if (Number(req.headers['content-length']) > 16384) return reply(413)
    }
    try {
      if (method === 'GET' && action === 'telegram-link') {
        // This is the only public read. Respond with an opted-in username only.
        const username = await telegram.publicName()
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Vercel-CDN-Cache-Control', 'public, max-age=60')
        return reply(200, { username })
      }
      const data = method === 'POST' ? req.body : null
      if (method === 'POST' && (!data || typeof data !== 'object' || Array.isArray(data)))
        return reply(400)
      if (capture) {
        if (method !== 'POST') return reply(405)
        if (limited(req, 'submit')) return reply(429)
        const row = parseClient(data)
        if (!row) return reply(400)
        const inserted = await store.change((rows) =>
          rows.some((r) => r.id === row.id) ? null : [row, ...rows],
        )
        if (inserted && telegram) {
          // Notification failure must not cause a duplicate enquiry or expose bot information.
          try {
            await telegram.notify()
          } catch {
            console.warn('S3NEX Telegram notification unavailable')
          }
        }
        return reply(201)
      }

      const [hash, secret] = (env.S3NEX_AUTH || '').trim().split('.')
      const session = (value, seconds) =>
        res.setHeader(
          'Set-Cookie',
          cookieName + '=' + value + '; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + seconds,
        )
      if (data?.action === 'logout') {
        session('', 0)
        return reply(200)
      }
      if (!hash || !secret || !/^[a-f0-9]{64}$/.test(hash) || !/^[a-f0-9]{64}$/.test(secret))
        return reply(503)
      if (data?.action === 'login') {
        if (limited(req, 'login')) return reply(429)
        if (
          typeof data.key !== 'string' ||
          data.key.length !== 32 ||
          !equalHex(hash, createHash('sha256').update(data.key).digest('hex'))
        )
          return reply(401)
        const token = String(Date.now() + ttl * 1000) + '.' + randomBytes(16).toString('hex')
        session(token + '.' + sign(token, secret), ttl)
        return reply(200)
      }
      if (!hasSession(req.headers.cookie, secret)) {
        // Checking for an existing session is a normal part of opening the sign-in screen.
        if (method === 'GET' && req.url.endsWith('?session')) return reply(200, { signedIn: false })
        return reply(401)
      }
      if (method === 'GET') {
        const { rows } = await store.load()
        return reply(200, { signedIn: true, rows })
      }
      if (data.action === 'telegram') {
        // Limit calls to the Telegram API without delaying Hide or Disconnect.
        if (['begin', 'finish', 'test'].includes(data.task) && limited(req, 'telegram'))
          return reply(429)
        return reply(200, await telegram.manage(data))
      }
      if (
        data.action !== 'update' ||
        !validId(data.id) ||
        !phases.includes(data.status) ||
        typeof data.notes !== 'string' ||
        data.notes.length > 2000 ||
        !Number.isInteger(data.revision)
      )
        return reply(400)
      let saved
      await store.change((rows) => {
        saved = undefined
        const row = rows.find((r) => r.id === data.id)
        if (!row || row.revision !== data.revision) return null
        saved = { ...row, status: data.status, notes: data.notes.trim(), revision: row.revision + 1 }
        return rows.map((r) => (r.id === row.id ? saved : r))
      })
      return saved ? reply(200, { row: saved }) : reply(409)
    } catch {
      // Never put client information, session cookies or keys in logs.
      return reply(503)
    }
  }
}
