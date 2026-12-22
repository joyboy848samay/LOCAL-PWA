# Status

Updated: 2026-12-22

## Current stage

Engineering verification is in progress on `codex/recall-product-spec`. Latest pushed commit is `579baae8332d1c2af509ebe0353eabd7862a1ebc`; local verification fixes and the branch-only Playwright/FSRS workflow are not yet pushed. The workspace has no `.git`, so remote updates use the GitHub integration.

## Existing behavior and working changes

Remote `main` foundation: schema v1, IndexedDB v2, four-view navigation, current 11 interaction templates, SM-2-style scheduler, local backup/restore, static Pages. Current work adds bounded v2 data validation, stable IDs, compatibility projections, structured interaction data, deterministic assessment/session/strength/timer primitives, additive DB v3 indexes and a v2 example fixture. The current branch now wires the common review flow, point assessment, explicit rating/Next step, full-screen session shell, pause/resume, timers, summary, all nine primary interaction templates, hierarchical library, selected import preview and settings. Browser migration/runtime verification and several detailed analytics/screen requirements remain outstanding.

## Verification

- Baseline before app edits: `npm test` passed 12 Node tests + 5 Python static checks; `npm run build` passed (8 static PWA assets).
- Current local verification run: `npm test` passed 30 Node tests + 6 Python static checks; `npm run build` passed (9 files). A cloud Chromium session imported the 9-card v2 example and exercised all nine interactions, session reload/resume, and immersive navigation. It found two interaction feedback defects (MCQ array assessment and match count); both have local fixes and regression assertions. Full automated browser coverage is being added for migration, backup/restore, offline and viewport sweeps.
- Live deployed layout measured at 1212×799: `.app` 1100px and `.page`/review card 760px; ordinary header/footer/nav remain during review. This reproduces the wide/non-immersive issue. Target layout not implemented or verified.
- Target acceptance and physical Android: not yet performed. Prior physical feasibility belongs to the earlier shell.

## Next

Next exact task: push the local verification-only changes and branch Actions workflow, inspect its runner result, fix only defects reproduced by that run, then update TESTING/STATUS with actual evidence. Do not deploy the branch to production.

## Blockers and limitations

- Local npm registry requests fail with `Operation not permitted`; only the new GitHub Actions install step can establish runner npm access. `ts-fsrs@6.0.1` source metadata confirms MIT, Node >=24, ESM exports, and FSRS-7 support; actual npm/browser load is pending Actions.
- Local workspace has no `.git`; repo access/push via GitHub integration is available. Preserve `main` and use a safe branch/commit workflow if connector supports it.
- The environment-issued HTTP preview portal exists at port 3000, but its HTTPS URL redirected the cloud browser to ChatGPT sign-in; it is not yet a verified user-accessible preview link.
- Physical Android acceptance for this redesigned app has not been performed. See `docs/engineering/ANDROID_ACCEPTANCE.md`.

