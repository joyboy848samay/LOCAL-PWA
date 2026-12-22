# Status

Updated: 2026-12-22

## Current stage

Engineering verification is in progress on `codex/recall-product-spec`. Latest pushed commit is `19d912722dc0648ac88794f9a1a5ed2fb0de2e67`. Production `main` was not changed. The workspace has no `.git`, so remote updates use the GitHub integration.

## Existing behavior and working changes

Remote `main` foundation: schema v1, IndexedDB v2, four-view navigation, current 11 interaction templates, SM-2-style scheduler, local backup/restore, static Pages. Current work adds bounded v2 data validation, stable IDs, compatibility projections, structured interaction data, deterministic assessment/session/strength/timer primitives, additive DB v3 indexes and a v2 example fixture. The current branch now wires the common review flow, point assessment, explicit rating/Next step, full-screen session shell, pause/resume, timers, summary, all nine primary interaction templates, hierarchical library, selected import preview and settings. Browser migration/runtime verification and several detailed analytics/screen requirements remain outstanding.

## Verification

- Baseline before app edits: `npm test` passed 12 Node tests + 5 Python static checks; `npm run build` passed (8 static PWA assets).
- Local verification: `npm test` passed 30 Node tests + 6 Python static checks; `npm run build` passed (9 files). Interactive Chromium exercised all nine interactions and found MCQ array-assessment and matching-counter defects; both are fixed and regression assertions pass.
- GitHub Actions runs verified npm registry installation of Playwright 1.66.1 and `ts-fsrs@6.0.1`, Chromium installation, syntax checks, Node/Python tests and build. Run `51008605779` also passed real IndexedDB v2→v3 migration and preservation checks. The browser harness then fails in its response/rating loop; no complete browser suite pass is claimed.
- Live deployed layout measured at 1212×799: `.app` 1100px and `.page`/review card 760px; ordinary header/footer/nav remain during review. This reproduces the wide/non-immersive issue. Target layout not implemented or verified.
- Target acceptance and physical Android: not yet performed. Prior physical feasibility belongs to the earlier shell.

## Next

Next exact task: diagnose why the Playwright card loop sees the next rendered question while its saved session snapshot still identifies the prior response; make the harness wait on persisted session advancement and run it through backup/restore, offline and FSRS browser ESM checks. Do not deploy the branch to production.

## Blockers and limitations

- Local npm registry requests fail with `Operation not permitted`; GitHub Actions npm access is verified. `ts-fsrs@6.0.1` installed successfully, but its browser ESM smoke test is not reached until the preceding Playwright loop passes.
- Local workspace has no `.git`; repo access/push via GitHub integration is available. Preserve `main` and use a safe branch/commit workflow if connector supports it.
- The environment-issued HTTPS preview portal redirected to ChatGPT sign-in and is not a verified user-accessible preview. A separate GitHub Pages site/repository is the proposed safe preview route; it has not been provisioned.
- Physical Android acceptance for this redesigned app has not been performed. See `docs/engineering/ANDROID_ACCEPTANCE.md`.

