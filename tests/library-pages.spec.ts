import { expect, test } from '@playwright/test'
import { words } from './words'

test('without a library, both library pages open from the units page and say that they are empty', async ({
  page,
}, info) => {
  const text = words(info)

  for (const [title, empty] of [
    [text.detachments, text.noCodex],
    [text.battlefield, text.noMissions],
  ] as const) {
    await page.goto('/units')
    await page.getByRole('link', { name: title }).click()
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await expect(page.getByText(empty)).toBeVisible()
  }
})
