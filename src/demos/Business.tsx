import { useState } from 'react'
import { FileText, Minus, Plus } from 'lucide-react'
import { Modal, money } from '../ui'
import { Chart, date, find, SearchField, Stats, Tabs } from './Shared'

const clients = ['Riya Sen', 'Arun Nair', 'Amal Rao', 'Sana Paul', 'Neel Roy', 'Leena Shah']
const inventory = [
  { title: 'Desk lamp', amount: 2500, qty: 12 },
  { title: 'Notebook set', amount: 600, qty: 20 },
  { title: 'Monitor stand', amount: 3200, qty: 6 },
  { title: 'Desk tray', amount: 800, qty: 18 },
]
const sales = Array.from({ length: 30 }, (_, i) => {
  const product = inventory[(i * 3 + Math.floor(i / 5)) % 4]
  const units = 1 + ((i * 7) % 5)
  return {
    id: 2048 - i,
    name: clients[(i + Math.floor(i / 7)) % clients.length],
    item: product.title,
    units,
    value: product.amount * units,
    paid: i % 5 !== 1,
    day: -i,
  }
})
const total = (rows: typeof sales) => rows.reduce((n, r) => n + r.value, 0)
export default function Business() {
  const [tab, setTab] = useState(0)
  const [stock, adjust] = useState(inventory)
  const [query, search] = useState('')
  const [status, filter] = useState('All payments')
  const [invoice, preview] = useState<number | null>(null)
  const [weekly, setWeekly] = useState(0)
  const rows = sales.filter(
    (r) =>
      (status === 'All payments' || (status === 'Paid') === r.paid) &&
      find(r.name + ' ' + r.item + ' ' + r.id, query),
  )
  const groups = Array.from({ length: weekly ? 4 : 7 }, (_, i) =>
    weekly ? sales.slice(i * 7, i * 7 + 7) : [sales[i]],
  ).reverse()
  const change = (item: (typeof stock)[number], by: number) =>
    adjust(stock.map((s) => (s === item ? { ...s, qty: s.qty + by } : s)))
  const bill = sales.find((r) => r.id === invoice)
  return (
    <>
      <div className="demo-head">
        <h3>Business Overview</h3>
        <button className="solid" onClick={() => preview(rows[0]?.id ?? sales[0].id)}>
          <FileText size={16} />
          Generate invoice
        </button>
      </div>
      <Stats
        items={[
          ['Revenue · 30 days', money(total(sales.filter((r) => r.paid)))],
          ['Daily sales', money(sales[0].value)],
          ['Customers', clients.length],
          ['Pending payments', money(total(sales.filter((r) => !r.paid)))],
        ]}
      />
      <Tabs
        options={['Transactions', 'Customers', 'Inventory', 'Sales reports']}
        value={tab}
        set={(v) => {
          search('')
          filter('All payments')
          setWeekly(0)
          setTab(v)
        }}
      />
      {(tab === 0 || tab === 3) && (
        <>
          {tab === 3 && (
            <div className="tools">
              <Tabs options={['Daily', 'Weekly']} value={weekly} set={setWeekly} />
              <b>Total sales · {money(total(groups.flat()))}</b>
            </div>
          )}
          <Chart
            key={weekly}
            title={weekly ? 'Last 4 weeks' : 'Last 7 days'}
            labels={groups.map((g) => date(g[g.length - 1].day).slice(0, 6))}
            values={groups.map(total)}
          />
        </>
      )}
      {tab !== 3 && (
        <div className="tools">
          <SearchField
            label={'Search ' + ['transactions', 'customers', 'inventory'][tab]}
            query={query}
            set={search}
          />
          {tab === 0 && (
            <select value={status} aria-label="Payment status" onChange={(e) => filter(e.target.value)}>
              <option>All payments</option>
              <option>Paid</option>
              <option>Pending</option>
            </select>
          )}
        </div>
      )}
      {tab === 0 && (
        <>
          <h4>Recent transactions</h4>
          {rows.slice(0, 6).map((r) => (
            <div className="record" key={r.id}>
              <b>
                {r.name}
                <small>
                  #{r.id} · {date(r.day)}
                </small>
              </b>
              <span>
                {r.item}
                <small>{r.units} units</small>
              </span>
              <span className={r.paid ? 'paid' : 'due'}>{r.paid ? 'Paid' : 'Pending'}</span>
              <button
                className="soft"
                aria-label={'Preview invoice ' + r.id}
                onClick={() => preview(r.id)}
              >
                {money(r.value)} <FileText size={15} />
              </button>
            </div>
          ))}
          {!rows.length && <p>No matching transactions.</p>}
          <small>
            Showing {Math.min(6, rows.length)} of {rows.length} records
          </small>
        </>
      )}
      {tab === 1 &&
        clients
          .filter((c) => find(c, query))
          .map((name) => {
            const records = sales.filter((s) => s.name === name)
            return (
              <div key={name} className="record">
                <b>{name}</b>
                <span>{records.length} orders</span>
                <span>{money(total(records))} sales</span>
                <button
                  className="soft"
                  onClick={() => {
                    search(name)
                    setTab(0)
                  }}
                >
                  View orders
                </button>
              </div>
            )
          })}
      {tab === 2 &&
        stock
          .filter((s) => find(s.title, query))
          .map((item) => (
            <div key={item.title} className="record">
              <b>{item.title}</b>
              <span>{money(item.amount)} each</span>
              <span>{item.qty} in stock</span>
              <div className="row-actions">
                <button
                  className="soft"
                  disabled={!item.qty}
                  aria-label={'Remove one ' + item.title}
                  onClick={() => change(item, -1)}
                >
                  <Minus size={16} />
                </button>
                <button
                  className="soft"
                  aria-label={'Add one ' + item.title}
                  onClick={() => change(item, 1)}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          ))}
      {((tab === 1 && !clients.some((c) => find(c, query))) ||
        (tab === 2 && !stock.some((s) => find(s.title, query)))) && <p>No matching records.</p>}
      {tab === 3 &&
        groups.map((g) => (
          <div className="record" key={g[0].id}>
            <b>
              {date(g[g.length - 1].day)}
              {weekly ? ' – ' + date(g[0].day) : ''}
            </b>
            <span>{g.length} orders</span>
            <span>{money(total(g))}</span>
            <span>{money(total(g.filter((r) => !r.paid)))} due</span>
          </div>
        ))}
      {bill && (
        <Modal title="Invoice preview" close={() => preview(null)}>
          <div className="sample">Sample invoice · No payment requested</div>
          <label>
            Transaction
            <select value={invoice!} onChange={(e) => preview(Number(e.target.value))}>
              {sales.map((r) => (
                <option key={r.id} value={r.id}>
                  #{r.id} · {r.name} · {date(r.day)}
                </option>
              ))}
            </select>
          </label>
          <p>Bill to {bill.name}</p>
          <div className="cart-line">
            {bill.item} × {bill.units}
            <b>{money(bill.value)}</b>
          </div>
          <div className="cart-line">
            {bill.paid ? 'Paid in full' : 'Balance due'}
            <b>{money(bill.paid ? 0 : bill.value)}</b>
          </div>
          <button className="button subtle" onClick={() => preview(null)}>
            Done
          </button>
        </Modal>
      )}
    </>
  )
}
