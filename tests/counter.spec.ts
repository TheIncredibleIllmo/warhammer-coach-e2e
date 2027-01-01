import { expect, type Page, test } from '@playwright/test'
import { words } from './words'

const place = '/api/lessons/play-turn/place'

async function forgetPlace({ page }: { page: Page }) {
  expect([204, 404]).toContain((await page.request.delete(place)).status())
}

test.describe(() => {
  test.beforeEach(forgetPlace)
  test.afterEach(forgetPlace)

  test('the step counter does not tell how the charge ends', async ({ page }, info) => {
    const text = words(info)
    const main = page.getByRole('main')
    const next = main.getByRole('button', { name: text.nextStep, exact: true })
    const finish = main.getByRole('button', { name: text.finish, exact: true })
    const dice = main.getByRole('button', { name: text.roll })
    const answer = main.getByRole('listitem').getByRole('button').first()

    await page.goto('/lesson/play-turn')
    await expect(main.getByText(text.stepAtMost(1), { exact: true })).toBeVisible()

    let step = 1
    while (!(await finish.isVisible())) {
      const canGoNext = await next.isVisible()
      let action = answer
      if (canGoNext) {
        expect(step).toBeLessThan(13)
        await expect(main.getByText(text.stepAtMost(step), { exact: true })).toBeVisible()
        action = next
      } else if (await dice.isVisible()) {
        action = dice
      }

      // Let the save finish so it cannot restore the place after cleanup deletes it.
      await Promise.all([
        page.waitForResponse(
          (response) => response.request().method() === 'PUT' && response.url().endsWith(place),
        ),
        action.click(),
      ])
      if (canGoNext) step++
    }

    await expect(main.getByText(text.lastStep(step), { exact: true })).toBeVisible()
  })
})

test('a unit that is not in the army leads back to the list', async ({ page }, info) => {
  const text = words(info)
  const main = page.getByRole('main')

  await page.goto('/units/nobody')
  await expect(main.getByRole('alert').getByText(text.unitMissing, { exact: true })).toBeVisible()
  await expect(main.getByRole('button', { name: text.tryAgain, exact: true })).toHaveCount(0)

  await main.getByRole('link', { name: text.allUnits, exact: true }).click()
  await expect(page).toHaveURL('/units')
  await expect(main.getByRole('link', { name: /^Iron Walker\b/ })).toBeVisible()
})
