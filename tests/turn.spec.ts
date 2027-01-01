import { expect, test } from '@playwright/test'
import { words } from './words'

const place = '/api/lessons/play-turn/place'

// Also when the test fails, so the next one starts the turn from the beginning.
test.afterEach(async ({ page }) => {
  expect([204, 404]).toContain((await page.request.delete(place)).status())
})

test('the drawing measures what the step asks, before the player answers', async ({ page }, info) => {
  const text = words(info)
  const main = page.getByRole('main')
  const strip = main.getByRole('img', { name: text.strip })
  const number = async (label: string) => {
    const shown = main.locator('dl > div').filter({ has: page.locator('dt', { hasText: label }) })
    return (await shown.locator('dd').first().innerText()).replace('"', '')
  }

  expect([204, 404]).toContain((await page.request.delete(place)).status())
  await page.goto('/lesson/play-turn')
  const toEnemy = await number(text.toEnemy)
  await expect(strip).toHaveAccessibleName(text.measured(toEnemy))

  // The next step is about the other unit, so the line moves to it at once.
  await main.getByRole('button', { name: text.nextStep, exact: true }).click()
  const toObjective = await number(text.toObjective)
  await expect(strip).toHaveAccessibleName(text.measured(toObjective))

  const saved = page.waitForResponse((r) => r.request().method() === 'PUT' && r.url().endsWith(place))
  await main.getByRole('button', { name: text.normalMove, exact: true }).click()
  await saved
  // The unit stands on the objective now: nothing is left to measure, and the old place is explained.
  await expect(strip).not.toHaveAccessibleName(text.measured('\\d+'))
  await expect(main.getByText(text.stoodHere, { exact: true })).toBeVisible()
})
