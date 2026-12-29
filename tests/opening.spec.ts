import { test, expect } from '@playwright/test'

test.use({ reducedMotion: 'no-preference' })
test('centered opening types once without shifting project links', async ({ page }) => {
  await page.goto('/')
  const letters = page.locator('h1 .word > span')
  await expect(letters).toHaveCount(35)
  const buttons = page.locator('.hero-copy .actions')
  await page.evaluate(() => document.fonts.ready)
  const y = (await buttons.boundingBox())!.y
  await page.evaluate(() => {
    for (const a of document.getAnimations()) {
      if (a instanceof CSSAnimation && a.animationName === 'letter') {
        a.pause()
        a.currentTime = 980
      }
    }
  })
  const count = await page.locator('h1 .word > span:visible').count()
  expect(count).toBeGreaterThan(0)
  expect(count).toBeLessThan(35)
  await page.evaluate(() => document.getAnimations().forEach((a) => a.play()))
  await expect(page.locator('h1 .word > span:visible')).toHaveCount(35)
  expect((await buttons.boundingBox())!.y).toBeCloseTo(y, 0)
  const heading = (await page.locator('h1').boundingBox())!
  expect(heading.x + heading.width / 2).toBeCloseTo(page.viewportSize()!.width / 2, 0)
  await page.reload()
  await page.locator('h1').waitFor()
  await expect(page.locator('.intro')).toHaveCount(0)
  await page.mouse.move(100, 200)
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('.sculpture img, .sculpture canvas')].some(
          (el) => getComputedStyle(el).opacity === '1',
        ),
      ),
    )
    .toBe(true)
})
