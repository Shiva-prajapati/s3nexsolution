import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes, createHash, randomUUID } from 'node:crypto'
import { createHandler } from '../server/handler.js'
import { repository } from '../server/records.js'
import { telegramService } from '../server/telegram.js'
import { BlobPreconditionFailedError } from '@vercel/blob'
const owner = 'https://s3nexsolution.vercel.app'
const pages = 'https://shiva-prajapati.github.io'
const submit = '/api/inbox?action=submit'
const form = {
  id: randomUUID(),
  name: 'Sample',
  business: 'Sample co',
  email: 'test@example.com',
  phone: '+91 0000000000',
  industry: 'Other',
  service: 'Website Development',
  message: 'Project brief',
  request: 'Project enquiry',
  budget: '',
  _gotcha: '',
}

function scenario(telegram) {
  const key = randomBytes(24).toString('base64url')
  const hash = createHash('sha256').update(key).digest('hex')
  const credentials = { S3NEX_AUTH: hash + '.' + randomBytes(32).toString('hex') }
  let value,
    etag = 0
  const store = repository(
    async (_path, opts) => {
      assert.equal(opts.access, 'private')
      assert.equal(opts.useCache, false)
      return value
        ? { statusCode: 200, stream: new Response(value).body, blob: { etag: String(etag) } }
        : null
    },
    async (_path, text, opts) => {
      assert.equal(opts.access, 'private')
      if (value && opts.ifMatch !== String(etag)) throw new BlobPreconditionFailedError()
      etag++
      value = text
    },
  )
  const handler = createHandler(store, credentials, telegram)
  async function run({ body, cookie, url = '/api/inbox', origin = owner } = {}) {
    const headers = {}
    const res = {
      setHeader(name, value) {
        headers[name] = value
      },
      end(text) {
        this.json = JSON.parse(text)
      },
    }
    await handler(
      {
        method: body ? 'POST' : 'GET',
        body,
        url,
        headers: { cookie, origin, 'content-type': 'application/json' },
      },
      res,
    )
    assert.match(headers['Cache-Control'], /no-store/)
    return { code: res.statusCode, data: res.json, cookie: headers['Set-Cookie'], headers }
  }
  return { run, key, credentials, store }
}

test('Telegram settings require owner login, phone links stay hidden and alerts go only to a paired private chat', async () => {
  const { store, credentials } = scenario()
  const token = '123456789:' + randomBytes(28).toString('base64url')
  const sent = []
  let incoming = []
  const service = telegramService(store, credentials, async (input, method, body) => {
    assert.equal(input === token, true)
    if (method === 'getMe') return { is_bot: true, username: 'SampleTestBot' }
    if (method === 'getUpdates') return incoming
    assert.equal(method, 'sendMessage')
    sent.push(body)
  })
  const { run, key } = scenario(service)
  const url = '/api/inbox?action=telegram-link'
  assert.deepEqual((await run({ url })).data, { username: '' })
  assert.equal((await run({ body: { action: 'telegram', task: 'status' } })).code, 401)
  const { cookie } = await run({ body: { action: 'login', key } })
  const command = async (task, args = {}) =>
    (await run({ cookie, body: { action: 'telegram', task, ...args } })).data
  for (const username of ['+910000000000', 'id0000000000', 't.me/+910000000000', '@name?start=abc']) {
    assert.equal((await command('publish', { username })).error, 'username')
  }
  const pending = (await command('begin', { token })).pending
  assert.equal(pending.name, 'SampleTestBot')
  assert.ok(!JSON.stringify(await store.load()).includes(token))
  const message = {
    text: '/start ' + pending.code,
    chat: { type: 'private', id: 11 },
    from: { is_bot: false, id: 11, username: 'SampleOwner' },
  }
  incoming = [
    { message: { ...message, chat: { type: 'group', id: 11 } } },
    { message: { ...message, text: '/start' } },
  ]
  assert.equal((await command('finish', { code: pending.code })).error, 'start')
  assert.equal(sent.length, 0)
  incoming.push({ message })
  const state = await command('finish', { code: pending.code })
  assert.equal(state.connected, 'SampleTestBot')
  assert.equal(state.suggested, 'SampleOwner')
  assert.equal(state.pending, null)
  assert.equal((await command('finish', { code: pending.code })).error, 'expired')
  assert.equal(sent.length, 1)
  assert.deepEqual((await run({ url, cookie })).data, { username: '' })
  await command('publish', { username: '@SampleOwner' })
  assert.deepEqual((await run({ url, origin: pages })).data, { username: 'SampleOwner' })
  assert.equal((await run({ url: submit, body: form })).code, 201)
  assert.equal((await run({ url: submit, body: form })).code, 201)
  assert.equal(sent.length, 2)
  assert.equal(sent[1].chat_id, 11)
  for (const text of [form.name, form.email, form.phone, form.message, token])
    assert.ok(!JSON.stringify(sent).includes(text))
  await command('hide')
  assert.deepEqual((await run({ url })).data, { username: '' })
  assert.equal((await command('disconnect')).connected, '')
  await service.notify()
  assert.equal(sent.length, 2)
})

