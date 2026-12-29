import { useState } from 'react'
import { Dumbbell, Plus, MessageCircle, BadgeCheck } from 'lucide-react'
import { Modal, money } from '../ui'
import { Chart, date, find, SearchField, Stats, Tabs } from './Shared'

const fee = 1500
type Member = {
  id: number
  name: string
  days: number
  due: number
  visits: number[]
  payments: number[]
}
const members = [
  'Meera Rao',
  'Dev Patel',
  'Jai Singh',
  'Asha Roy',
  'Nina Shah',
  'Kabir Sethi',
  'Ira Bose',
  'Vik Kapoor',
].map(
  (name, i): Member => ({
    id: 101 + i,
    name,
    days: [5, 22, -2, 15, 7, 12, -5, 26][i],
    due: [2, 6].includes(i) ? fee : 0,
    visits: [-8, -12, -17].map((v) => v - (i % 3)),
    payments: [-30 + [5, 22, -2, 15, 7, 12, -5, 26][i], -60 + [5, 22, -2, 15, 7, 12, -5, 26][i]],
  }),
)
const schedule = [
  'Rest & mobility',
  'Upper body',
  'Cardio intervals',
  'Lower body',
  'Active recovery',
  'Full body',
  'Core & conditioning',
]
const months = Array.from({ length: 6 }, (_, i) => {
  const d = new Date()
  d.setDate(1)
  d.setMonth(d.getMonth() - 5 + i)
  return d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' })
})
type Panel = 'Add sample member' | 'Renew membership' | 'WhatsApp reminder preview' | null

