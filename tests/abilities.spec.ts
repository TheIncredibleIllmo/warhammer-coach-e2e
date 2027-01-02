import { expect, test } from '@playwright/test'
import { words } from './words'

test('Iron Walker explains its own abilities, and a weapon ability in a small window', async ({
  page,
}, info) => {
  const text = words(info)
  const TITLE = text.lang === 'es-419' ? 'Qué hacen sus habilidades' : 'What its abilities do'

  await page.goto('/units/iron-walker')
  const abilities = page.locator('section').filter({ has: page.getByRole('heading', { name: TITLE }) })
  await expect(
    abilities.getByRole('heading', { level: 3, name: 'Deadly Demise 1', exact: true }),
  ).toBeVisible()

  const spout = page.getByRole('article', { name: 'Fire Spout', exact: true })
  await expect(spout.getByText(text.usually).first()).toBeVisible()
  const opener = spout.getByRole('button', { name: 'TORRENT', exact: true })
  await opener.click()

  const small = page.getByRole('dialog', { name: 'TORRENT', exact: true })
  await expect(small).toBeVisible()
  await expect(small).toContainText('D6')
  await page.keyboard.press('Escape')
  await expect(small).toBeHidden()
  await expect(opener).toBeFocused()

  await opener.click()
  await small.getByRole('button', { name: text.close, exact: true }).click()
  await expect(small).toBeHidden()
  await expect(opener).toBeFocused()
})
