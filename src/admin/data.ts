export const phases = ['New', 'Contacted', 'In progress', 'Completed'] as const
export type Phase = (typeof phases)[number]
export type Enquiry = {
  id: string
  status: Phase
  revision: number
  created: number
  name: string
  phone: string
  email: string
  business: string
  service: string
  budget: string
  industry: string
  request: string
  message: string
  notes: string
}
export const clock = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  dateStyle: 'medium',
  timeStyle: 'short',
})
export const day = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'short' })
export class ApiError extends Error {
  constructor(public status: number) {
    super(
      status === 401
        ? 'Please sign in again.'
        : status === 429
          ? 'Too many attempts. Try again in a minute.'
          : status === 409
            ? 'This enquiry has changed. Close it and refresh before editing.'
            : 'Unable to reach the inbox. Please try again.',
    )
  }
}
export async function api(data?: object) {
  const res = await fetch(data ? '/api/inbox' : '/api/inbox?session', {
    method: data ? 'POST' : 'GET',
    credentials: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    ...(data ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {}),
    signal: AbortSignal.timeout(20000),
  })
  if (!res.ok) throw new ApiError(res.status)
  return res.json()
}
export function errorText(error: unknown) {
  return error instanceof ApiError ? error.message : 'Check your connection and try again.'
}
export function exportCsv(rows: Enquiry[]) {
  const quote = (s: string) => {
    const text = /^[\s\u0000-\u001f]*[=+\-@]/.test(s) ? "'" + s : s
    return '"' + text.replaceAll('"', '""') + '"'
  }
  const header = [
    'Received (IST)',
    'Name',
    'Company',
    'Phone',
    'Email',
    'Industry',
    'Service',
    'Budget',
    'Request',
    'Requirements',
    'Status',
    'Private notes',
  ]
  const cells = rows.map((r) => [
    clock.format(r.created),
    r.name,
    r.business,
    r.phone,
    r.email,
    r.industry,
    r.service,
    r.budget,
    r.request,
    r.message,
    r.status,
    r.notes,
  ])
  const csv = [header, ...cells].map((row) => row.map(quote).join(',')).join('\r\n')
  const link = document.createElement('a')
  link.download = 'S3NEX-enquiries-' + new Date().toISOString().slice(0, 10) + '.csv'
  link.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
