import { expect, test } from '@playwright/test'
import { words } from './words'

test('a player finds out who beats an enemy, and tries that attack', async ({ page }, info) => {
  const text = words(info)

  await page.goto('/units')
  await page.getByRole('link', { name: text.enemies, exact: true }).click()
  await expect(page).toHaveURL(/\/enemies$/)
  await page.getByRole('link', { name: text.practiceOpponent }).click()
  await expect(page).toHaveURL(/\/enemies\/practice$/)
  await expect(page.getByText(text.inventedArmy, { exact: true })).toBeVisible()

  const card = page.getByRole('article', { name: 'Harbor Crane', exact: true })
  await expect(card.getByText(text.enemyWatchOut, { exact: true })).toBeVisible()
  await expect(card.getByText(text.enemyAnswer, { exact: true })).toBeVisible()
  await card.getByRole('link', { name: text.tryAttack }).first().click()

  await expect(page).toHaveURL(/\/lesson\//)
  const enemy = page.getByRole('region', { name: text.enemyHarborCrane, exact: true })
  await expect(enemy).toBeVisible()

  await page.reload()
  await expect(enemy).toBeVisible()
})
