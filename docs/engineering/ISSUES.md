# Verification issues

## Resolved

### VER-BR-001 — Correct MCQ selection was counted as missed

- **Severity:** High
- **Reproduction:** In Chromium, import the v2 sample, choose the correct answer in the single-choice card, and submit.
- **Expected:** One correct selection, zero missed; a correct guess suggests Hard.
- **Actual:** The selected correct option rendered as selected, but assessment showed zero correct and one missed because the UI passed a raw selection array and the evaluator read object fields.
- **Resolution:** `assessCard` now accepts both raw arrays and named response objects. Regression test covers the raw array; an isolated browser case confirmed 1 correct, 0 missed, and Hard for a correct guess.
- **Status:** Resolved in the local verification fix; branch push and Actions run pending.

### VER-BR-002 — Matching pair count did not update while connecting

- **Severity:** Medium
- **Reproduction:** In a fresh browser origin, import a two-pair matching card and connect one left/right pair.
- **Expected:** The live status count increments to one pair.
- **Actual:** Endpoint buttons showed their connected state, but the count remained zero until answer submission.
- **Resolution:** Update the live counter on connection changes and clear; mark it as a polite live region. Static regression check added, and a fresh-origin browser check confirmed the count increments.
- **Status:** Resolved in the local verification fix; branch push and Actions run pending.

## Open verification gaps

- Browser seeded IndexedDB v2→v3 migration and transaction-abort behavior need the branch Actions browser suite.
- Full backup and restore, offline service-worker launch, and 320/360/390/430px sweeps need the branch Actions browser suite.
- Physical Android acceptance remains the product owner's task after a suitable preview is available.
