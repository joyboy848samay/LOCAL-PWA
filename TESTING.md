# Testing and acceptance

## Latest local engineering verification

- `npm test` — PASS, exit 0: syntax checks, 30 Node tests, 6 Python static tests. This run includes the MCQ raw-array regression and matching live-counter static assertions.
- `npm run build` — PASS, exit 0: copied 9 static PWA assets to `dist/`.
- Tests cover v1/v2 import validation, concept/card conflict safety, substantive edit policy, structured interaction references, backup compatibility, timer defaults, knowledge-state thresholds, priority-tier session selection, subjective/objective scoring, partial responses and expiration omissions.
- Static checks cover project-relative PWA paths, IndexedDB v3/index declarations, safe text rendering, Pages workflow, session setup, immersive shell, mobile width cap, reduced motion, overflow prevention and Progress screen structure.
- The Progress screen now reports period review count, concepts revised, recorded recall time, a compact activity chart, current library totals, per-domain New/Developing/Strong/Weak counts and frequently forgotten points. These totals are derived from local review history; they are not a retention guarantee.

The branch-only `engineering-verify.yml` runs on `codex/recall-product-spec` and has no Pages deployment step. GitHub Actions run [51004310070](https://github.com/joyboy848samay/LOCAL-PWA/actions/runs/51004310070) confirmed npm registry installation of Playwright 1.66.1 and `ts-fsrs` 6.0.1, Chromium setup, syntax checks, model tests, static tests and production build. Its Playwright run passed real IndexedDB v2→v3 migration and reached the import/session flow, then exposed harness timing/state issues before completing. Latest run [51008605779](https://github.com/joyboy848samay/LOCAL-PWA/actions/runs/51008605779) also passed the pre-browser steps and migration; the card-loop assertion still fails. No changes have been deployed.

## Browser observations in the cloud workspace

Using Chromium with a local static HTTP server at `http://127.0.0.1:3000/`:

- Imported the documented v2 sample through the file picker: 1 concept, 9 cards, zero conflicts.
- Exercised Conceptual Recall, Command, single/multiple MCQ, fill-in-the-blank, sequence, matching, scenario, and artifact feedback. All were reachable and their sample responses could be assessed. Correct single-choice MCQ initially displayed 0 correct/1 missed; matching displayed a stale zero live pair count. Both defects are recorded in `docs/engineering/ISSUES.md` and fixed locally. The isolated fresh-origin MCQ case then showed 1 correct/0 missed and Hard for a correct guess; the matching count incremented after one connection.
- Reloading during the sample session returned to Home with a saved session; Resume reopened the next card. The immersive review surface hid ordinary navigation.

These were interactive Chromium observations, not the complete repeatable suite. The Actions suite has verified migration and import preview/duplicate flow and reached revision recovery, but the nine-card automated loop is not yet reliable. Backup/restore, offline operation, and full viewport checks are pending a successful complete run. Mobile keyboard handling remains unverified. The environment's HTTPS preview portal redirected to the ChatGPT sign-in page, so it is not a verified user-accessible preview.

## Verification still pending

Seeded IndexedDB v2→v3 migration is now verified in GitHub Actions and preserves a concept, card, review, session and setting. Actions install confirms npm access. The browser harness checks 320/360/390/430px overflow before it reaches its current failure point; no complete sweep result is claimed. Transaction-abort behavior, backup/restore, offline launch and physical Android acceptance remain unverified. The live deployed `main` was previously measured at 1212×799; that diagnosis is not validation of branch changes.

Local shell access to npm registry URLs failed with `Operation not permitted`. GitHub Actions access is verified by successful installation of Playwright 1.66.1 and `ts-fsrs@6.0.1`. The browser ESM scheduler smoke test has not run because the browser suite fails earlier. The existing SM-2-style scheduler remains in use and is not called FSRS.

The latest verified development branch head is `19d912722dc0648ac88794f9a1a5ed2fb0de2e67`. It contains the branch-only workflow and a fix restoring the `clearAllData` export required by the app's imports. Production `main` and Pages remain untouched.

## Target product acceptance

`docs/engineering/ACCEPTANCE_TESTS.md` is a planned test matrix, not evidence of success. Record exact browser/device, actions, expected/actual outcome, pass/fail and issue for each executed case.

## Android manual acceptance

After a verified deployment, the product owner should test install/start/offline; four navigation routes; 320–430px readability and keyboard; v1/v2 import; persistence; each approved interaction; deferred legacy compatibility; timers/background recovery; session summary; library/search/edit/delete/history; progress/settings; backup/restore/deletion; and offline update behavior. Do not mark physical tests passed until the owner reports results.
