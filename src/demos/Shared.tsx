import { useState } from 'react'
import { Search } from 'lucide-react'
import { money } from '../ui'

export function find(text: string, query: string) {
  return text.toLowerCase().includes(query.trim().toLowerCase())
}
export function date(offset: number) {
  const time = new Date()
  time.setDate(time.getDate() + offset)
  return time.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function SearchField({
  query,
  set,
  label,
}: {
  query: string
  set: (q: string) => void
  label: string
}) {
  return (
    <label className="search">
      <Search size={17} />
      <input
        type="search"
        value={query}
        onChange={(e) => set(e.target.value)}
        placeholder={label}
        aria-label={label}
      />
    </label>
  )
}
export function Tabs({
  options,
  value,
  set,
}: {
  options: string[]
  value: number
  set: (v: number) => void
}) {
  return (
    <div className="tabs">
      {options.map((v, i) => (
        <button key={v} aria-pressed={value === i} onClick={() => set(i)}>
          {v}
        </button>
      ))}
    </div>
  )
}

export function Stats({ items }: { items: [string, string | number][] }) {
  return (
    <div className="stats">
      {items.map(([label, value]) => (
        <div key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </div>
      ))}
    </div>
  )
}

export function Chart({ title, values, labels }: { title: string; values: number[]; labels: string[] }) {
  const [index, set] = useState(values.length - 1)
  const max = Math.max(1, ...values)
  return (
    <div className="report">
      <div className="demo-head">
        <b>{title}</b>
        <strong aria-live="polite">
          {labels[index]} · {money(values[index])}
        </strong>
      </div>
      <div className="chart">
        {values.map((v, i) => (
          <button
            key={i}
            aria-label={labels[i] + ' ' + money(v)}
            aria-pressed={index === i}
            onMouseEnter={() => set(i)}
            onClick={() => set(i)}
            onFocus={() => set(i)}
          >
            <i style={{ height: Math.max(3, (v / max) * 89) + '%' }} />
            <span>{labels[i]}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
