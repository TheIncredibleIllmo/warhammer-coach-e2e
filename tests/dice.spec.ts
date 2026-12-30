import { expect, test } from '@playwright/test'
import { words } from './words'

const englishWord = /\b(the|your|you|with|that|when)\b/i

test('a weapon whose attacks are rolled teaches how many dice to roll', async ({ page }, info) => {
  const text = words(info)
  const main = page.getByRole('main')

  // A failed run may have left a saved place behind, and the retry has to start at the first step. 404 when there is none.
  expect([204, 404]).toContain((await page.request.delete('/api/lessons/shoot/place')).status())
  try {
    await page.goto('/lesson/shoot')
    await page.getByText(text.chooseOtherUnits, { exact: true }).click()
    await page
      .getByRole('combobox', { name: text.yourUnit, exact: true })
      .selectOption({ label: 'Iron Walker' })
    await page.getByRole('combobox', { name: text.weapon, exact: true }).selectOption({ label: 'Fire Spout' })
    await page.getByRole('combobox', { name: text.enemy, exact: true }).selectOption({ label: 'Line Squad' })
    await page.getByRole('button', { name: text.startWithThese, exact: true }).click()

    // May this unit shoot, and is the target allowed? Then the attack begins.
    const answers = main.getByRole('listitem').getByRole('button')
    for (const _ of [1, 2]) {
      await expect(page.getByText(text.help, { exact: true })).toBeVisible()
      await answers.first().click()
      await page.getByRole('button', { name: text.nextStep, exact: true }).click()
    }

    await expect(
      page.getByRole('heading', { level: 2, name: text.howManyAttacks, exact: true }),
    ).toBeVisible()
    await page.getByRole('button', { name: text.roll }).click()

    const tray = main.getByRole('status')
    const dice = tray.getByRole('listitem')
    await expect(dice).toHaveCount(1)
    const rolled = (await dice.first().getAttribute('aria-label')) ?? ''
    expect(rolled).toMatch(/^[1-6]$/)
    const count = rolled === '1' ? text.attack : text.attacks
    await expect(tray.getByText(new RegExp(`^${rolled} ${count}\\.$`))).toBeVisible()
    await expect(tray).not.toContainText(text.targetNeeded)
    if (text.lang === 'es-419') expect(await main.innerText()).not.toMatch(englishWord)

    await page.getByRole('button', { name: text.nextStep, exact: true }).click()

    await expect(page.getByRole('heading', { level: 2, name: text.countDice, exact: true })).toBeVisible()
    await main.getByRole('listitem').getByRole('button', { name: rolled, exact: true }).click()
    await expect(main.getByText(text.right, { exact: true })).toBeVisible()
    if (text.lang === 'es-419') expect(await main.innerText()).not.toMatch(englishWord)
  } finally {
    expect([204, 404]).toContain((await page.request.delete('/api/lessons/shoot/place')).status())
  }
})
