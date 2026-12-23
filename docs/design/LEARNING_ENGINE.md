# Learning engine

## Assessment requirements

Use structured correctness for objective interactions and guided points for Conceptual Recall, Command, Scenario, and Artifact. Points are independently selectable and marked essential or optional; support critical misconceptions. Store suggested and final rating, remembered and forgotten point IDs, wrong selections/relationships, identified misconception IDs, recall duration, timeout, card content version, review timestamp, and scheduled versus additional-practice classification.

- **Again:** essential knowledge unavailable, fundamental error, or critical misconception.
- **Hard:** partial knowledge, significant omission, or substantial difficulty.
- **Good:** all essential knowledge correct with acceptable effort. Optional omissions do not block it.
- **Easy:** complete essential knowledge and effortless recall.

No universal percentage threshold or exact text comparison for conceptual answers. Speed alone cannot establish correctness. Correct guesses on recognition tasks need not merit Good. Manual override is always available. Assessment must be deterministic per card type and tested; response presentation and correctness are distinct.

## Spaced repetition implementation

### Implemented technical choice

The development branch now uses maintained `ts-fsrs` 6.0.1, MIT licensed, configured for FSRS-7 with desired retention `0.9` and fuzz disabled for reproducible scheduling. The dependency defaults to explicit learning steps `1m`, `10m` and relearning step `10m`; maximum interval remains the library default. Again/Hard/Good/Easy map directly to the library Rating enum. FSRS schedules each card independently and exposes its state, difficulty, stability, due timestamp, repetitions and lapses. Recall stores a JSON-safe FSRS card snapshot on the card schedule.

The existing static build remains in place. `scripts/build-fsrs.mjs` uses esbuild 0.25.12 to bundle only `fsrs-adapter.js` and the FSRS dependency graph as a local browser ESM asset. The generated `dist/fsrs-adapter.js` is precached by the service worker; runtime scheduling has no CDN or external-network requirement. Source modules use Node ESM for deterministic tests.

### Legacy scheduler migration

No IndexedDB version bump or bulk rewrite is needed: card schedule records are extensible and the existing due-time index remains valid. Review logs are not deleted or rewritten. On the next scheduled review of a legacy card, Recall replays chronologically only scheduled historical ratings whose `cardVersion` matches the current card version. Legacy records without a version are replayed only for version 1 cards. Additional-practice records and reviews from old card versions are excluded. The current user rating is then applied at the actual review timestamp. The pre-FSRS schedule object is retained under `legacySchedule` for recovery/audit.

If eligible history is absent, Recall starts the FSRS state from a new card and applies the current rating; it does not invent stability or difficulty from SM-2 ease/interval. The old due timestamp remains active until that card is next reviewed. Substantive card edits already reset the live schedule and increment `contentVersion`, so old-content history is not replayed into the new card state. Review history remains intact.

Immediate retries and standalone “Practice weak knowledge” sessions are marked additional and do not update FSRS. Scheduled Again uses the library’s relearning transition. Missed days are passed as elapsed time by the FSRS card/review timestamps rather than resetting progress.

### Verification status

The former Chromium smoke test failed because its import map did not cover the library’s package subpaths and masked module-load errors as a timeout. The replacement imports Recall’s bundled adapter through the service worker with network disabled and reports module errors directly. Node tests exercise deterministic output, migration replay/version filtering, ratings, missed days, relearning, long-term success/forgetting and additional-practice isolation. CI and bundle verification are pending; this section describes implementation and intended checks, not a passing result until the Actions run is recorded.

## Session generation

Implement deterministic and documented selection honoring this priority for Smart: overdue → relearning → other due → weak additional practice → new. Modes Due/Weak/New filter by actual state. Respect 5/10/20/all and domain/topic/concept scope; deduplicate across eligibility; avoid consecutive cards that expose each other; interleave where useful; permit focused new learning; queue no card twice initially; allow later relearning repetitions; persist queue/response state; early finish retains completed reviews; return the available count when the pool is smaller. 70/20/10 is not an approved fixed distribution. Scheduled reviews take priority over optional practice and new cards.

## Knowledge strength

