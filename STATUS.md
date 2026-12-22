# Status

Updated: 2026-12-22

## Current stage

Implementation is in progress on `codex/recall-product-spec`. Latest pushed commit is `e311c7d30cb48b6a16f051f269df9fa4f0f124f1`; local card interaction/library/import/settings/progress changes are not yet pushed. The workspace has no `.git`, so remote updates use the GitHub integration.

## Existing behavior and working changes

Remote `main` foundation: schema v1, IndexedDB v2, four-view navigation, current 11 interaction templates, SM-2-style scheduler, local backup/restore, static Pages. Current work adds bounded v2 data validation, stable IDs, compatibility projections, structured interaction data, deterministic assessment/session/strength/timer primitives, additive DB v3 indexes and a v2 example fixture. The current branch now wires the common review flow, point assessment, explicit rating/Next step, full-screen session shell, pause/resume, timers, summary, all nine primary interaction templates, hierarchical library, selected import preview and settings. Browser migration/runtime verification and several detailed analytics/screen requirements remain outstanding.

## Verification

- Baseline before app edits: `npm test` passed 12 Node tests + 5 Python static checks; `npm run build` passed (8 static PWA assets).
- Current data/UI batch: latest `npm test` passed 30 Node tests + 6 Python static checks and syntax checks; latest `npm run build` passed (9 files). Covers v1 regression, all nine v2 redesigned types, stable IDs, duplicate/conflict preservation, bad references/cycles, input bounds, markup-as-data, ID collisions, assessment, timer and queue behavior. Progress UI additions are included in the latest local source but are not runtime tested.
- Live deployed layout measured at 1212×799: `.app` 1100px and `.page`/review card 760px; ordinary header/footer/nav remain during review. This reproduces the wide/non-immersive issue. Target layout not implemented or verified.
- Target acceptance and physical Android: not yet performed. Prior physical feasibility belongs to the earlier shell.

## Next

Next exact task: finish remaining progress/session-history and import/library edge cases, then complete visual/runtime validation when a browser preview is available. Keep browser migration and viewport verification pending because local preview is blocked, and preserve SM-2 while FSRS package installation remains blocked. Scheduler integration is separately blocked by npm registry access.

## Blockers and limitations

- Npm registry unavailable because the environment cannot connect to proxy port 8080. `ts-fsrs` GitHub source v6.0.1/MIT/browser ESM was inspected, but registry publication/install/tarball/bundle/build cannot be verified. Keep current scheduler and proceed with non-scheduler work; don't claim FSRS. Resume scheduler feasibility when registry access is available.
- Local workspace has no `.git`; repo access/push via GitHub integration is available. Preserve `main` and use a safe branch/commit workflow if connector supports it.
- Live main has the documented wide layout; the working branch now applies a 480px mobile shell, but it has not been browser-tested.
- Development branch has not been tested in a runtime browser or on Android. Prior Android feasibility applied to the earlier shell only.

