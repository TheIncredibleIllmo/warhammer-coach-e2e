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

test('a lesson goes on where the player stopped, also after a reload', async ({ page }, info) => {
  const text = words(info)
  // A failed run may have left a saved place behind, and the retry has to start at the first step. 404 when there is none.
  expect([204, 404]).toContain((await page.request.delete('/api/lessons/shoot/place')).status())
  await page.goto('/lesson/shoot')
  const next = page.getByRole('button', { name: text.nextStep, exact: true })
  const answers = page.getByRole('main').getByRole('listitem').getByRole('button')
  for (const _ of [1, 2, 3]) {
    await expect(page.getByText(text.help, { exact: true })).toBeVisible()
    await answers.first().click()
    await next.click()
  }
  await expect(page.getByText(text.fourthStep)).toBeVisible()
  await answers.first().click()
  const saved = page.waitForResponse(
    (r) => r.url().includes('/place') && r.request().postDataJSON().rolled.includes(3),
  )
  await page.getByRole('button', { name: text.roll }).click()
  expect((await saved).status()).toBe(204)
  const dice = await page.getByRole('main').getByRole('status').innerText()

  await page.reload()

  await expect(page.getByText(text.fourthStep)).toBeVisible()
  await expect(page.getByRole('main').getByRole('status')).toHaveText(dice, { useInnerText: true })
  await page.goto('/')
  const savedLesson = page
    .getByRole('listitem')
    .getByRole('link')
    .filter({ has: page.getByText(text.fourthStep) })
  await expect(savedLesson).toBeVisible()
  await savedLesson.click()

  await expect(page.getByText(text.fourthStep)).toBeVisible()
  await page.getByRole('button', { name: text.startOver }).click()
  await expect(page.getByText(text.firstStep)).toBeVisible()
})

test('a unit shows what its weapons do', async ({ page }, info) => {
  const text = words(info)
  await page.goto('/')
  await page.getByRole('link', { name: text.units }).click()
  await page.getByRole('link', { name: /Iron Walker/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Iron Walker' })).toBeVisible()
  await expect(page.getByText(text.against).first()).toBeVisible()
})

test('the stratagems page explains when to use one', async ({ page }, info) => {
  await page.goto('/stratagems')
  await page.getByText('Command Re-roll', { exact: true }).click()
  await expect(page.getByText(words(info).moment)).toBeVisible()
})
