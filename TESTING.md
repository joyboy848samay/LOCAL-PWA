# Testing and acceptance

## Latest local engineering verification

- `npm test` — PASS, exit 0: syntax checks, 30 Node tests, 6 Python static tests.
- `npm run build` — PASS, exit 0: copied 9 static PWA assets to `dist/`.
- Tests cover v1/v2 import validation, concept/card conflict safety, substantive edit policy, structured interaction references, backup compatibility, timer defaults, knowledge-state thresholds, priority-tier session selection, subjective/objective scoring, partial responses and expiration omissions.
- Static checks cover project-relative PWA paths, IndexedDB v3/index declarations, safe text rendering, Pages workflow, session setup, immersive shell, mobile width cap, reduced motion, overflow prevention and Progress screen structure.
- The Progress screen now reports period review count, concepts revised, recorded recall time, a compact activity chart, current library totals, per-domain New/Developing/Strong/Weak counts and frequently forgotten points. These totals are derived from local review history; they are not a retention guarantee.

These checks ran locally on the development workspace. They are not a GitHub Actions result. Branch `codex/recall-product-spec` has no workflow run because the existing Pages workflow is configured for pushes to `main` only. No changes have been deployed.

## Verification still pending

The test environment denied local preview socket binding. Therefore no runtime browser test, mobile viewport matrix (320/360/390/430px), keyboard test, actual IndexedDB v2→v3 migration, transaction-abort test, offline update test, card touch test, session recovery test or physical Android acceptance has been completed for the redesign. The live deployed `main` was previously measured at 1212×799; the review used 760px content and retained the normal shell. That diagnosis is not validation of the branch changes.

FSRS package feasibility remains blocked by the npm registry proxy failure. The current scheduler remains the existing SM-2-style algorithm and is not called FSRS.

## Target product acceptance

`docs/engineering/ACCEPTANCE_TESTS.md` is a planned test matrix, not evidence of success. Record exact browser/device, actions, expected/actual outcome, pass/fail and issue for each executed case.

## Android manual acceptance

After a verified deployment, the product owner should test install/start/offline; four navigation routes; 320–430px readability and keyboard; v1/v2 import; persistence; each approved interaction; deferred legacy compatibility; timers/background recovery; session summary; library/search/edit/delete/history; progress/settings; backup/restore/deletion; and offline update behavior. Do not mark physical tests passed until the owner reports results.
