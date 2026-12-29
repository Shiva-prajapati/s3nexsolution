import { test, expect, type Page } from '@playwright/test'

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const close = async (p: Page) => button(p, 'Close dialog').click()
const endpoint = 'https://shipmyform.com/to/S3nexsoution4545@gmail.com'
const errors = new WeakMap<Page, string[]>()
test.beforeEach(async ({ page }) => {
  const records: string[] = []
  errors.set(page, records)
  page.on('pageerror', (error) => records.push(error.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') records.push(msg.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) records.push(r.url())
  })
  // Never let an automated test send a real form, even if the configured URL changes.
  await page.route('**/*', (route) => {
    const r = route.request()
    if (r.method() === 'GET') return route.continue()
    records.push('Unexpected ' + r.method() + ' to ' + r.url())
    return route.abort()
  })
})
test.afterEach(async ({ page }) => expect(errors.get(page)).toEqual([]))

async function checkLayout(page: Page) {
  const bad = await page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        'main a,main button,input,select,textarea,nav a,footer a,footer button',
      ),
    ]
      .filter((e) => {
        const r = e.getBoundingClientRect()
        return r.width > 0 && (r.left < -2 || r.right > innerWidth + 2)
      })
      .map((e) => e.outerHTML.slice(0, 100)),
  )
  expect(bad).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}
