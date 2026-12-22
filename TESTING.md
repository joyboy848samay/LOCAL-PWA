# Testing and acceptance

## Latest local engineering verification

- `npm test` — PASS, exit 0: syntax checks, 30 Node tests, 6 Python static tests. This run includes the MCQ raw-array regression and matching live-counter static assertions.
- `npm run build` — PASS, exit 0: copied 9 static PWA assets to `dist/`.
- Tests cover v1/v2 import validation, concept/card conflict safety, substantive edit policy, structured interaction references, backup compatibility, timer defaults, knowledge-state thresholds, priority-tier session selection, subjective/objective scoring, partial responses and expiration omissions.
- Static checks cover project-relative PWA paths, IndexedDB v3/index declarations, safe text rendering, Pages workflow, session setup, immersive shell, mobile width cap, reduced motion, overflow prevention and Progress screen structure.
- The Progress screen now reports period review count, concepts revised, recorded recall time, a compact activity chart, current library totals, per-domain New/Developing/Strong/Weak counts and frequently forgotten points. These totals are derived from local review history; they are not a retention guarantee.

The existing `main` Pages workflow has actual successful GitHub Actions runs, but those runs only executed Node/Python tests and the static build; they did not install packages or run a browser. A branch-only `engineering-verify.yml` and Playwright suite are prepared to prove Actions npm access and run browser checks without deploying. Its run is pending the next development-branch push. No changes have been deployed.

## Browser observations in the cloud workspace

Using Chromium with a local static HTTP server at `http://127.0.0.1:3000/`:

- Imported the documented v2 sample through the file picker: 1 concept, 9 cards, zero conflicts.
- Exercised Conceptual Recall, Command, single/multiple MCQ, fill-in-the-blank, sequence, matching, scenario, and artifact feedback. All were reachable and their sample responses could be assessed. Correct single-choice MCQ initially displayed 0 correct/1 missed; matching displayed a stale zero live pair count. Both defects are recorded in `docs/engineering/ISSUES.md` and fixed locally. The isolated fresh-origin MCQ case then showed 1 correct/0 missed and Hard for a correct guess; the matching count incremented after one connection.
- Reloading during the sample session returned to Home with a saved session; Resume reopened the next card. The immersive review surface hid ordinary navigation.

These were interactive Chromium observations, not the complete repeatable suite. Browser viewport emulation, migration, backup/restore, offline operation, and mobile keyboard handling remain pending the branch Actions suite. The environment's browser-to-HTTPS-preview navigation redirected to the ChatGPT sign-in page, so the issued portal could not be verified in this browser.

## Verification still pending

The mobile viewport matrix (320/360/390/430px), keyboard behavior, seeded IndexedDB v2→v3 migration, transaction-abort test, backup/restore, offline update test, and physical Android acceptance have not yet completed for the redesign. The live deployed `main` was previously measured at 1212×799; the review used 760px content and retained the normal shell. That diagnosis is not validation of the branch changes.

Local shell access to npm registry URLs failed with `Operation not permitted`; this does not establish a GitHub Actions runner restriction. The branch workflow now installs Playwright and `ts-fsrs@6.0.1` from npm and will verify Node and browser ESM use. Until that run passes, the existing SM-2-style scheduler remains in use and is not called FSRS.

## Target product acceptance

`docs/engineering/ACCEPTANCE_TESTS.md` is a planned test matrix, not evidence of success. Record exact browser/device, actions, expected/actual outcome, pass/fail and issue for each executed case.

## Android manual acceptance

After a verified deployment, the product owner should test install/start/offline; four navigation routes; 320–430px readability and keyboard; v1/v2 import; persistence; each approved interaction; deferred legacy compatibility; timers/background recovery; session summary; library/search/edit/delete/history; progress/settings; backup/restore/deletion; and offline update behavior. Do not mark physical tests passed until the owner reports results.