test('an unavailable bot never rolls back the accepted enquiry', async () => {
  const { run, key } = scenario({
    notify: async () => {
      throw new Error('offline')
    },
  })
  const { cookie } = await run({ body: { action: 'login', key } })
  assert.equal((await run({ url: submit, body: form })).code, 201)
  assert.equal((await run({ cookie })).data.rows.length, 1)
})

test('private reads and updates require a valid unexpired session', async (t) => {
  const { run, key, credentials } = scenario()
  assert.equal((await run()).code, 401)
  assert.equal((await run({ body: { action: 'update' } })).code, 401)
  assert.equal((await run({ body: { action: 'login', key: 'wrong' } })).code, 401)
  assert.equal((await run({ body: { action: 'login', key }, origin: pages })).code, 403)
  const { cookie } = await run({ body: { action: 'login', key } })
  assert.match(cookie, /Secure; HttpOnly; SameSite=Strict/)
  assert.equal((await run({ cookie })).code, 200)
  assert.match((await run({ body: { action: 'logout' } })).cookie, /Max-Age=0/)
  const now = Date.now()
  t.mock.method(Date, 'now', () => now + 9 * 3600000)
  assert.equal((await run({ cookie })).code, 401)
  credentials.S3NEX_AUTH = ''
  assert.equal((await run({ cookie })).code, 503)
})
test('one private record per ID, protected notes, stale edits rejected', async () => {
  const { run, key } = scenario()
  const { cookie } = await run({ body: { action: 'login', key } })
  assert.equal((await run({ body: { ...form, _gotcha: 'spam' }, url: submit })).code, 400)
  assert.equal((await run({ body: form, url: submit, origin: 'https://example.org' })).code, 403)
  for (const origin of [pages, owner]) {
    const res = await run({
      body: { ...form, notes: 'public', status: 'Completed' },
      url: submit,
      origin,
    })
    assert.equal(res.code, 201)
    assert.deepEqual(res.data, { ok: true })
  }
  const list = await run({ cookie })
  assert.equal(list.data.rows.length, 1)
  assert.equal(list.data.rows[0].notes, '')
  assert.equal(list.data.rows[0].status, 'New')
  const body = { id: form.id, action: 'update', status: 'Contacted', notes: 'Follow up', revision: 1 }
  assert.equal((await run({ body, cookie })).code, 200)
  assert.equal((await run({ body, cookie })).code, 409)
  assert.equal((await run({ cookie })).data.rows[0].notes, body.notes)
  const parallel = await Promise.all(
    [1, 2].map(() => run({ body: { ...form, id: randomUUID() }, url: submit })),
  )
  assert.ok(parallel.every((r) => r.code === 201))
  assert.equal((await run({ cookie })).data.rows.length, 3)
})
