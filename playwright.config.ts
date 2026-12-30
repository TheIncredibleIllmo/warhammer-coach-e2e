import { defineConfig, devices } from '@playwright/test'

/** Runs against the real app. `tools/stack.sh e2e` in the shared repo starts it with an empty database. */
export default defineConfig({
  testDir: 'tests',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]],
  use: {
    baseURL: process.env.UI_URL ?? 'http://localhost:5173',
    trace: 'on-first-retry',
    ...devices['Desktop Chrome'],
  },
  // The app starts in the language of the browser.
  projects: [
    { name: 'english', use: { locale: 'en-US' } },
    { name: 'spanish', use: { locale: 'es-MX' } },
  ],
})
