# Testing and acceptance

## Existing implementation baseline (previously recorded)

Remote `main` previously recorded 12 Node domain tests and 5 Python static tests, and a build with 8 PWA assets. Fresh baseline before this source batch also passed. Current working data/learning-core batch passes 28 Node domain tests and 5 Python static tests; `npm run build` passes and emits 8 PWA assets. This is local workspace verification; it is not yet a GitHub Actions result.

## Target product acceptance

`docs/engineering/ACCEPTANCE_TESTS.md` is the planned test matrix for the approved target. It is not evidence of implementation or test success. Add the command, browser/device, expected and actual outcome, pass/fail, and issue for each executed case.

## Android manual acceptance

After verified deployment, the product owner should test installation/start/offline; all four navigation routes; 320–430px readability and keyboard; import v1/v2 and data persistence; nine redesigned interactions plus short-answer/diagram compatibility; timers/pausing/background recovery; session summary and targeted practice; library search/edit/delete/history; progress and settings; backup/restore/data deletion; offline update behavior. Do not mark physical tests passed until the owner reports results.

## Fresh baseline in documentation milestone

- `npm test` — PASS, exit 0. `node --check` passed for `app.js`, `model.js`, `storage.js`; all 12 Node domain tests passed; all 5 Python static checks passed.
- `npm run build` — PASS, exit 0. Build copied 8 static PWA files to `dist/`.
- Live deployed-page check — at 1212×799 CSS px, active review measured `.app` 1100px and `.page`/review card 760px; brand/footer/bottom nav remained. This reproduces the desktop-like/ordinary-shell issue and diagnoses shared shell/width constraints. It is not verification of the target redesign or mobile viewport matrix.
- FSRS feasibility — shell `curl` to npm registry failed connecting to proxy port 8080; metadata query stalled. GitHub source metadata was inspected only. No dependency was installed and no FSRS integration was built.

## Data and learning-core batch (current working branch)

`npm test` passed 28 Node tests and 5 Python static checks. New cases cover schema v2 for all nine approved interaction types; v2 normalized compatibility projections; repeated import duplicate detection; conflict identity/schedule preservation; invalid option references and cyclic sequences; command/word-bank consistency; input size limits; text that looks like HTML remaining data; and unrelated ID collision protection. `npm run build` passed, copying 8 static PWA files. Database v3/migration, browser UI for v2 imports, and mobile interaction acceptance are not covered yet.


Latest verification: `npm test` — PASS (28 Node tests, 5 Python static checks, syntax checks); `npm run build` — PASS (8 static PWA assets copied). Added deterministic tests for adaptive timer defaults/overrides, knowledge-state thresholds, additional-practice exclusion, tiered session ordering/interleaving/scope, essential vs optional point grading, critical misconceptions, guessed MCQ answers, partial/wrong objective responses, fill/sequence/matching, and timer-expiry omissions. The database migration remains static-only until an IndexedDB-capable browser can run the upgrade fixture.
