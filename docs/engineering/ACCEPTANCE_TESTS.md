# Product acceptance tests

These are planned acceptance cases for the approved target. They are not evidence that the features currently work. Automated/manual result fields must be completed with observed results; physical Android cases remain for the product owner.

| ID | Area | Acceptance check |
| --- | --- | --- |
| PWA-01 | Install/offline | Install via supported Android browser, launch after initial load in airplane mode; shell and cached knowledge remain usable. |
| LAYOUT-01 | Mobile | At 320–480 CSS px, no horizontal page overflow; content maxes near 480px on large viewport; touch targets >=44px; safe areas/keyboard do not occlude actions. |
| LAYOUT-02 | Revision cause | Reproduce previous desktop-like layout, record viewport and computed widths, identify cause; confirm immersive revision has no standard nav/header. |
| NAV-01 | Shell | Home/Library/Import/Progress routes and browser/back behavior work; revision hides shell and exiting restores it. |
| HOME-01 | Dashboard | Due/New/Weak counters open relevant setup; resume appears only when a live unfinished session exists; domain shortcut scopes review. |
| SESSION-01 | Setup | Smart/Due/Weak/New and 5/10/20/All selection; settings default; library scope and empty pools are handled. |
| SESSION-02 | Rating/next | Rating is saved but does not advance; separate Next advances and completion progress counts only completed cards. |
| SESSION-03 | Pause/recovery | Pause conceals question, stops clocks, persists state; background/close/reopen recovers correctly; early end keeps reviews already completed. |
| SESSION-04 | Timer | Recall timer can be disabled/fixed/adaptive as designed; deadline uses timestamps; expiry reveals but does not imply Again. |
| CARD-01 | Conceptual | Mental recall, no pre-reveal hint/typing, reference response, essential/optional points and misconception; manual override; missing optional does not block Good. |
| CARD-02 | Command | Optional typed input is never executed; alternative/flag order accepted; component point assessment respects essentiality. |
| CARD-03 | Single MCQ | No pre-submit correctness; one selection/change; shuffle maintains key; right/wrong feedback and guess handling. |
| CARD-04 | Multi MCQ | Selected count hides correct count; green/amber/red/neutral distinctions; all-select case cannot falsely earn Good. |
| CARD-05 | Fill blank | Repeated words use distinct instances; replacement/removal returns words; alternative valid answers; each blank feedback. |
| CARD-06 | Sequence | Tap, drag and up/down operate accessibly; alternative valid relationships score correctly; insertion/removal persists before submission. |
| CARD-07 | Matching | Change/clear/check; 4–6 pairs; labels; lines align after resize, scroll and orientation change; missing/correct mappings exposed accessibly. |
| CARD-08 | Scenario | Multiple valid investigation paths, facts distinguished from hypotheses, point-level essential/optional and critical misconception feedback. |
| CARD-09 | Artifact | Raw text/format unchanged, line refs stable, copy works, overflow contained; no answer highlighting before reveal; observations vs hypotheses separate. |
| LEGACY-01 | Legacy cards | Existing short_answer and diagram cards still import/load/review compatibly; no silent deletion or conversion. |
| LIB-01 | Scale/search | Domain→Topic→Concept works and search returns matches through card content with large fixture; breadcrumbs/back correct. |
| LIB-02 | Detail/history | Three tabs, card status/history; reading creates no review; non-substantive edits retain history; destructive operations confirmed. |
| IMPORT-01 | Safety | Malformed/oversized/hostile JSON rejected as data; no HTML/JS executes; precise errors and safe preview. |
| IMPORT-02 | Conflicts | Concept/card selection, duplicate skip, merge and explicit replace; records/history preserved; transaction failure has no partial write. |
| PROGRESS-01 | Metrics | Period filters, active time and domain detail match stored review records; new classified separately; no unsupported retention guarantee. |
| DATA-01 | Backup | Full backup restores on same/clean profile with schedules/history; malformed backup leaves current DB unchanged; knowledge-only export excludes private review history as specified. |
| DATA-02 | Delete | Storage estimate/counts shown where API permits; delete requires confirmation and backup opportunity. |
| ANIM-01 | Motion | Short approved transitions; no interaction blocked; system reduced motion and app animation toggle suppress movement. |
| MIG-01 | Upgrade | Seed v2 DB with concepts/cards/history/session, upgrade, compare IDs/content/reviews/session; failure aborts and leaves source intact. |
| DEPLOY-01 | Pages | Workflow test/build, relative manifest/SW/assets, remote Actions success and Pages URL; no native/remote runtime dependency. |

**Results:** Not yet run for the new design. Record command/browser/device, date, expected/actual, pass/fail, and issue link for each run in `TESTING.md`/`STATUS.md`.
