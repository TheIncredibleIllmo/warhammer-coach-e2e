# warhammer-coach-e2e

Playwright tests that play Road to 1000 on the real API, UI and database. Commands: `README.md`. Design: [docs/frontend-design.md](https://github.com/TheIncredibleIllmo/warhammer-coach/blob/main/docs/frontend-design.md).

## Always

- This repo is public. Never add rules text, datasheets, photos, PDFs or Games Workshop art.
- Work in the shared folder: clone [warhammer-coach](https://github.com/TheIncredibleIllmo/warhammer-coach) and run `tools/setup.sh`. It holds the skills, the hooks, the design documents and the other repos.
- At most 3 parameters per function. Simple and readable beats clever.
- Few and important tests. Find elements by role and name, as a player would.
- They always run on a throwaway database, never on the player's progress.

## Pull requests

- `main` only changes through a pull request, and never push without the owner's yes.
- Auto-merge is on by default. It waits for the pipeline `warhammer-coach-e2e-cd`, for Claude's review (the `review` check), and for every conversation to be resolved.
- Fix every high and medium finding before you resolve its conversation. Only resolve one without a change when it is wrong, and say why. Answer low ones too: fix, or say why not.

## Code Review Rules

Report these as P1:

- Rules text, datasheets, photos, PDFs, Games Workshop art, secrets or personal data: the repo is public.
- Behaviour that changed without a test that would fail without it.
- A test that passes when the screen it covers is broken.
