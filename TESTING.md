# Testing and acceptance

## GitHub Pages combined preview deployment — 2026-12-22

- Local `npm test`: PASS (30 Node tests, 7 Python static checks); `node --check tests/browser/verify_pages.mjs`: PASS.
- Local `npm run build` and `scripts/assemble_pages.py`: PASS. The combined output contains production at the site root and development under `preview/`; assembly rejects a production worker that does not bypass the preview path.
- GitHub Actions run [51019271992](https://github.com/joyboy848samay/LOCAL-PWA/actions/runs/51019271992), after one test-harness correction, passed production and development tests/builds and Chromium checks for both paths' project-relative assets, manifest identity, service-worker script/scope, cache name, IndexedDB name, and offline reload. The verified combined artifact was uploaded and deployed.
- Live cloud browser opened both production and preview URLs. Production still displayed its existing concept/card counts and unfinished session. A preview-only import appeared in the preview library and did not appear on production. The preview manifest was served as `Recall Preview` with relative start/scope values.
- The artifact-level Chromium test simulated offline reload on both deployed artifact paths before upload. The cloud browser did not itself have network-offline emulation enabled; physical Android offline acceptance remains the owner's test.
- An earlier dev-branch deployment attempt failed because GitHub Pages environment protection disallows `codex/recall-product-spec`. The production run succeeded; workflow deployments are now gated to `main`, while development pushes still build/test. To publish later dev changes, dispatch the Pages workflow from `main`.
- No application source was merged into `main`; its existing IndexedDB database name and user data were not changed. Production service-worker code only bypasses `/preview/` requests.
- Physical Android acceptance is pending.

## Latest local engineering verification

- `npm test` — PASS, exit 0: syntax checks, 30 Node tests, 6 Python static tests. This run includes the MCQ raw-array regression and matching live-counter static assertions.
- `npm run build` — PASS, exit 0: copied 9 static PWA assets to `dist/`.
- Tests cover v1/v2 import validation, concept/card conflict safety, substantive edit policy, structured interaction references, backup compatibility, timer defaults, knowledge-state thresholds, priority-tier session selection, subjective/objective scoring, partial responses and expiration omissions.
- Static checks cover project-relative PWA paths, IndexedDB v3/index declarations, safe text rendering, Pages workflow, session setup, immersive shell, mobile width cap, reduced motion, overflow prevention and Progress screen structure.
- The Progress screen now reports period review count, concepts revised, recorded recall time, a compact activity chart, current library totals, per-domain New/Developing/Strong/Weak counts and frequently forgotten points. These totals are derived from local review history; they are not a retention guarantee.

The branch-only `engineering-verify.yml` runs on `codex/recall-product-spec` and has no Pages deployment step. GitHub Actions confirmed npm registry installation of Playwright 1.66.1 and `ts-fsrs` 6.0.1, Chromium setup, syntax checks, model tests, static tests and production build. Run [51012503206](https://github.com/joyboy848samay/LOCAL-PWA/actions/runs/51012503206) passed seeded IndexedDB v2→v3 migration, import and duplicate detection, the 320/360/390/430px overflow sweep, pause/reload recovery, all nine card interactions, session summary, library/history, full backup export and restore, and offline service-worker launch. It failed only in the final browser ESM scheduler smoke test. Latest run [51013412954](https://github.com/joyboy848samay/LOCAL-PWA/actions/runs/51013412954) passed those same steps and again failed at the FSRS browser ESM smoke test. No changes have been deployed.

## Browser observations in the cloud workspace

Using Chromium with a local static HTTP server at `http://127.0.0.1:3000/`:

- Imported the documented v2 sample through the file picker: 1 concept, 9 cards, zero conflicts.
- Exercised Conceptual Recall, Command, single/multiple MCQ, fill-in-the-blank, sequence, matching, scenario, and artifact feedback. All were reachable and their sample responses could be assessed. Correct single-choice MCQ initially displayed 0 correct/1 missed; matching displayed a stale zero live pair count. Both defects are recorded in `docs/engineering/ISSUES.md` and fixed locally. The isolated fresh-origin MCQ case then showed 1 correct/0 missed and Hard for a correct guess; the matching count incremented after one connection.
- Reloading during the sample session returned to Home with a saved session; Resume reopened the next card. The immersive review surface hid ordinary navigation.

The Actions browser suite now covers the complete app workflow listed above, including the nine-card loop. Mobile keyboard handling remains unverified. The environment's HTTPS preview portal redirected to the ChatGPT sign-in page, so it is not a verified user-accessible preview.

## Verification still pending

Seeded IndexedDB v2→v3 migration is verified in GitHub Actions and preserves a concept, card, review, session and setting. Actions install confirms npm access. The 320/360/390/430px overflow sweep, backup/restore and offline launch passed. Transaction-abort behavior, mobile keyboard handling and physical Android acceptance remain unverified. The live deployed `main` was previously measured at 1212×799; that diagnosis is not validation of branch changes.

Local shell access to npm registry URLs failed with `Operation not permitted`. GitHub Actions access is verified by successful installation of Playwright 1.66.1 and `ts-fsrs@6.0.1`. The final browser ESM smoke test does not resolve its module-result promise before timeout; package loading/scheduling in a browser is therefore not verified. The existing SM-2-style scheduler remains in use and is not called FSRS.

The latest development branch code commit is `e34ceafa2652ba464b326c3c9705ae8cebad3434`. It contains the branch-only workflow and fixes restoring `clearAllData`, correcting MCQ assessment, and keeping the matching count live. Production `main` and Pages remain untouched.

## Target product acceptance

`docs/engineering/ACCEPTANCE_TESTS.md` is a planned test matrix, not evidence of success. Record exact browser/device, actions, expected/actual outcome, pass/fail and issue for each executed case.

## Android manual acceptance

After a verified deployment, the product owner should test install/start/offline; four navigation routes; 320–430px readability and keyboard; v1/v2 import; persistence; each approved interaction; deferred legacy compatibility; timers/background recovery; session summary; library/search/edit/delete/history; progress/settings; backup/restore/deletion; and offline update behavior. Do not mark physical tests passed until the owner reports results.


## FSRS integration verification — development branch

- Dependency source: `ts-fsrs@6.0.1` (MIT) and `esbuild@0.25.12`; previous GitHub Actions installation of both registry packages is verified.
- `npm test` now includes the existing model suite and `tests/fsrs.test.js` for deterministic FSRS-7 output, current-version history replay, additional-practice exclusion, missed days, relearning, and long-term simulations.
- `npm run build` now bundles `fsrs-adapter.js` and its dependency graph into `dist/fsrs-adapter.js`; the service worker precaches the bundled module.
- Chromium verification imports the generated local module through the service worker while network access is disabled and surfaces import errors immediately.
- Workspace verification: JavaScript syntax checks pass; Python static suite passes (7 tests). `npm test` fails before test execution with `ERR_MODULE_NOT_FOUND: Cannot find package 'ts-fsrs' imported from /workspace/fsrs-adapter.js`. `npm run build` copies 10 static files, then fails with `ERR_MODULE_NOT_FOUND: Cannot find package 'esbuild' imported from /workspace/scripts/build-fsrs.mjs`. The workspace has no `node_modules` and its npm registry access is unavailable.
- Actions run [51243343361](https://github.com/joyboy848samay/LOCAL-PWA/actions/runs/51243343361) installed packages and launched tests but failed all five FSRS tests because the initial adapter read the older `due` field; ts-fsrs v6 returns `dueAt`. The field mapping has been corrected in the next development commit. Re-run results are pending; no successful FSRS runtime/offline result is claimed yet.
- Main and the production deployment were not changed.
