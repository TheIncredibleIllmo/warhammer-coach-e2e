import { expect, type Page, test } from '@playwright/test'
import { words } from './words'

const list = `Tea time (190 Points)

Incursion (1,000 Points)

Test Boss (110 Points)
  • 1x Test Gun

Test Squad (80 Points)
  • 5x Test Gun`

async function showsPastedList(page: Page, text: ReturnType<typeof words>) {
  await expect(page.getByRole('heading', { name: 'Tea time', exact: true })).toBeVisible()
  await expect(page.getByText(text.pastedList, { exact: true })).toBeVisible()
  await expect(page.getByText(text.listPoints, { exact: true })).toBeVisible()
  for (const name of ['Test Boss', 'Test Squad']) {
    const unit = page.getByRole('listitem').filter({ hasText: name })
    await expect(unit.getByText(name, { exact: true })).toBeVisible()
    await expect(unit.getByText(text.noDatasheet, { exact: true })).toBeVisible()
  }
  await expect(page.getByText(text.noDatasheet, { exact: true })).toHaveCount(2)
  await expect(page.getByText(text.lessonsUsePractice, { exact: true })).toBeVisible()
}

test.beforeEach(async ({ request }) => {
  expect((await request.delete('/api/army/list')).ok()).toBeTruthy()
})

test.afterEach(async ({ request }) => {
  expect((await request.delete('/api/army/list')).ok()).toBeTruthy()
})

test('a pasted list is understood and survives a reload', async ({ page }, info) => {
  const text = words(info)
  await page.goto('/units')
  await page.getByRole('link', { name: text.changeList }).click()
  await expect(page.getByText(text.practiceArmy, { exact: true })).toBeVisible()
  await page.getByRole('textbox', { name: text.listLabel }).fill(list)
  await page.getByRole('button', { name: text.useList }).click()
  await showsPastedList(page, text)

  await page.reload()
  await showsPastedList(page, text)
  await page.getByRole('button', { name: text.stopList }).click()
  await expect(page.getByText(text.confirmStop, { exact: true })).toBeVisible()
  await showsPastedList(page, text)
  await page.getByRole('button', { name: text.yesStop }).click()
  await expect(page.getByText(text.practiceArmy, { exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Tea time', exact: true })).toHaveCount(0)
})

test('text that is not a list is refused', async ({ page }, info) => {
  const text = words(info)
  await page.goto('/list')
  await expect(page.getByText(text.practiceArmy, { exact: true })).toBeVisible()
  const input = page.getByRole('textbox', { name: text.listLabel })
  await input.fill('Dear diary')
  await page.getByRole('button', { name: text.useList }).click()
  await expect(page.getByText(text.noList, { exact: true })).toBeVisible()
  await expect(input).toHaveValue('Dear diary')
  await expect(page.getByText(text.practiceArmy, { exact: true })).toBeVisible()
})
