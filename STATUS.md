# Status

Updated: 2026-12-21

## Current milestone
Personal knowledge retention foundation is implemented and deployed through the existing Pages pipeline. The project is ready for user testing, with known limits below.

## Implemented
- Versioned concept/card schema and bounded JSON validation for 11 interactions.
- Import paste/file, preview, exact duplicate detection, conflict replacement preserving schedule, transaction commit.
- IndexedDB v2 concepts/cards/reviews/sessions/settings.
- Dashboard with due/new/weak/mixed sessions; library search, concept detail, related concepts, edit/delete.
- Active recall, typed/command, MCQ, fill blank, sequence, matching, diagram, scenario and artifact card templates.
- Per-card reveal timer and separate timestamp-based session timer/recovery.
- Per-card SM-2-style schedule, feedback and Again/Hard/Good/Easy ratings.
- Full JSON backup export and schema/reference validation before atomic restore.
- Static Pages build with relative paths and offline app-shell cache.

## Verification
- Automated: 12 Node domain tests and 5 Python static checks pass.
- npm run build succeeds and copies 8 PWA assets.
- GitHub Actions test/build/deploy completed successfully for commit 6b5cb302b28eb368cc72af9af5a2eca36b55f87c.
- Live browser loaded the Pages app, imported the example (11 cards), and displayed the concept/library. A stale in-memory reveal/pause state was fixed and live rechecked; rating advanced to the next card. A final due/new dashboard classification correction is being tested and pushed.
- Physical Android acceptance for this knowledge app has not been done. The previous ten tests applied to the feasibility shell.

## Known limitations
- SM-2-style variant is intentionally simple; interval parameters are not claimed optimal.
- Browser runtime IndexedDB transaction/migration tests are not automated in Node.
- Card/category editing covers prompt, answer, explanation and category; structured fields such as MCQ choices/diagram edges are currently changed by re-import, not the editor.
- Backup is plain JSON and local storage can still be cleared by browser/device policy.

## Next
Push and deploy due/new classification correction; verify live Home stats. Ask user for Android acceptance on the live app.
