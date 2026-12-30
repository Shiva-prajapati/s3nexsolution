import { useEffect, useRef, useState } from 'react'
import { Check, ExternalLink, LoaderCircle, Send, X } from 'lucide-react'
import { api, ApiError, errorText } from './data'

type Settings = {
  username: string
}
const external = { target: '_blank', rel: 'noopener noreferrer' }
const messages: Record<string, string> = {
  username: 'Enter your public Telegram username or a t.me profile link without a phone number.',
}
const success: Record<string, string> = {
  publish: 'Chat link saved. Allow a minute, then reload the website.',
  hide: 'Chat link removed. Allow a minute for the website to update.',
}
export function TelegramSettings({ close, expired }: { close: () => void; expired: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [state, setState] = useState<Settings>()
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  const [name, setName] = useState('')
  async function change(task: string, values: Record<string, string> = {}) {
    if (busy) return
    setBusy(task)
    setError('')
    setNote('')
    try {
      const data = await api({ action: 'telegram', task, ...values })
      if (data.error) {
        setError(messages[data.error] || 'Please try again.')
        return
      }
      setState(data)
      if (['status', 'publish', 'hide'].includes(task)) setName(data.username)
      setNote(success[task] || '')
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) expired()
      else setError(errorText(e))
    } finally {
      setBusy('')
    }
  }
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    void change('status')
    return () => dialog.close()
  }, [])
  const candidate = name
    .trim()
    .replace(/^(?:@|https:\/\/t\.me\/)/i, '')
    .replace(/\/$/, '')
  const canPublish = /^[a-z][a-z0-9_]{4,31}$/i.test(candidate) && !/\d{10}/.test(candidate)
  return (
    <dialog
      className="tg-settings"
      ref={ref}
      aria-label="Telegram settings"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
    >
      <div className="across tg-top">
        <h2>
          <Send />
          Telegram
        </h2>
        <button type="button" aria-label="Close" className="icon" onClick={close}>
          <X />
        </button>
      </div>
      <div className="tg-feedback" aria-live="polite">
        {busy && (
          <p role="status">
            <LoaderCircle className="spin" size={15} />{' '}
            {busy === 'status' ? 'Loading settings…' : 'Please wait…'}
          </p>
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {note && (
          <p role="status" className="tg-done">
            <Check size={16} />
            {note}
          </p>
        )}
      </div>
      {!state && !busy && (
        <button className="outline" onClick={() => change('status')}>
          Retry
        </button>
      )}
      {state && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void change('publish', { username: name })
          }}
        >
          <div className="across">
            <h3>Website chat</h3>
            <span className={'status ' + (state.username ? 'phase3' : 'phase2')}>
              {state.username ? 'Visible' : 'Hidden'}
            </span>
          </div>
          <p>
            Add your Telegram icon next to Instagram. Anyone who clicks it can open a direct chat with
            your Telegram account.
          </p>
          <label htmlFor="tg-username">Your Telegram username</label>
          <input
            id="tg-username"
            placeholder="@username or https://t.me/username"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={48}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {canPublish ? (
            <a className="tg-text" {...external} href={'https://t.me/' + candidate}>
              Check @{candidate} before publishing <ExternalLink />
            </a>
          ) : (
            name && (
              <p className="error">
                Enter your @username or https://t.me/username. Leave out phone numbers.
              </p>
            )
          )}
          <div className="actions">
            <button className="primary" disabled={!!busy || !canPublish || state.username === candidate}>
              {state.username ? 'Update link' : 'Publish chat button'}
            </button>
            {state.username && (
              <button className="outline" disabled={!!busy} type="button" onClick={() => change('hide')}>
                Hide link
              </button>
            )}
          </div>
        </form>
      )}
    </dialog>
  )
}
