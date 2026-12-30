import { get, put, BlobPreconditionFailedError } from '@vercel/blob'
import { setTimeout as delay } from 'node:timers/promises'

// One small business inbox. ETag checks prevent concurrent changes from being lost.
export function repository(read = get, write = put, path = 's3nex/inbox-v1.json') {
  async function load() {
    const result = await read(path, { access: 'private', useCache: false })
    if (!result) return { rows: [], etag: null }
    if (result.statusCode !== 200 || !result.blob.etag) throw new Error('Invalid inbox response')
    const rows = await new Response(result.stream).json()
    if (!Array.isArray(rows)) throw new Error('Invalid inbox data')
    return { rows, etag: result.blob.etag }
  }
  async function change(update) {
    for (let i = 0; i < 5; i++) {
      const { rows, etag } = await load()
      const next = update(rows)
      if (!next) return false
      try {
        await write(path, JSON.stringify(next), {
          access: 'private',
          contentType: 'application/json',
          addRandomSuffix: false,
          ...(etag ? { allowOverwrite: true, ifMatch: etag } : { allowOverwrite: false }),
        })
        return true
      } catch (err) {
        // The first concurrent create can return a plain "already exists" error.
        if (etag && !(err instanceof BlobPreconditionFailedError)) throw err
        if (i === 4) throw err
        await delay(50 * (i + 1))
      }
    }
  }
  return { load, change }
}
