import { test, expect, type Page } from '@playwright/test'

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const close = async (p: Page) => button(p, 'Close dialog').click()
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
  page.on('request', (r) => {
    if (r.method() !== 'GET') records.push(r.method() + ' ' + r.url())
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
test('enquiry addresses WhatsApp and email with the edited draft, and supports copying', async ({ page: p }) => {
  await p.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: (text: string) => {
          document.body.dataset.copied = text
        },
      },
    }),
  )
  await p.goto('/')
  await p.locator('header .button').click()
  await button(p, 'Prepare Enquiry').click()
  await expect(p.getByRole('dialog')).toHaveCount(0)
  for (const [name, value] of Object.entries({
    name: 'Sample Name',
    business: 'Demo',
    phone: '+91 90000 00000',
    email: 'test@example.com',
    requirements: 'Catalogue and booking form',
  }))
    await p.locator('[name="' + name + '"]').fill(value)
  await p.locator('[name=industry]').selectOption({ index: 2 })
  await p.locator('[name=service]').selectOption({ index: 1 })
  await button(p, 'Prepare Enquiry').click()
  const draft = p.getByLabel('Editable enquiry')
  await expect(draft).toHaveValue(/Website Development/)
  const whatsapp = 'https://wa.me/919675009396'
  const email = 'mailto:S3nexsoution4545@gmail.com'
  const instagram = 'https://www.instagram.com/s3.nex.soution/'
  for (const parent of ['.channels', 'footer']) {
    await expect(p.locator(parent + ' a[href*="wa.me"]')).toHaveAttribute('href', whatsapp)
    await expect(p.locator(parent + ' a[href^="mailto:"]')).toHaveAttribute('href', email)
    await expect(p.locator(parent + ' a[href*="instagram.com"]')).toHaveAttribute('href', instagram)
  }
  const dialog = p.getByRole('dialog')
  const openWA = dialog.getByRole('link', { name: 'Open WhatsApp' })
  const openEmail = dialog.getByRole('link', { name: 'Open Email' })
  const original = await draft.inputValue()
  await expect(openWA).toHaveAttribute('href', whatsapp + '?text=' + encodeURIComponent(original))
  await expect(openWA).toHaveAttribute('rel', 'noopener noreferrer')
  await draft.fill('   ')
  await expect(dialog.getByRole('link')).toHaveCount(0)
  await expect(button(p, 'Copy Enquiry')).toBeDisabled()
  const edited = 'Website + CRM & payments\nमेरा बजट ₹30,000 है'
  await draft.fill(edited)
  await expect(openWA).toHaveAttribute('href', whatsapp + '?text=' + encodeURIComponent(edited))
  await expect(openEmail).toHaveAttribute(
    'href',
    email + '?subject=Project%20enquiry&body=' + encodeURIComponent(edited),
  )
  await button(p, 'Copy Enquiry').click()
  await expect(p.locator('body')).toHaveAttribute('data-copied', edited)
  await close(p)
  await checkLayout(p)
})
