import { expect, test } from '@playwright/test'
import { words } from './words'

test('a drill against the real API saves progress', async ({ page }, info) => {
  const { woundRolls, rule, practice } = words(info)
  await page.goto('/practice')
  const xp = async () => Number((await page.getByText(/\d+ XP/).textContent())?.match(/(\d+) XP/)?.[1])
  const before = await xp()

  await page.getByRole('link', { name: woundRolls }).click()
  await page.getByRole('button', { name: '4+' }).click()
  await expect(page.getByText(rule)).toBeVisible()

  await page.getByRole('link', { name: practice }).click()
  await expect.poll(xp).toBeGreaterThan(before)
})
