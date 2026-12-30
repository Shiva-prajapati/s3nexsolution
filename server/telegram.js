import { createCipheriv, createDecipheriv, hkdfSync, randomBytes } from 'node:crypto'
import { request } from 'node:https'

const publicHandle = /^[A-Za-z][A-Za-z0-9_]{4,31}$/
const botToken = /^\d{5,20}:[a-zA-Z0-9_-]{30,100}$/
const admin = 'https://s3nexsolution.vercel.app/admin'
const tenMinutes = 600_000

// Use a dedicated key derived on the server. Never include tokens in returned settings or logs.
function encryptionKey(env) {
  const signing = env.S3NEX_AUTH?.trim().split('.')[1]
  if (!signing || !/^[a-f0-9]{64}$/.test(signing)) throw new Error('Missing secret')
  return hkdfSync('sha256', Buffer.from(signing, 'hex'), 's3nex', 'telegram/v1', 32)
}
function seal(env, value) {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(env), iv)
  const bytes = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()])
  return Buffer.concat([iv, cipher.getAuthTag(), bytes]).toString('base64')
}
function read(env, encrypted) {
  const bytes = Buffer.from(encrypted, 'base64')
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(env), bytes.subarray(0, 12))
  decipher.setAuthTag(bytes.subarray(12, 28))
  return JSON.parse(
    Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString('utf8'),
  )
}

// The Telegram Bot API requires a token in the path. Restrict requests to its HTTPS host,
// never follow a redirect and do not include the path or response body in errors.
function call(token, method, payload = {}) {
  if (!botToken.test(token)) throw new Error('Invalid token')
  return new Promise((resolve, reject) => {
    const fail = () => reject(new Error('Telegram unavailable'))
    const req = request(
      {
        hostname: 'api.telegram.org',
        method: 'POST',
        path: '/bot' + token + '/' + method,
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5500),
      },
      (res) => {
        let body = ''
        res.setEncoding('utf8')
        res.on('data', (chunk) => {
          body += chunk
          if (body.length > 1500000) res.destroy(new Error('Response too large'))
        })
        res.on('error', fail)
        res.on('end', () => {
          try {
            const result = JSON.parse(body)
            if (!result.ok) return fail()
            resolve(result.result)
          } catch {
            fail()
          }
        })
      },
    )
    req.on('error', fail)
    req.end(JSON.stringify(payload))
  })
}

function view(config) {
  const pending = config.pending
  return {
    username: config.username || '',
    connected: config.connected?.name || '',
    suggested: config.connected?.suggested || '',
    pending: pending && pending.expires > Date.now() ? { name: pending.name, code: pending.code } : null,
  }
}
export function telegramService(store, env = process.env, send = call) {
  const load = async () => (await store.load()).rows[0] || {}
  async function persist(patch, condition = () => true) {
    let result
    const changed = await store.change(([current = {}]) => {
      if (!condition(current)) return null
      result = { ...current, ...patch }
      return [result]
    })
    return changed ? view(result) : { error: 'changed' }
  }
  async function alert(encrypted, test = false) {
    const { token, chatId } = read(env, encrypted)
    await send(token, 'sendMessage', {
      chat_id: chatId,
      text: test
        ? 'S3NEX Technologies\nPrivate enquiry alerts are connected.'
        : 'S3NEX Technologies\nA new enquiry is waiting in your admin inbox.',
      protect_content: true,
      reply_markup: { inline_keyboard: [[{ text: 'Open S3NEX Admin', url: admin }]] },
    })
  }
  return {
    async publicName() {
      const { username } = await load()
      return typeof username === 'string' && publicHandle.test(username) && !/\d{10}/.test(username)
        ? username
        : ''
    },
    async notify() {
      const { connected } = await load()
      if (connected) await alert(connected.encrypted)
    },
    async manage(data) {
      switch (data.task) {
        case 'status':
          return view(await load())
        case 'publish': {
          if (typeof data.username !== 'string') return { error: 'username' }
          const username = data.username.trim().replace(/^@/, '')
          if (!publicHandle.test(username) || /\d{10}/.test(username)) return { error: 'username' }
          return persist({ username })
        }
        case 'hide':
          return persist({ username: '' })
        case 'begin': {
          const token = typeof data.token === 'string' ? data.token.trim() : ''
          if (!botToken.test(token)) return { error: 'token' }
          let bot
          try {
            bot = await send(token, 'getMe')
          } catch {
            return { error: 'token' }
          }
          if (!bot?.is_bot || !publicHandle.test(bot.username)) return { error: 'token' }
          const code = randomBytes(20).toString('hex')
          return persist({
            pending: {
              name: bot.username,
              code,
              expires: Date.now() + tenMinutes,
              encrypted: seal(env, { token }),
            },
          })
        }
        case 'cancel':
          return persist({ pending: null })
        case 'finish': {
          const { pending } = await load()
          if (!pending || pending.code !== data.code || pending.expires <= Date.now())
            return { error: 'expired' }
          const { token } = read(env, pending.encrypted)
          let updates
          try {
            updates = await send(token, 'getUpdates', { timeout: 0, limit: 100 })
          } catch {
            return { error: 'updates' }
          }
          const match = updates
            .map((x) => x.message)
            .find(
              (m) =>
                m?.chat?.type === 'private' &&
                m.from?.is_bot === false &&
                m.from.id === m.chat.id &&
                Number.isSafeInteger(m.chat.id) &&
                m.text === '/start ' + pending.code,
            )
          if (!match) return { error: 'start' }
          const encrypted = seal(env, { token, chatId: match.chat.id })
          const suggested = match.from.username || ''
          const connected = { name: pending.name, encrypted, suggested }
          const state = await persist(
            { connected, pending: null },
            (c) => c.pending?.code === pending.code && c.pending.expires > Date.now(),
          )
          if (state.error) return state
          try {
            await alert(encrypted, true)
          } catch {
            return { ...state, warning: 'test' }
          }
          return state
        }
        case 'test': {
          const config = await load()
          if (!config.connected) return { error: 'changed' }
          try {
            await alert(config.connected.encrypted, true)
          } catch {
            return { error: 'test' }
          }
          return view(config)
        }
        case 'disconnect':
          return persist({ connected: null, pending: null })
        default:
          return { error: 'invalid' }
      }
    },
  }
}