States: New, Developing, Strong, Weak. Keep this separate from scheduler status. New = unknown; Developing = success without established spaced retention; Strong = consistent success over meaningful spaced intervals; Weak = demonstrated difficulty/recent forgetting. Strong may still be due; unreviewed isn't weak. Use scheduler estimates/history and essential-point omissions/misconceptions; immediate extra practice cannot inflate strength. Track point performance and aggregate card→concept→topic→domain. Choose justified deterministic thresholds and regression tests; the sample three-success rule is not approved.

## Timer engine

| Type | Adaptive default |
| --- | ---: |
| Conceptual Recall | 30 seconds |
| Command | 45 seconds |
| Single-choice MCQ | 20 seconds |
| Multiple-choice MCQ | 40 seconds |
| Fill blank | 40 seconds |
| Sequence | 45 seconds |
| Matching | 60 seconds |
| Scenario | 90 seconds |
| Artifact | 120 seconds |

Allow per-card override, disable, and fixed duration. On expiry: reveal reference for subjective recall; preserve command text and show reference; evaluate current MCQ choices, completed blanks, sequence, and pairings; reveal scenario analysis or artifact evidence. Unanswered portions differ from incorrect. Expiry itself does not force Again.

Session elapsed and recall countdown are independent. Both run while answering; only session time during feedback/rating; both pause on pause/background. Use timestamp deadlines/remaining time, not interval callback counts. Expiry is idempotent. Preserve response state across suspension; do not charge answer time during feedback reading. Document that browsers may delay lifecycle callbacks and cannot guarantee detection of abrupt termination; timestamps recover elapsed time on next launch.

## Implemented deterministic foundation (source batch)

`model.js` now exposes the assessment and selection primitives; the current UI has not yet integrated them.

- Adaptive recall defaults are exactly the table above. A card override is clamped to 5–600 seconds; settings may disable the timer or supply a fixed duration.
- Point assessment: a selected critical misconception suggests Again. Missing every essential point suggests Again; missing some but recalling at least one suggests Hard. Recalling all essential points suggests Good; selecting effortless recall makes it Easy. Optional omissions do not block Good.
- Objective MCQ: incorrect selections suggest Again; missed correct answers suggest Hard if any correct answer was selected (or expiry occurred), otherwise Again; a fully correct guess suggests Hard; fully correct confident recall suggests Good/Easy. For multi-select, choosing an incorrect option always suggests Again.
- Fill blank and matching: any wrong placement/relationship suggests Again; partial completion with at least one correct item suggests Hard; empty expiry suggests Hard; complete correct work suggests Good/Easy.
- Sequence: evaluate declared before/after constraints, not fixed absolute positions. A violated constraint suggests Again if none were satisfied, otherwise Hard; incomplete ordering suggests Hard when some relationships were satisfied or the timer expired.
- Smart queue tiers are overdue by at least 24 hours, due relearning, other due, weak, then new. Topic interleaving occurs within a tier, so it cannot move new content ahead of scheduled reviews. Modes filter by due/weak/new. Duplicate IDs are omitted, scope filters apply first, and the queue returns the available count up to 5/10/20/all.
- Knowledge state uses scheduled review records only (`reviewKind` absent is legacy scheduled). No qualifying history is New. Latest Again or at least two Hard/Again results among latest three is Weak. Strong requires at least three Good/Easy scheduled results spanning 14 days, with at least one day between each and the latest three successful; otherwise reviewed cards are Developing. Additional practice does not establish strength. A separate scheduler-lapse/ease fallback can mark a card weak in queue selection.

These thresholds are conservative product implementation choices, not validated claims about human retention. They are deterministic and covered by unit tests. App-level persistence of the assessment evidence and user-selected final grade remains to be integrated.

## Existing limitations and pending verification

The development branch wires suggested/final ratings, selected knowledge points, misconception selections and objective outcomes into review records. Weak/New state feeds the dashboard and queue; per-card strength labels and full period/domain analytics remain incomplete. Full template testing, real IndexedDB migration, mobile browser/keyboard checks and physical Android acceptance remain pending. FSRS package integration is still blocked by npm registry access.
