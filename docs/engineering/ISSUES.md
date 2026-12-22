# Verification issues

## Resolved

### VER-BR-001 — Correct MCQ selection was counted as missed

- **Severity:** High
- **Reproduction:** In Chromium, import the v2 sample, choose the correct answer in the single-choice card, and submit.
- **Expected:** One correct selection, zero missed; a correct guess suggests Hard.
- **Actual:** The selected correct option rendered as selected, but assessment showed zero correct and one missed because the UI passed a raw selection array and the evaluator read object fields.
- **Resolution:** `assessCard` now accepts both raw arrays and named response objects. Regression test covers the raw array; an isolated browser case confirmed 1 correct, 0 missed, and Hard for a correct guess.
- **Status:** Resolved on `codex/recall-product-spec`; regression and isolated browser checks passed.

### VER-BR-002 — Matching pair count did not update while connecting

- **Severity:** Medium
- **Reproduction:** In a fresh browser origin, import a two-pair matching card and connect one left/right pair.
- **Expected:** The live status count increments to one pair.
- **Actual:** Endpoint buttons showed their connected state, but the count remained zero until answer submission.
- **Resolution:** Update the live counter on connection changes and clear; mark it as a polite live region. Static regression check added, and a fresh-origin browser check confirmed the count increments.
- **Status:** Resolved on `codex/recall-product-spec`; static regression and isolated browser checks passed.

### VER-BR-003 — Application module could not load on the branch

- **Severity:** Critical
- **Reproduction:** Open the branch PWA in Chromium. The app module imports `clearAllData` from `storage.js`, but that export was missing on the remote branch.
- **Expected:** Home loads without module errors.
- **Actual:** Browser reported that `storage.js` did not provide `clearAllData`; the page remained empty.
- **Resolution:** Restored the existing transactional `clearAllData()` implementation/export in `storage.js`. The next Actions run loaded Home and passed the seeded migration check.
- **Status:** Resolved on the development branch; production `main` unchanged.

## Open verification gaps

- Seeded IndexedDB v2→v3 migration is verified in Actions. Transaction-abort behavior, backup/restore and offline launch remain pending.
- The viewport sweep executes before the current card-loop failure, but no complete browser suite result is claimed.
- The Playwright browser ESM smoke test for `ts-fsrs@6.0.1` times out before its result promise resolves; see `TESTING.md` for the latest run.
- The app workflow passes in Chromium through migration, all nine interactions, library/history, backup/restore and offline launch. The final `ts-fsrs@6.0.1` browser ESM smoke test times out before its result promise resolves. npm installation succeeded; browser scheduler execution remains unverified.
- Physical Android acceptance remains the product owner's task after a suitable preview is available.
