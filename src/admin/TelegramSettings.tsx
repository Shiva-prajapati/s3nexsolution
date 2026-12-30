import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, ExternalLink, LoaderCircle, Send, X } from 'lucide-react'
import { api, ApiError, errorText } from './data'

type Settings = {
  username: string
  suggested: string
  connected: string
  pending: { name: string; code: string } | null
}
const external = { target: '_blank', rel: 'noopener noreferrer' }
const messages: Record<string, string> = {
  username:
    'Use your Telegram username with letters, numbers or underscores. Phone numbers and URLs are not accepted.',
  token: 'Could not verify this bot. Copy the full token from BotFather and try again.',
  start: 'Open the link below, tap Start in the private bot chat, then verify again.',
  expired: 'The pairing link expired. Cancel and connect again.',
  updates: 'Telegram could not check this chat. Use a new bot dedicated to S3NEX alerts.',
  changed: 'Settings changed in another tab. Close and reopen Telegram settings.',
  test: 'Could not send a test. Check that the bot is unblocked and try again.',
}
const success: Record<string, string> = {
  publish: 'Chat link saved. Allow a minute, then reload the website.',
  hide: 'Chat link removed. Allow a minute for the website to update.',
  finish: 'Private chat connected. Test alert sent.',
  test: 'Test alert sent.',
  disconnect: 'Private alerts disconnected.',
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
      if (data.warning) setError(messages[data.warning])
      else setNote(success[task] || '')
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
  const candidate = name.trim().replace(/^@/, '')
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
        <>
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
              Clients can message your public username. In Telegram, set Privacy and Security → Phone
              Number → Nobody before publishing.
            </p>
            <label htmlFor="tg-username">Your Telegram username</label>
            <input
              id="tg-username"
              placeholder="@your_username"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={33}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            {state.suggested && name !== state.suggested && (
              <button type="button" className="tg-text" onClick={() => setName(state.suggested)}>
                Use @{state.suggested}
              </button>
            )}
            {canPublish ? (
              <a className="tg-text" {...external} href={'https://t.me/' + candidate}>
                Check @{candidate} before publishing <ExternalLink />
              </a>
            ) : (
              name && <p className="error">Enter a username only. Do not enter your number.</p>
            )}
            <div className="actions">
              <button
                className="primary"
                disabled={!!busy || !canPublish || state.username === candidate}
              >
                {state.username ? 'Update link' : 'Publish chat button'}
              </button>
              {state.username && (
                <button
                  className="outline"
                  disabled={!!busy}
                  type="button"
                  onClick={() => change('hide')}
                >
                  Hide link
                </button>
              )}
            </div>
          </form>
          <section>
            <div className="across">
              <h3>Private enquiry alerts</h3>
              <span className={'status ' + (state.connected ? 'phase3' : 'phase2')}>
                {state.connected ? 'On' : 'Off'}
              </span>
            </div>
            <p>Get a private Telegram alert with an admin link. Client details stay in the inbox.</p>
            {state.connected ? (
              <>
                <p className="tg-account">@{state.connected}</p>
                <div className="actions">
                  <button className="primary" disabled={!!busy} onClick={() => change('test')}>
                    Send test
                  </button>
                  <button className="outline" disabled={!!busy} onClick={() => change('disconnect')}>
                    Disconnect
                  </button>
                </div>
              </>
            ) : state.pending ? (
              <div className="tg-pair">
                <p>
                  On your own Telegram account, open the bot and tap <b>Start</b>. Come back here within
                  10 minutes. Keep this link private.
                </p>
                <a
                  className="tg-text"
                  {...external}
                  href={'https://t.me/' + state.pending.name + '?start=' + state.pending.code}
                >
                  Open @{state.pending.name}
                  <ArrowUpRight />
                </a>
                <div className="actions">
                  <button
                    className="primary"
                    disabled={!!busy}
                    onClick={() => change('finish', { code: state.pending!.code })}
                  >
                    Verify &amp; send test
                  </button>
                  <button className="outline" disabled={!!busy} onClick={() => change('cancel')}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <ol>
                  <li>
                    Open{' '}
                    <a {...external} href="https://t.me/BotFather">
                      @BotFather <ArrowUpRight />
                    </a>{' '}
                    and send <b>/newbot</b>.
                  </li>
                  <li>
                    Name it <b>S3NEX Technologies</b>. Choose an available username ending in <b>bot</b>.
                  </li>
                  <li>Paste the new bot token below. It will be encrypted in private storage.</li>
                </ol>
                <form
                  autoComplete="off"
                  onSubmit={(e) => {
                    e.preventDefault()
                    const field = e.currentTarget.elements.namedItem('token') as HTMLInputElement
                    if (!field.value.trim()) return
                    void change('begin', { token: field.value.trim() })
                    field.value = ''
                  }}
                >
                  <label htmlFor="tg-token">BotFather token</label>
                  <input
                    type="password"
                    id="tg-token"
                    name="token"
                    autoComplete="new-password"
                    placeholder="Paste private token"
                    required
                    maxLength={128}
                  />
                  <button className="primary" disabled={!!busy}>
                    Connect bot <ArrowUpRight />
                  </button>
                </form>
              </>
            )}
          </section>
        </>
      )}
    </dialog>
  )
}
