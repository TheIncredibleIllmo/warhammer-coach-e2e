import { expect, test } from '@playwright/test'

test('the player changes the language, and this device remembers it', async ({ page }) => {
  await page.goto('/player')
  await page.getByRole('radio', { name: 'Español (Latinoamérica)' }).check()
  await expect(page.getByRole('heading', { level: 1, name: 'Ajustes' })).toBeVisible()

  await page.goto('/')
  await expect(page.getByRole('link', { name: /Cómo funciona un turno/ }).first()).toBeVisible()

  await page.goto('/player')
  await page.getByRole('radio', { name: 'English (USA)' }).check()
  await page.getByRole('link', { name: 'Learn' }).click()
  await expect(page.getByRole('link', { name: /How a turn works/ }).first()).toBeVisible()
})
