// Only public username links are accepted. Never put a phone number into a t.me URL.
function handle(value) {
  if (typeof value !== 'string') return ''
  const match = /^(?:@|https:\/\/t\.me\/)?([a-z][a-z0-9_]{4,31})\/?$/i.exec(value.trim())
  return match && !/\d{10}/.test(match[1]) ? match[1] : ''
}

export function telegramService(store) {
  async function publicName() {
    return handle((await store.load()).rows[0]?.username)
  }
  return {
    publicName,
    async manage(data) {
      if (data.task === 'status') return { username: await publicName() }
      if (data.task !== 'publish' && data.task !== 'hide') return { error: 'invalid' }
      const username = data.task === 'hide' ? '' : handle(data.username)
      if (data.task === 'publish' && !username) return { error: 'username' }
      await store.change(() => [{ username }])
      return { username }
    },
  }
}
