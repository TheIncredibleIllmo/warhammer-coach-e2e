import { expect, test } from '@playwright/test'
import { words } from './words'

const practiceUnits = ['Line Squad', 'Shield Squad', 'Flame Squad', 'Iron Walker', 'Champion']

test('the plan gives each practice unit one job and answers four checks', async ({ page }, info) => {
  const text = words(info)
  const main = page.getByRole('main')

  await page.goto('/units')
  await page.getByRole('link', { name: text.howToPlay, exact: true }).click()

  await expect(page).toHaveURL('/plan')
  await expect(page.getByRole('heading', { level: 1, name: text.planTitle, exact: true })).toBeVisible()
  await expect(page.getByText(text.practiceArmy, { exact: true })).toBeVisible()
  await expect(page.getByText(text.planPractice)).toBeVisible()

  const jobsSection = main.locator('section').filter({
    has: page.getByRole('heading', { level: 2, name: text.jobsTitle, exact: true }),
  })
  const jobs = jobsSection.getByRole('listitem')
  await expect(jobs).toHaveCount(practiceUnits.length)
  for (const name of practiceUnits) {
    await expect(jobs.filter({ has: page.getByRole('link', { name, exact: true }) })).toHaveCount(1)
  }

  const checksSection = main.locator('section').filter({
    has: page.getByRole('heading', { level: 2, name: text.checksTitle, exact: true }),
  })
  const checks = checksSection.getByRole('listitem')
  await expect(checks).toHaveCount(4)
  const status = new RegExp(`^[✓!]\\s*(${text.ready}|${text.watchOut})$`)
  for (let i = 0; i < 4; i++) {
    await expect(checks.nth(i).getByText(status)).toHaveCount(1)
  }

  if (text.lang === 'es-419') {
    expect(await main.innerText()).not.toMatch(/\b(the|your|you|with|that|when)\b/i)
  }

  await jobsSection.getByRole('link', { name: 'Iron Walker', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Iron Walker' })).toBeVisible()
})
