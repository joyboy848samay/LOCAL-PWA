# Recall product specification

**Authority:** Consolidates both parts of the product owner’s approved sections 1–44. It describes target behavior and does not imply those features currently exist. Technical decisions and current implementation are distinguished in the engineering/architecture docs.

## Purpose and boundaries

Recall is a personal local-first learning PWA for retaining practical and technical knowledge using active recall, spaced revision, varied exercises, corrective feedback, assessment of knowledge points, targeted practice, and long-term review history. It is not a conventional notes app, competitive platform, or chatbot. AI-generated knowledge is prepared outside Recall and imported locally.

The app is mobile-first and primarily for Android browsers, installable and usable offline after initial load. It uses IndexedDB and static HTTPS hosting. No backend, account, sync, remote AI, native app, or assumed native/background capability is in scope. Keep runtime dependencies minimal and verify capabilities before adding one.

## Approved visual and responsive requirements

Use the approved black/ivory palette and functional feedback colors in [UI_AND_CARD_DESIGN.md](UI_AND_CARD_DESIGN.md). Use a spacious single-column mobile design; at larger widths center content at approximately 480 CSS px. No desktop sidebars or horizontal page scroll. Touch targets should be approximately 44 CSS px. Respect safe areas and mobile keyboards. Constrain long artifacts and code within their containers. Investigate and reproduce the previously observed wide revision layout before changing it.

Functional micro-animations use the durations listed in [UI_AND_CARD_DESIGN.md](UI_AND_CARD_DESIGN.md), remain non-blocking, support reduced motion, and can be disabled in settings.

## Approved interaction scope

Approved redesigns: Conceptual Recall (`active_recall` remains a compatible stored identifier), Command (`command`), single MCQ (`mcq_single`), multi MCQ (`mcq_multi`), word-bank fill-in-the-blank (`fill_blank`), sequence (`sequence`), connection-based matching (`matching`), scenario (`scenario`), and artifact interpretation (`artifact`). See [UI_AND_CARD_DESIGN.md](UI_AND_CARD_DESIGN.md) for each interaction's states and acceptance details.

Short answer (`short_answer`) and diagram (`diagram`) are deferred. Preserve their stored data and compatible behavior. Do not add a new short-answer evaluator or diagram construction engine, delete them, or silently convert them.

## Screen scope

- **Home:** due/new/weak shortcuts, Start Revision, conditional unfinished-session resume and progress, domain shortcuts, today's completed reviews and active learning time; no competitive mechanics.
- **Navigation:** Home, Library, Import, Progress; settings available from Home. Hide branding/navigation during active revision.
- **Session setup:** Smart revision, Due, Weak, New; sizes 5/10/20/all; default 10 (unless setting says otherwise); timer choice; due/new/weak counts and optional library scope.
- **Active revision:** immersive full-screen; session/card progress, exit/pause, elapsed and remaining time, context, question, interaction, feedback, assessment, rating and separate Next. Rating does not advance. Pause hides question, pauses clocks, and preserves response state. Early exit preserves completed work.
- **Summary:** completion, reviews, active time, concepts, rating distribution, weak knowledge, expandable history, targeted weak practice, dashboard return. No arbitrary overall percentage; immediate practice is distinguished from scheduled review.
- **Library:** Domain → Topic → Concept → Cards, searchable and usable with thousands of cards. Concept has Overview/Cards/History tabs, scoped review, editing, confirmed removal and non-substantive-edit history preservation. Reading does not count as review.
- **Import:** paste/file, precise validation, selection and expandable preview, explicit confirmation and result, classifying new/existing/duplicate/conflict/invalid/legacy. Duplicates skipped by default; merge safely; conflicts require explicit confirmation; preserve history; local atomic writes.
- **Progress:** 7-day/30-day/all-time review, concepts, active time, total cards, activity, domain strength, expandable domain data, forgotten knowledge. Separate new neutral classification and lifetime totals. Do not claim estimated strength is actual measured memory.
- **Settings:** timers (off/adaptive/fixed), default session size, option shuffle; animations/reduced motion; storage estimate, counts, backup/restore, knowledge-only export, format guide, delete-all with explicit confirmation and backup opportunity; privacy statements.

## Requirements still pending full source

The full approved continuation is now included. FSRS dependency installation remains blocked by the unavailable npm registry proxy; this is recorded as a technical feasibility limitation, not an unresolved product requirement.

## Remaining approved requirements (continuation)

