# End to end tests

Playwright tests that play Road to 1000 on the real API, UI and database. Design: [docs/frontend-design.md](https://github.com/TheIncredibleIllmo/warhammer-coach/blob/main/docs/frontend-design.md).

In the shared folder: `tools/stack.sh e2e`. It starts the app with an empty database, runs the tests and stops it.

```bash
npm install
npx playwright install chromium   # once
npm run check                     # lint and types
```

The pipeline does the same on the build agent with `run-on-agent.sh`: for each pull request here, and after each merge in the API or the UI.

> Unofficial fan project, not affiliated with Games Workshop.