export default function Gym() {
  const [rows, setRows] = useState(members)
  const [portal, switchTo] = useState(0)
  const [tab, setTab] = useState(0)
  const [query, search] = useState('')
  const [id, select] = useState(101)
  const [panel, open] = useState<Panel>(null)
  const [updated, announce] = useState('')
  const person = rows.find((r) => r.id === id)!
  const active = rows.filter((r) => r.days > 0).length
  const expiring = rows.filter((r) => r.days > 0 && r.days <= 7).length
  const pending = rows.reduce((n, r) => n + r.due, 0)
  const income = months.map((_, i) => {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    start.setDate(1)
    start.setMonth(start.getMonth() - 5 + i)
    const end = new Date(start)
    end.setMonth(start.getMonth() + 1)
    return (
      rows
        .flatMap((r) => r.payments)
        .filter((day) => {
          const d = new Date()
          d.setDate(d.getDate() + day)
          return d >= start && d < end
        }).length * fee
    )
  })
  function update(row: Member, changes: Partial<Member>, text: string) {
    setRows(rows.map((r) => (r.id === row.id ? { ...row, ...changes } : r)))
    announce(text)
    open(null)
  }
  const list = rows.filter((r) => find(r.name, query))
  const renew = (row: Member) => {
    select(row.id)
    open('Renew membership')
  }
  return (
    <>
      <div className="demo-head">
        <h3>
          <Dumbbell /> Club Manager
        </h3>
        <Tabs
          options={['Owner dashboard', 'Member portal']}
          value={portal}
          set={(n) => {
            switchTo(n)
            announce('')
          }}
        />
      </div>
      {updated && (
        <div className="feedback" role="status">
          {updated}
        </div>
      )}
      {portal === 0 ? (
        <>
          <Stats
            items={[
              ['Total members', rows.length],
              ['Active', active],
              ['Expiring in 7 days', expiring],
              ['Monthly revenue', money(income[5])],
              ['Pending payments', money(pending)],
            ]}
          />
          <Tabs options={['Members', 'Attendance', 'Revenue']} value={tab} set={setTab} />
          {tab === 2 ? (
            <Chart title="Membership revenue" labels={months} values={income} />
          ) : (
            <>
              <div className="tools">
                <SearchField label="Search members" query={query} set={search} />
                {tab === 0 && (
                  <button className="solid" onClick={() => open('Add sample member')}>
                    <Plus size={16} />
                    Add member
                  </button>
                )}
              </div>
              {!list.length && <p>No matching members.</p>}
              {list.map((r) => (
                <div className="record" key={r.id}>
                  <button
                    className="member-name"
                    onClick={() => {
                      select(r.id)
                      switchTo(1)
                      announce('')
                    }}
                  >
                    {r.name}
                    <small>Member #{r.id}</small>
                  </button>
                  {tab === 0 ? (
                    <>
                      <span>
                        {date(r.days)}
                        <small>{r.days <= 0 ? 'Expired' : r.days + ' days left'}</small>
                      </span>
                      <span className={r.due ? 'due' : 'paid'}>
                        {r.due ? money(r.due) + ' due' : 'Paid'}
                      </span>
                      <div className="row-actions">
                        <button className="soft" onClick={() => renew(r)}>
                          Renew
                        </button>
                        <button
                          className="soft"
                          aria-label={'Preview WhatsApp reminder for ' + r.name}
                          onClick={() => {
                            select(r.id)
                            open('WhatsApp reminder preview')
                          }}
                        >
                          <MessageCircle size={16} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <span>
                        {r.visits.length} visits
                        <small>
                          {r.visits.length ? 'Last visit ' + date(r.visits[0]) : 'No visits yet'}
                        </small>
                      </span>
                      <button
                        className="soft"
                        disabled={r.visits.includes(0) || r.days <= 0}
                        onClick={() => update(r, { visits: [0, ...r.visits] }, r.name + ' checked in.')}
                      >
                        {r.days <= 0 ? 'Expired' : r.visits.includes(0) ? 'Checked in' : 'Check in'}
                      </button>
                    </>
                  )}
                </div>
              ))}
            </>
          )}
        </>
      ) : (
        <>
          <div className="tools">
            <label>
              Viewing member{' '}
              <select
                aria-label="Viewing member"
                value={id}
                onChange={(e) => {
                  select(Number(e.target.value))
                  announce('')
                }}
              >
                {rows.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>
            <button className="solid" onClick={() => renew(person)}>
              Preview renewal
            </button>
          </div>
          <div className="member-grid">
            <div className="pass">
              <span>
                <BadgeCheck size={18} /> Digital membership · #{id}
              </span>
              <h3>{person.name}</h3>
              <p>
                {person.days > 0 ? person.days + ' days remaining' : 'Expired'} ·{' '}
                {person.due ? money(person.due) + ' due' : 'Paid'}
              </p>
              <span>Valid until {date(person.days)}</span>
            </div>
            <div className="history">
              <h4>Workout schedule</h4>
              {[0, 1, 2].map((i) => (
                <div key={i}>
                  {date(i)}
                  <b>{schedule[(new Date().getDay() + i) % 7]}</b>
                </div>
              ))}
            </div>
            <div className="history">
              <h4>Attendance history</h4>
              {!person.visits.length && <p>No visits yet</p>}
              {person.visits.map((v) => (
                <div key={v}>
                  {date(v)}
                  <b>Checked in</b>
                </div>
              ))}
            </div>
            <div className="history">
              <h4>Payment history</h4>
              {person.payments.map((v, i) => (
                <div key={i}>
                  {date(v)}
                  <b>{money(fee)} paid</b>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
      {panel && (
        <Modal title={panel} close={() => open(null)}>
          <div className="sample">Demo only · No payment or message will be sent</div>
          {panel === 'Add sample member' ? (
            <form
              className="simple-form"
              onSubmit={(e) => {
                e.preventDefault()
                const name = String(new FormData(e.currentTarget).get('name')).trim()
                if (!name) return
                const id = 101 + rows.length
                setRows([{ id, name, days: 30, due: 0, visits: [], payments: [0] }, ...rows])
                select(id)
                search('')
                open(null)
                announce(name + ' added with a sample payment of ' + money(fee) + '.')
              }}
            >
              <label>
                Sample name
                <input
                  required
                  name="name"
                  pattern=".*\S.*"
                  maxLength={40}
                  placeholder="Use a fictional name"
                />
              </label>
              <button className="button primary">Add member · 30 days</button>
            </form>
          ) : panel === 'Renew membership' ? (
            <>
              <p>
                {person.name} · 30 days · {money(fee)}
              </p>
              <p>New expiry date · {date(Math.max(0, person.days) + 30)}</p>
              <button
                className="button primary"
                onClick={() =>
                  update(
                    person,
                    { days: Math.max(0, person.days) + 30, due: 0, payments: [0, ...person.payments] },
                    person.name + ' renewed for 30 days. Sample payment recorded.',
                  )
                }
              >
                Confirm sample renewal
              </button>
            </>
          ) : (
            <>
              <p>
                Hi {person.name}, your gym membership {person.days > 0 ? 'expires' : 'expired'} on{' '}
                {date(person.days)}. A 30-day renewal costs {money(fee)}. Please contact the gym if you’d
                like to renew.
              </p>
              <button className="button subtle" onClick={() => open(null)}>
                Close preview
              </button>
            </>
          )}
        </Modal>
      )}
    </>
  )
}