test('navigation, artwork, live work, contact, metadata and footer', async ({ page: p }) => {
  await p.goto('/')
  await expect(p.locator('.intro')).toHaveCount(0)
  await expect(p.locator('meta[property="og:image"]')).toHaveAttribute('content', /share.jpg/)
  await expect(p.locator('h1')).toBeVisible()
  await button(p, 'Next visual').click()
  await p.locator('.show-demo').click()
  await expect(p.locator('.platform:visible')).toContainText('Studio Store')
  for (const id of ['work', 'services', 'solutions', 'about', 'contact', 'home']) {
    if (await p.locator('.toggle').isVisible()) await p.locator('.toggle').click()
    const link = p.locator('nav a[href="#' + id + '"]')
    await link.click()
    await expect(p).toHaveURL(new RegExp('#' + id + '$'))
    await expect(link).toHaveAttribute('aria-current', 'location')
  }
  await button(p, 'Previous visual').click()
  await expect(p.locator('.sculpture')).toBeVisible()
  await p.getByText('Explore Our Work', { exact: true }).click()
  const project = p.locator('.project>a')
  await expect(project).toHaveAttribute('href', 'https://warriorsgym.me/')
  await expect(project).toHaveAttribute('target', '_blank')
  await expect(project).toHaveAttribute('rel', 'noopener noreferrer')
  await project.scrollIntoViewIfNeeded()
  await p.evaluate(() =>
    Promise.all(
      Array.from(document.images, (i) => {
        i.loading = 'eager'
        return i.decode()
      }),
    ),
  )
  await button(p, 'Request a Similar Solution').click()
  await expect(p.locator('[name=service]')).toHaveValue('Gym Management Systems')
  await button(p, 'Request a Demo').click()
  await expect(p.locator('.purpose')).toContainText('demonstration')
  for (const link of ['Privacy Policy', 'Terms of Use']) {
    await button(p, link).click()
    await expect(p.getByRole('dialog')).toBeVisible()
    await close(p)
  }
  await checkLayout(p)
})
test('six service details, industries, comparison and process', async ({ page: p }) => {
  await p.goto('/#services')
  for (const row of await p.locator('.service').all()) {
    await row.click()
    await expect(p.getByRole('dialog')).toBeVisible()
    expect(await p.locator('.features li').count()).toBeGreaterThanOrEqual(7)
    await close(p)
  }
  await p.locator('.service').last().click()
  await button(p, 'Enquire About This Service').click()
  await expect(p.locator('[name=service]')).toHaveValue('Business Automation')
  for (const row of await p.locator('.industries .options button').all()) {
    await row.click()
    await expect(p.locator('.industry-detail h3')).toHaveText(await row.innerText())
  }
  await button(p, 'Discuss a Project').click()
  await expect(p.locator('[name=industry]')).toHaveValue('Startups & Enterprises')
  for (const row of await p.locator('.timeline button').all()) await row.click()
  await expect(p.locator('.timeline p')).toContainText('support plan')
  await button(p, 'Online sales').click()
  await button(p, 'Manual').click()
  await expect(p.locator('.activity')).toContainText('stockroom')
  await button(p, 'Digital').click()
  await expect(p.locator('.activity')).toContainText('checkout')
  await checkLayout(p)
})
test('shop, cart, delivery price, confirmation and enquiry', async ({ page: p }) => {
  await p.goto('/#solutions')
  await p.getByLabel('Product category').selectOption('Audio')
  await expect(p.locator('.product')).toHaveCount(3)
  await p.getByLabel('Search products').fill('arc')
  await button(p, 'View Arc Headphones').click()
  await p.getByText('Add to cart ·', { exact: false }).click()
  await button(p, 'Increase Arc Headphones').click()
  await expect(p.getByRole('dialog')).toContainText('12,980')
  await button(p, 'Decrease Arc Headphones').click()
  await button(p, 'Sample checkout').click()
  await p.getByLabel('Delivery method').selectOption('Express delivery')
  await expect(p.getByRole('dialog')).toContainText('6,640')
  await button(p, 'Confirm sample order').click()
  await expect(p.getByRole('dialog')).toContainText('Sample order confirmed')
  await button(p, 'Continue shopping').click()
  await expect(button(p, 'Cart (0)')).toBeVisible()
  await button(p, 'Request This Solution').click()
  await expect(p.locator('[name=service]')).toHaveValue('E-Commerce Solutions')
  await checkLayout(p)
})
test('gym changes sync between owner and member', async ({ page: p }) => {
  await p.goto('/#solutions')
  await button(p, 'Gym Management').click()
  await button(p, 'Add member').click()
  await p.getByLabel('Sample name').fill('Demo Member')
  await p.locator('dialog form button').click()
  await p.getByLabel('Search members').fill('Demo')
  await button(p, 'Preview WhatsApp reminder for Demo Member').click()
  await expect(p.getByRole('dialog')).toContainText('Hi Demo Member')
  await close(p)
  await button(p, 'Attendance').click()
  await button(p, 'Check in').click()
  await button(p, 'Revenue').click()
  await expect(p.locator('.chart button')).toHaveCount(6)
  await button(p, 'Member portal').click()
  await expect(p.locator('.history')).not.toHaveCount(0)
  await expect(p.locator('.member-grid')).toContainText('Checked in')
  await button(p, 'Preview renewal').click()
  await button(p, 'Confirm sample renewal').click()
  await expect(p.locator('.pass')).toContainText('60 days remaining')
  await button(p, 'Owner dashboard').click()
  await button(p, 'Members').click()
  await expect(p.locator('.record')).toContainText('60 days left')
  await checkLayout(p)
  await button(p, 'Request This Solution').click()
  await expect(p.locator('[name=service]')).toHaveValue('Gym Management Systems')
})
test('business filters, invoice, inventory, customers and reports', async ({ page: p }) => {
  await p.goto('/#solutions')
  await button(p, 'Business Management').click()
  await p.getByLabel('Payment status').selectOption('Pending')
  await p.getByLabel('Search transactions').fill('2047')
  await button(p, 'Preview invoice 2047').click()
  await expect(p.getByRole('dialog')).toContainText('Balance due')
  await p.getByRole('combobox', { name: 'Transaction', exact: true }).selectOption('2048')
  await expect(p.getByRole('dialog')).toContainText('Paid in full')
  await close(p)
  await button(p, 'Inventory').click()
  await button(p, 'Add one Desk lamp').click()
  await expect(p.locator('.record').first()).toContainText('13 in stock')
  await button(p, 'Remove one Desk lamp').click()
  await button(p, 'Customers').click()
  await p.getByLabel('Search customers').fill('Riya')
  await button(p, 'View orders').click()
  await expect(p.locator('.record').first()).toContainText('Riya')
  await button(p, 'Sales reports').click()
  await button(p, 'Weekly').click()
  await expect(p.locator('.chart button')).toHaveCount(4)
  await p.locator('.chart button').first().click()
  await expect(p.locator('.chart button').first()).toHaveAttribute('aria-pressed', 'true')
  await checkLayout(p)
  await button(p, 'Request This Solution').click()
  await expect(p.locator('[name=service]')).toHaveValue('Business Management Software')
})
const details = {
  name: 'Sample Name',
  business: 'Demo Company',
  phone: '+91 90000 00000',
  email: 'test@example.com',
  budget: '₹30,000',
  requirements: 'Website + CRM & payments\nमेरा बजट ₹30,000 है',
}
async function fillContact(p: Page) {
  for (const [name, value] of Object.entries(details)) {
    await p.locator('#project-form [name="' + name + '"]').fill(value)
  }
  await p.locator('[name=industry]').selectOption({ index: 2 })
  await p.locator('[name=service]').selectOption({ index: 1 })
}