### Session generation

Smart revision prioritizes overdue cards, relearning, other due reviews, weak practice, then new cards. Due mode selects scheduled reviews that have arrived; Weak selects demonstrated difficulty; New selects never-reviewed cards. Respect size and domain/topic/concept scope, deduplicate across categories, avoid consecutive answer leakage, interleave where useful, permit focused new learning, avoid duplicates in the initial queue, allow later relearning repetitions, preserve queue/interaction on pause, return fewer cards when the pool is small, and retain completed reviews on early end. A previously shown 70/20/10 mix was illustrative only. The exact deterministic policy must prioritize scheduled obligations and be documented.

### Knowledge strength

Use New, Developing, Strong, and Weak as knowledge-strength states, distinct from schedule status. New means unknown, not weak; Developing indicates successful but insufficiently spaced recall; Strong requires consistent success across meaningful spaced intervals; Weak requires demonstrated difficulty or recent forgetting. A strong card can still be due. Use scheduler estimates and history, essential-point omissions and misconceptions. Do not inflate strength through immediate practice. Track points and aggregate card states to concepts/topics/domains. States are dynamic; thresholds must be justified and deterministic. A previously shown three-success example was illustrative, not a production rule.

### Timers

Adaptive defaults: Conceptual Recall 30s, Command 45s, single MCQ 20s, multi MCQ 40s, fill blank 40s, Sequence 45s, Matching 60s, Scenario 90s, Artifact 120s. Support per-card override, timer disabled, and fixed duration. Expiry reveals/evaluates the current response by interaction; preserve typed commands, evaluate selected/filled/ordered/matched portions, and reveal analysis/evidence for Scenario/Artifact. Distinguish unanswered from wrong. Expiry alone is not Again. Session elapsed time and recall countdown are independent: both run while answering; only session time during feedback/rating; neither during pause/background. Use elapsed timestamps, not callback counts; preserve remaining duration; make expiry idempotent; don't penalize explanation reading. Document browser lifecycle limits.

### Data and compatibility

Target knowledge JSON schemaVersion 2 with the Domain → Topic → Concept → Cards hierarchy, stable concept/card/knowledge-point identities, card content versions, essential/optional knowledge, critical misconceptions, alternatives, command breakdown, stable MCQ option IDs and explanations, multiple blanks/word-bank items, sequence constraints, matching relations, structured scenario context, artifact source/evidence references, related concepts and per-card timer. No schedule required in knowledge packages. Keep knowledge packages distinct from full personal backup. Formally define every interaction shape and valid/invalid fixtures. Retain schema v1 imports and legacy interaction compatibility.

Migration must preserve concepts, cards, review history, existing schedules, preferences, unfinished sessions and legacy data. Use versioned atomic migrations, no silent loss, backup before destructive actions, safe failure, and explicit old-version behavior. Define edit effects without deleting historical records. Full backup contains knowledge, cards, reviews, schedule, settings, unfinished sessions, and schema/database version. Knowledge-only export excludes personal history/scheduling. Validate/preview before explicit overwrite, handle failure safely, offer in-app backup reminders, request persistent browser storage where supported without claiming guarantee.

### Engineering and delivery

Prefer the current working architecture, few dependencies, pure/testable engine logic, reliable IndexedDB, maintainable UI, mobile performance and offline reliability. Do not rewrite for framework preference. Work in controlled batches: documentation/baseline; schema and migrations; assessment/scheduler/strength/session/timer; nine approved interaction redesigns; app screens; integration verification. Sequence may change with documented reasons.

Test learning engine edge cases, every interaction and timer state, real browser IndexedDB where available, migration/import/backup/recovery, representative 320/360/390/430px layouts, keyboard/safe areas/connection alignment/reduced motion, PWA offline/update/storage, and Pages paths. Record actual commands and observed results. The user performs physical Android acceptance; never claim it without results.

Use efficient, relevant repository reads, preserve unrelated work, don't force-push/reset, use meaningful commits, and don't deploy unverified changes. Out of scope: AI conversation extraction/prompt, AI API, native app, backend/accounts/sync, competitive mechanics, redesigned short answer, new diagram engine, reliable background notifications and widgets. Final completion requires docs, feasibility, safe migration, nine redesigned interactions, all screens, assessment, scheduler or explicitly documented genuine blocker, session generation, strength, timers/recovery, v2 import and v1 compatibility, backup/restore, offline/mobile verification and tests.
