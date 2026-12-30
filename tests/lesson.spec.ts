import { expect, type Page, test } from '@playwright/test'
import { words } from './words'

type Words = ReturnType<typeof words>

/** Plays whatever the API sends: answers, rolls and goes on until the lesson is done. */
async function play(page: Page, { nextStep, finish, roll, firstStep, lessonDone, lang }: Words) {
  const main = page.getByRole('main')
  const forward = page.getByRole('button', { name: new RegExp(`^(${nextStep}|${finish})$`) })
  const dice = page.getByRole('button', { name: roll })
  const answer = main.getByRole('listitem').getByRole('button').first()
  const done = page.getByRole('heading', { level: 1, name: lessonDone })

  await expect(page.getByText(firstStep)).toBeVisible()
  while (!(await done.isVisible())) {
    if (await forward.isVisible()) {
      // The step is complete here. In Spanish no English sentence may be left on it.
      if (lang === 'es-419') expect(await main.innerText()).not.toMatch(/\b(the|your|you|with|that|when)\b/i)
      const finishing = (await forward.textContent()) === finish
      await forward.click()
      if (finishing) await expect(done).toBeVisible()
    } else if (await dice.isVisible()) await dice.click()
    else await answer.click()
  }
}

test('every lesson can be played to the end on the real API', async ({ page }, info) => {
  test.setTimeout(120_000)
  const text = words(info)
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', text.lang)
  const rows = page.getByRole('main').getByRole('listitem').getByRole('link')
  await expect(rows.first()).toBeVisible()
  const paths = await rows.evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''))
  expect(paths.length).toBeGreaterThan(9)

  for (const path of paths) {
    await page.goto(path)
    await play(page, text)
  }

  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: text.allDone })).toBeVisible()
})

test('the stratagems page explains when to use one', async ({ page }, info) => {
  await page.goto('/stratagems')
  await page.getByText('Command Re-roll', { exact: true }).click()
  await expect(page.getByText(words(info).moment)).toBeVisible()
})