test('one submit sends all fields and demo context without opening a messaging app', async ({
  page: p,
}) => {
  const submissions: Record<string, FormDataEntryValue>[] = []
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await p.route(endpoint, async (route) => {
    const r = route.request()
    const headers = r.headers()
    const multipart = new Response(new Uint8Array(r.postDataBuffer()!), {
      headers: { 'Content-Type': headers['content-type'] },
    })
    submissions.push(Object.fromEntries(await multipart.formData()))
    await gate
    await route.fulfill({ headers: { 'Access-Control-Allow-Origin': '*' }, json: { ok: true } })
  })
  await p.goto('/')
  await p.locator('header .button').click()
  await expect(p.locator('a[href*="wa.me"], a[href*="whatsapp"]')).toHaveCount(0)
  await expect(p.locator('#project-form [name="_gotcha"]')).toBeHidden()
  await expect(p.locator('footer .instagram')).toHaveAttribute(
    'href',
    'https://www.instagram.com/s3.nex.soution/',
  )
  await button(p, 'Submit Enquiry').click()
  expect(submissions).toHaveLength(0)
  await button(p, 'Request a Demo').click()
  await fillContact(p)
  await p.locator('[name=requirements]').fill('    ')
  await button(p, 'Submit Enquiry').click()
  expect(submissions).toHaveLength(0)
  await p.locator('[name=requirements]').fill(details.requirements)
  await button(p, 'Submit Enquiry').click()
  await expect(button(p, 'Submitting…')).toBeDisabled()
  await p.locator('#project-form').dispatchEvent('submit')
  await expect.poll(() => submissions.length).toBe(1)
  await expect(p.getByRole('dialog')).toHaveCount(0)
  release()
  await expect(p.getByRole('dialog', { name: 'Enquiry submitted' })).toBeVisible()
  expect(submissions).toHaveLength(1)
  const { requirements, ...other } = details
  expect(submissions[0]).toMatchObject({
    ...other,
    industry: 'Retail & E-Commerce',
    service: 'Website Development',
    _subject: 'S3NEX enquiry | Website Development',
    _gotcha: '',
    request: 'I would like to request a product demonstration.',
  })
  expect(String(submissions[0].message).replaceAll('\r\n', '\n')).toEqual(requirements)
  await button(p, 'Done').click()
  await expect(p.locator('[name=email]')).toHaveValue('')
  await expect(p.locator('[name=service]')).toHaveValue('')
  await checkLayout(p)
})

test('failed submissions keep client details and retry only when requested', async ({ page: p }) => {
  let count = 0
  await p.route(endpoint, async (route) => {
    count++
    await route.fulfill({
      headers: { 'Access-Control-Allow-Origin': '*' },
      json: { ok: count === 1 ? 'false' : true },
    })
  })
  await p.goto('/#contact')
  await fillContact(p)
  await button(p, 'Submit Enquiry').click()
  await expect(p.getByRole('alert')).toContainText('couldn’t confirm')
  await expect(p.locator('[name=requirements]')).toHaveValue(details.requirements)
  await expect(p.locator('[name=email]')).toHaveValue(details.email)
  await expect(p.getByRole('dialog')).toHaveCount(0)
  expect(count).toBe(1)
  await button(p, 'Try Again').click()
  await expect(p.getByRole('dialog', { name: 'Enquiry submitted' })).toBeVisible()
  expect(count).toBe(2)
})
