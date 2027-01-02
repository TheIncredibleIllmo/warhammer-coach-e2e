import { expect, type Page, test } from '@playwright/test'
import { words } from './words'

/** The link may open either attack lesson. A retry, or a later test, must start at step 1. */
async function forgetPlaces({ page }: { page: Page }) {
  for (const id of ['shoot', 'fight']) {
    expect([204, 404]).toContain((await page.request.delete(`/api/lessons/${id}/place`)).status())
  }
}

test.beforeEach(forgetPlaces)
test.afterEach(forgetPlaces)

test('a player finds out who beats an enemy, and tries that attack', async ({ page }, info) => {
  const text = words(info)

  await page.goto('/units')
  await page.getByRole('link', { name: text.enemies, exact: true }).click()
  await expect(page).toHaveURL(/\/enemies$/)
  await page.getByRole('link', { name: text.practiceOpponent }).click()
  await expect(page).toHaveURL(/\/enemies\/practice$/)
  await expect(page.getByText(text.inventedArmy, { exact: true })).toBeVisible()

  const card = page.getByRole('article', { name: 'Harbor Crane', exact: true })
  // Closed at first: only the name and the best answer.
  await expect(card.getByText(text.bestAnswer)).toBeVisible()
  await expect(card.getByText(text.enemyWatchOut, { exact: true })).toBeHidden()
  await card.getByRole('heading', { name: 'Harbor Crane' }).click()
  await expect(card.getByText(text.enemyWatchOut, { exact: true })).toBeVisible()
  await expect(card.getByText(text.enemyAnswer, { exact: true })).toBeVisible()
  await card.getByRole('link', { name: text.tryAttack }).first().click()

  await expect(page).toHaveURL(/\/lesson\/(shoot|fight)\?.*target=/)
  const enemy = page.getByRole('region', { name: text.enemyHarborCrane, exact: true })
  await expect(enemy).toBeVisible()

  // Play the first step: answer and roll until its next button shows, as the player would.
  const forward = page.getByRole('button', { name: text.nextStep })
  const dice = page.getByRole('button', { name: text.roll })
  for (let tries = 0; tries < 10 && !(await forward.isVisible()); tries++) {
    if (await dice.isVisible()) await dice.click()
    else await page.getByRole('main').getByRole('listitem').getByRole('button').first().click()
  }
  await expect(page.getByText(text.firstStep)).toBeVisible()
  await expect(forward).toBeVisible()

  await page.reload()
  await expect(enemy).toBeVisible()
})
