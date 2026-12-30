import { test, expect } from '@playwright/test'

test.skip(Boolean(process.env.GITHUB_ACTIONS), 'The static Pages build excludes the Vercel admin entry.')
test('Telegram chat accepts a username or profile URL and rejects phone numbers', async ({
  page: p,
}) => {
  const settings = { username: '' }
  await p.route('**/api/inbox*', async (route) => {
    const data = route.request().postDataJSON()
    if (!data) return route.fulfill({ json: { signedIn: true, rows: [] } })
    expect(data.action).toBe('telegram')
    if (data.task === 'publish') settings.username = 'Sample_Studio'
    if (data.task === 'hide') settings.username = ''
    return route.fulfill({ json: settings })
  })
  await p.goto('/admin.html#telegram')
  const dialog = p.getByRole('dialog', { name: 'Telegram settings' })
  const name = dialog.getByLabel('Your Telegram username')
  await expect(name).toBeVisible()
  await expect
    .poll(() => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    .toBe(true)
  if (process.env.CAPTURE_ADMIN)
    await p.screenshot({ path: '.work/tg-' + p.viewportSize()!.width + '.jpg' })
  await name.fill('+910000000000')
  await expect(dialog.getByText('Publish chat button')).toBeDisabled()
  await name.fill('@Sample_Studio')
  await expect(dialog.getByRole('link')).toHaveAttribute('href', 'https://t.me/Sample_Studio')
  await name.fill('https://t.me/+910000000000')
  await expect(dialog.getByText('Publish chat button')).toBeDisabled()
  await name.fill('https://t.me/Sample_Studio')
  await expect(dialog.getByRole('link')).toHaveAttribute('href', 'https://t.me/Sample_Studio')
  await dialog.getByText('Publish chat button').click()
  await dialog.getByText('Hide link').click()
  await expect(name).toHaveValue('')
  await expect(dialog.locator('input[type=password]')).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Close' }).click()
  await expect(dialog).toHaveCount(0)
})
test('owner sign-in, filtering, editing, CSV and sign out', async ({ page: p }) => {
  let signedIn = false
  const row = {
    id: 'sample',
    created: Date.now(),
    name: 'Meera Verma',
    business: 'Studio North',
    request: 'Project enquiry',
    message: 'Booking system for our studio',
    email: 'client@example.com',
    phone: '+91 0000000000',
    industry: 'Other',
    service: 'Website Development',
    budget: '₹42,000',
    notes: '',
    status: 'New',
    revision: 1,
  }
  await p.route('**/api/inbox*', async (route) => {
    const data = route.request().postDataJSON()
    if (data?.action === 'login') signedIn = true
    if (data?.action === 'logout') signedIn = false
    if (data?.action === 'update') {
      expect(signedIn).toBe(true)
      expect(data.id).toBe(row.id)
      Object.assign(row, { status: data.status, notes: data.notes, revision: 2 })
      return route.fulfill({ json: { row } })
    }
    return route.fulfill({ json: signedIn ? { signedIn, rows: [row] } : { signedIn } })
  })
  await p.goto('/admin.html')
  const capture = async (name: string) => {
    await expect
      .poll(() => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      .toBe(true)
    if (process.env.CAPTURE_ADMIN)
      await p.screenshot({ path: '.work/admin-' + name + '-' + p.viewportSize()!.width + '.jpg' })
  }
  const key = p.locator('#key')
  await expect(key).toHaveAttribute('type', 'password')
  await capture('login')
  await key.fill('mock-only')
  await p.getByText('Sign in', { exact: true }).click()
  const lead = p.locator('.result')
  await expect(lead).toContainText('Meera')
  await capture('inbox')
  const search = p.getByRole('searchbox')
  await search.fill('Not here')
  await expect(lead).toHaveCount(0)
  await p.getByText('Clear filters').click()
  await lead.click()
  await p.getByRole('combobox', { name: 'Status' }).selectOption('In progress')
  await p.getByLabel('Private notes').fill('Follow up on Friday')
  await capture('detail')
  await p.getByText('Save changes').click()
  await expect(lead).toContainText('In progress')
  await p.getByRole('button', { name: 'Completed', exact: true }).click()
  await expect(lead).toHaveCount(0)
  await p.getByRole('button', { name: 'All', exact: true }).click()
  const download = p.waitForEvent('download')
  await p.getByText('Export CSV').click()
  expect((await download).suggestedFilename()).toMatch(/\.csv$/)
  await p.getByText('Sign out').click()
  await expect(key).toBeVisible()
  await expect(p.getByText('Meera Verma')).toHaveCount(0)
})
