# Learning engine

## Assessment requirements

Use structured correctness for objective interactions and guided points for Conceptual Recall, Command, Scenario, and Artifact. Points are independently selectable and marked essential or optional; support critical misconceptions. Store suggested and final rating, remembered and forgotten point IDs, wrong selections/relationships, identified misconception IDs, recall duration, timeout, card content version, review timestamp, and scheduled versus additional-practice classification.

- **Again:** essential knowledge unavailable, fundamental error, or critical misconception.
- **Hard:** partial knowledge, significant omission, or substantial difficulty.
- **Good:** all essential knowledge correct with acceptable effort. Optional omissions do not block it.
- **Easy:** complete essential knowledge and effortless recall.

No universal percentage threshold or exact text comparison for conceptual answers. Speed alone cannot establish correctness. Correct guesses on recognition tasks need not merit Good. Manual override is always available. Assessment must be deterministic per card type and tested; response presentation and correctness are distinct.

## Scheduler feasibility and decision

FSRS is approved as preferred subject to feasibility. Target desired retention is 90%. Use difficulty, stability and retrievability where supported, and New/Learning/Review/Relearning lifecycle. Preserve review history, relearn forgotten cards, exclude reading, abandoned questions and paused sessions from completed reviews, distinguish immediate extra practice, avoid artificially inflated memory strength, don't reset on missed days, and run all calculations locally. Learning/relearning step values must be based on the selected implementation.

### Evidence gathered

- The `main` baseline uses a small SM-2-style scheduler in `model.js`; the development branch has additive IndexedDB v3 indexes and retains existing SM-2 card state. Existing state is not FSRS.
- Environment: Node v24.22.3, npm 11.19.1, Python 3.12.14, Git 2.56.1. No `node_modules`.
- Shell request to `https://registry.npmjs.org/ts-fsrs/latest` failed immediately: could not connect to configured proxy port 8080. A prior `npm view` query stalled and was interrupted. Published npm package/version/tarball, registry installation, published bundle size and install/build compatibility cannot be verified here.
- GitHub connector could inspect public `open-spaced-repetition/ts-fsrs`: current source package manifest reports `ts-fsrs` 6.0.1, MIT, ESM/CJS exports, `sideEffects:false`, versions FSRS-3/4/4.5/5/6/7, Node >=24, and default scheduler FSRS-7 with desired retention configuration. Maintainer README supports `desiredRetention: 0.9`, learning/relearning steps, and estimates from memory state. This is source metadata, not confirmation of the npm publication or an installed browser build.

### Decision

Do not claim FSRS is integrated. Do not write or label a custom algorithm FSRS. The published package cannot be installed/verified from this environment because the package-registry proxy is unavailable. Preserve the working SM-2 scheduler while implementing independent assessment/UI/session functionality. Treat the scheduler switch as a tracked blocker. When registry access is available, pin and install the verified package, inspect the published tarball and dependency graph, measure production bundle impact, test browser/offline behavior and deterministic schedules, then decide. If unavailable at product release, clearly report and retain SM-2 rather than substitute an unverified algorithm.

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
