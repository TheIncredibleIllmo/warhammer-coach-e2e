import { expect, type Page, test } from '@playwright/test'
import { words } from './words'

test.use({ viewport: { width: 390, height: 844 } })

const pages = [
  '/',
  '/practice',
  '/train',
  '/stratagems',
  '/player',
  '/units',
  '/units/iron-walker',
  '/enemies',
  '/enemies/practice',
  '/list',
  '/plan',
  '/detachments',
  '/battlefield',
]

async function checkFitsPhone(page: Page, path: string) {
  await page.goto(path)
  const main = page.getByRole('main')
  await expect(main).toBeVisible()
  await expect(page.getByRole('status')).toHaveCount(0)
  await expect.poll(async () => (await main.innerText()).trim().length).toBeGreaterThan(0)

  await expect
    .poll(
      () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth),
      { message: `${path} scrolls sideways` },
    )
    .toBeLessThanOrEqual(0)

  const overflowing = await page.evaluate(() => {
    const width = document.documentElement.clientWidth
    const controls = document.querySelectorAll(
      'main a, main button, nav a, nav button, [role="navigation"] a, [role="navigation"] button',
    )
    return [...controls]
      .filter((el) => {
        const rect = el.getBoundingClientRect()
        return rect.width > 0 && rect.height > 0 && (rect.left < 0 || rect.right > width)
      })
      .map((el) => {
        const rect = el.getBoundingClientRect()
        const name = (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 60)
        return `${name} (left ${Math.round(rect.left)}, right ${Math.round(rect.right)} of ${width})`
      })
  })

  expect(overflowing, `${path} has elements outside the screen`).toEqual([])
}

test('every page fits a phone without sideways scrolling', async ({ page }, info) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', words(info).lang)
  const rows = page.getByRole('main').getByRole('listitem').getByRole('link')
  await expect(rows.first()).toBeVisible()
  const lessonPaths = await rows.evaluateAll((links) =>
    links.map((link) => link.getAttribute('href') ?? '').filter(Boolean),
  )

  for (const path of new Set([...pages, ...lessonPaths])) {
    await checkFitsPhone(page, path)
  }
})
