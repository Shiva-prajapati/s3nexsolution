import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { TelegramSettings } from './TelegramSettings'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Download,
  Eye,
  EyeOff,
  Inbox,
  KeyRound,
  LoaderCircle,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Timer,
  X,
} from 'lucide-react'
import {
  api,
  ApiError,
  clock,
  day,
  errorText,
  exportCsv,
  phases,
  type Enquiry,
  type Phase,
} from './data'
import './admin.css'

const analytics = 'https://vercel.com/shiva-prajapatis-projects/s3nexsolution/analytics'
const external = { target: '_blank', rel: 'noopener noreferrer' }
function Logo() {
  return (
    <div className="logo">
      <img src="./mark.svg" alt="" width="47" />
      <img src="./wordmark.svg" alt="S3NEX" width="102" />
      <span>Admin</span>
    </div>
  )
}

function SignIn({ open, notice }: { open: () => Promise<void>; notice: string }) {
  const [busy, setBusy] = useState(false)
  const [visible, setVisible] = useState(false)
  const [error, setError] = useState('')
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    const input = e.currentTarget.elements.namedItem('key') as HTMLInputElement
    setBusy(true)
    setError('')
    try {
      await api({ action: 'login', key: input.value.trim() })
      input.value = ''
      await open()
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? 'That access key didn’t work. Please try again.'
          : errorText(err),
      )
      input.select()
    } finally {
      setBusy(false)
    }
  }
  return (
    <main className="sign-in">
      <section className="cover">
        <Logo />
        <img className="emblem" src="./symbol.webp" alt="" />
        <div className="cover-note">
          <span className="line" />
          S3NEX Technologies
        </div>
      </section>
      <div className="entry">
        <form onSubmit={submit}>
          <div className="badge">
            <ShieldCheck size={25} />
          </div>
          <h1>Admin sign in</h1>
          <p>Enter your private access key to manage client enquiries.</p>
          <label htmlFor="key">Access key</label>
          <div className="field">
            <KeyRound size={18} />
            <input
              id="key"
              name="key"
              type={visible ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your access key"
              required
              maxLength={100}
              spellCheck={false}
              autoCapitalize="none"
            />
            <button
              className="icon"
              type="button"
              aria-label={visible ? 'Hide access key' : 'Show access key'}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <EyeOff /> : <Eye />}
            </button>
          </div>
          {(error || notice) && (
            <p className="error" role="alert">
              {error || notice}
            </p>
          )}
          <button className="primary enter" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
            {busy ? <LoaderCircle className="spin" /> : <ArrowRight />}
          </button>
          <a className="back" href="/">
            <ArrowLeft />
            Back to website
          </a>
        </form>
      </div>
    </main>
  )
}
function Details({
  row,
  close,
  update,
  expired,
}: {
  row: Enquiry
  close: () => void
  update: (r: Enquiry) => void
  expired: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState(row.status)
  const [notes, setNotes] = useState(row.notes)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  async function save(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      const result = await api({ action: 'update', id: row.id, revision: row.revision, status, notes })
      update(result.row)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) expired()
      else setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }
  return (
    <dialog
      ref={ref}
      aria-label="Enquiry details"
      onCancel={(e) => {
        e.preventDefault()
        if (!busy) close()
      }}
    >
      <form onSubmit={save}>
        <div className="across">
          <span className="caption">Client enquiry</span>
          <button type="button" className="icon" aria-label="Close" disabled={busy} onClick={close}>
            <X />
          </button>
        </div>
        <h2>{row.name}</h2>
        <p>
          {row.business} · {clock.format(row.created)} IST
        </p>
        <div className="contact-links">
          <a href={'tel:' + row.phone.replace(/[^+0-9]/g, '')}>
            <Phone />
            {row.phone}
          </a>
          <a href={'mailto:' + encodeURIComponent(row.email).replace('%40', '@')}>
            <Mail />
            {row.email}
          </a>
        </div>
        <dl>
          <dt>Service</dt>
          <dd>{row.service}</dd>
          <dt>Industry</dt>
          <dd>{row.industry}</dd>
          <dt>Budget</dt>
          <dd>{row.budget || 'Not specified'}</dd>
          <dt>Request</dt>
          <dd>{row.request}</dd>
        </dl>
        <h3>Requirements</h3>
        <p className="message">{row.message}</p>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value as Phase)}>
            {phases.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Private notes
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={2000}
            placeholder="Next steps or follow-up details"
          />
        </label>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="primary" disabled={busy || (status === row.status && notes === row.notes)}>
          <Check />
          {busy ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </dialog>
  )
}

