# Status

Updated: 2026-12-22

## Current stage

Implementation batch 1 (documentation/baseline) is complete. Batch 2 (schema/data foundation) is in progress; deterministic assessment, timer defaults, knowledge state and tiered session selection primitives are now covered on working branch `codex/recall-product-spec`; documentation commit is `29d6f171287f77445f388b956c8741649dc4cd8c`. Local workspace has no `.git`, so current source edits are not yet committed/pushed.

## Existing behavior and working changes

Remote `main` foundation: schema v1, IndexedDB v2, four-view navigation, current 11 interaction templates, SM-2-style scheduler, local backup/restore, static Pages. Current work adds bounded v2 data validation, stable IDs, compatibility projections, structured interaction data, deterministic assessment/session/strength/timer primitives, additive DB v3 indexes and a v2 example fixture. UI integration and browser migration verification remain outstanding.

## Verification

- Baseline before app edits: `npm test` passed 12 Node tests + 5 Python static checks; `npm run build` passed (8 static PWA assets).
- Current data/learning batch: `npm test` passed 28 Node tests + 5 Python static checks and syntax checks; `npm run build` passed (8 files). Covers v1 regression, all nine v2 redesigned types, stable IDs, duplicate/conflict preservation, bad references/cycles, input bounds, markup-as-data and ID collisions.
- Live deployed layout measured at 1212×799: `.app` 1100px and `.page`/review card 760px; ordinary header/footer/nav remain during review. This reproduces the wide/non-immersive issue. Target layout not implemented or verified.
- Target acceptance and physical Android: not yet performed. Prior physical feasibility belongs to the earlier shell.

## Next

Finish data foundation by exercising a populated v2 IndexedDB migration and transaction paths in a browser when available; then wire assessment evidence into review persistence. Continue with the mobile shell, session flow and interaction UI while FSRS remains blocked by registry access. Scheduler integration is separately blocked by npm registry access.

## Blockers and limitations

- Npm registry unavailable because the environment cannot connect to proxy port 8080. `ts-fsrs` GitHub source v6.0.1/MIT/browser ESM was inspected, but registry publication/install/tarball/bundle/build cannot be verified. Keep current scheduler and proceed with non-scheduler work; don't claim FSRS. Resume scheduler feasibility when registry access is available.
- Local workspace has no `.git`; repo access/push via GitHub integration is available. Preserve `main` and use a safe branch/commit workflow if connector supports it.
- Current main source max widths conflict with target ~480px. Live diagnosis is complete; code fix and mobile viewport matrix remain pending.
- New design has not been verified in browser or on Android. Prior Android feasibility applied to the earlier shell only.

