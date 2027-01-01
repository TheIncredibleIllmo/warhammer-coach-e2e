import { expect, test } from '@playwright/test'
import { words } from './words'

test('Iron Walker explains its abilities with an example', async ({ page }, info) => {
  const text = words(info)
  const TITLE = text.lang === 'es-419' ? 'Qué hacen sus habilidades' : 'What its abilities do'

  await page.goto('/units/iron-walker')
  const section = page.locator('section').filter({
    has: page.getByRole('heading', { name: TITLE }),
  })
  await expect(section.getByRole('heading', { level: 3, name: 'Deadly Demise 1', exact: true })).toBeVisible()
  await expect(section.getByRole('heading', { level: 3, name: 'TWIN-LINKED', exact: true })).toBeVisible()
  await expect(
    section.getByRole('heading', { level: 3, name: 'SUSTAINED HITS 1', exact: true }),
  ).toBeVisible()
  await expect(section).toContainText('Twin Cannon')
})