function Overview({ rows }: { rows: Enquiry[] }) {
  const today = day.format(Date.now())
  const items = [
    { label: 'Total enquiries', count: rows.length, icon: Inbox },
    {
      label: 'Received today',
      count: rows.filter((r) => day.format(r.created) === today).length,
      icon: MessageCircle,
    },
    { label: 'In progress', count: rows.filter((r) => r.status === 'In progress').length, icon: Timer },
    {
      label: 'Completed',
      count: rows.filter((r) => r.status === 'Completed').length,
      icon: CircleCheck,
    },
  ]
  return (
    <section className="metrics" aria-label="Overview">
      {items.map((item) => (
        <div key={item.label}>
          <div className="across">
            {item.label}
            <item.icon />
          </div>
          <strong>{item.count}</strong>
        </div>
      ))}
    </section>
  )
}
function Workspace({
  rows,
  reload,
  logout,
  update,
  expired,
}: {
  rows: Enquiry[]
  reload: () => Promise<void>
  logout: () => Promise<void>
  update: (r: Enquiry) => void
  expired: () => void
}) {
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [selected, select] = useState<Enquiry>()
  const [telegram, showTelegram] = useState(location.hash === '#telegram')
  const [busy, setBusy] = useState('')
  const [page, setPage] = useState(0)
  const [error, setError] = useState('')
  const results = rows.filter(
    (r) =>
      (filter === 'All' || filter === r.status) &&
      [r.name, r.business, r.phone, r.email, r.industry, r.service, r.message]
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase().trim()),
  )
  const pages = Math.max(1, Math.ceil(results.length / 10))
  const current = Math.min(page, pages - 1)
  async function go(action: 'logout' | 'reload') {
    if (busy) return
    setError('')
    setBusy(action)
    try {
      await (action === 'logout' ? logout() : reload())
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy('')
    }
  }
  return (
    <>
      <header>
        <div className="wrap across">
          <Logo />
          <nav>
            <button
              className="tg-launch"
              onClick={() => showTelegram(true)}
              aria-label="Telegram settings"
            >
              <Send />
              <span>Telegram</span>
            </button>
            <a {...external} href={analytics}>
              <BarChart3 />
              Visitors
              <ArrowUpRight size={14} />
            </a>
            <button onClick={() => go('logout')} disabled={!!busy}>
              <LogOut />
              Sign out
            </button>
          </nav>
        </div>
      </header>
      <main className="wrap dashboard">
        <div className="across heading">
          <div>
            <h1>Enquiries</h1>
            <p>Manage client requests and follow-ups. All times in IST.</p>
          </div>
          <div className="actions">
            <button className="outline" disabled={!!busy} onClick={() => go('reload')}>
              <RefreshCw className={busy === 'reload' ? 'spin' : ''} />
              Refresh
            </button>
            <button className="primary" disabled={!results.length} onClick={() => exportCsv(results)}>
              <Download />
              Export CSV
            </button>
          </div>
        </div>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <Overview rows={rows} />
        <section className="inbox" aria-label="Client inbox">
          <div className="tools across">
            <div className="filters">
              {['All', ...phases].map((s) => (
                <button
                  key={s}
                  aria-pressed={filter === s}
                  onClick={() => {
                    setFilter(s)
                    setPage(0)
                  }}
                >
                  {s}
                  {s === 'New' && <span>{rows.filter((r) => r.status === 'New').length}</span>}
                </button>
              ))}
            </div>
            <div className="field">
              <Search />
              <input
                type="search"
                aria-label="Search enquiries"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(0)
                }}
                placeholder="Search enquiries"
              />
            </div>
          </div>
          {results.length > 0 ? (
            <>
              <div className="columns caption">
                <span>Client</span>
                <span>Service</span>
                <span>Received</span>
                <span>Status</span>
              </div>
              {results.slice(current * 10, current * 10 + 10).map((row) => (
                <button className="columns result" key={row.id} onClick={() => select(row)}>
                  <span className="client">
                    <span className="initial">{row.name.slice(0, 1).toUpperCase()}</span>
                    <span>
                      <b>{row.name}</b>
                      <small>{row.business}</small>
                    </span>
                  </span>
                  <span className="service">{row.service}</span>
                  <span className="received">{clock.format(row.created)}</span>
                  <span className={'status phase' + phases.indexOf(row.status)}>{row.status}</span>
                  <ChevronRight />
                </button>
              ))}
              <div className="bottom across">
                <span>
                  {current * 10 + 1}–{Math.min(results.length, (current + 1) * 10)} of {results.length}
                </span>
                <div className="actions">
                  <button
                    className="icon"
                    aria-label="Previous page"
                    disabled={!current}
                    onClick={() => setPage(current - 1)}
                  >
                    <ChevronLeft />
                  </button>
                  <button
                    className="icon"
                    aria-label="Next page"
                    disabled={current === pages - 1}
                    onClick={() => setPage(current + 1)}
                  >
                    <ChevronRight />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="empty">
              <div className="badge">
                <Inbox />
              </div>
              <h2>{rows.length ? 'No matching enquiries' : 'No enquiries yet'}</h2>
              <p>
                {rows.length
                  ? 'Change the status filter or search for another client.'
                  : 'New website enquiries will appear here. Refresh to check for updates.'}
              </p>
              {rows.length > 0 && (
                <button
                  onClick={() => {
                    setFilter('All')
                    setSearch('')
                    setPage(0)
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </section>
        <footer className="across">
          <span>
            <ShieldCheck />
            Private workspace
          </span>
          <a {...external} href="https://shipmyform.com/dashboard">
            ShipMyForm inbox <ArrowUpRight />
          </a>
        </footer>
      </main>
      {telegram && (
        <TelegramSettings
          expired={expired}
          close={() => {
            if (location.hash === '#telegram') history.replaceState(null, '', location.pathname)
            showTelegram(false)
          }}
        />
      )}
      {selected && (
        <Details
          row={selected}
          close={() => select(undefined)}
          expired={expired}
          update={(r) => {
            select(undefined)
            update(r)
          }}
        />
      )}
    </>
  )
}

function Admin() {
  const [rows, setRows] = useState<Enquiry[] | null>()
  const [notice, setNotice] = useState('')
  function expired() {
    setRows(null)
    setNotice('Session expired. Please sign in again.')
  }
  async function open() {
    const data = await api()
    setRows(data.signedIn ? data.rows : null)
    setNotice('')
  }
  useEffect(() => {
    const start = () =>
      open().catch((err) => {
        setNotice(errorText(err))
        setRows(null)
      })
    const restore = (e: PageTransitionEvent) => {
      if (e.persisted) {
        setRows(undefined)
        void start()
      }
    }
    void start()
    window.addEventListener('pageshow', restore)
    return () => window.removeEventListener('pageshow', restore)
  }, [])
  const signedIn = !!rows
  useEffect(() => {
    if (!signedIn) return
    const timer = window.setTimeout(expired, 8 * 3600 * 1000)
    return () => clearTimeout(timer)
  }, [signedIn])
  if (rows === undefined)
    return (
      <div className="checking" role="status">
        <LoaderCircle className="spin" />
        Checking session…
      </div>
    )
  if (!rows) return <SignIn open={open} notice={notice} />
  return (
    <Workspace
      rows={rows}
      reload={open}
      expired={expired}
      logout={async () => {
        await api({ action: 'logout' })
        setRows(null)
      }}
      update={(row) => setRows((old) => old?.map((r) => (r.id === row.id ? row : r)))}
    />
  )
}
createRoot(document.getElementById('admin')!).render(<Admin />)
