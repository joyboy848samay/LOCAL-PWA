# Recall product and architecture

## Purpose
Recall is a personal, offline-capable PWA that turns structured knowledge extracted from learning conversations into independently scheduled revision cards. It is not an AI client: ChatGPT generates JSON outside the app, and the app imports that data locally.

## Requirements and milestone sequence
1. Foundation (implemented): versioned concept/card schema, safe JSON import preview, duplicate/conflict detection, local database, backup/restore, review scheduling.
2. Daily loop (implemented in source): action dashboard, due/new/weak/mixed sessions, per-card and session deadlines, session recovery, library browsing/search/edit/delete.
3. Acceptance (in progress): verification on GitHub Pages and Android after each release; automated regression coverage for storage and interaction views remains in progress.

Acceptance criteria: data remains in IndexedDB; import never executes supplied content; each card has its own schedule; timed sessions recover by timestamp; export and validated restore are available; static Pages build remains deployable.

## Architecture
- Plain HTML/CSS and JavaScript ES modules. No third-party runtime dependency or backend.
- model.js: schema validation, duplicate classification, session selection and scheduler.
- storage.js: IndexedDB adapter, transactional import/review/restore. Database recall-local, version 2; stores concepts, cards, reviews, sessions, settings. The previous feasibility database is left untouched.
- app.js: mobile views, interaction templates and user actions. Untrusted strings enter the DOM as text nodes; no imported markup is interpreted.
- sw.js: cache-first static app shell. Paths are relative to /LOCAL-PWA/.
- GitHub Actions builds dist/ with Python stdlib and deploys through the existing Pages workflow.

## Card schema v1
Top-level JSON: { "schemaVersion": 1, "concepts": [...] }. Each concept has domain, topic, name, explanation, optional relatedConcepts, and a non-empty cards array.

Each card has category, interaction, prompt, and answer. Optional fields: explanation, code, options, correct, acceptedAnswers, steps, pairs, nodes, edges, recallSeconds (5–600). Card fields are bounded and validated. Category describes what knowledge is tested; interaction describes its response template.

Categories: definition, purpose, mechanism, technical_detail, command, artifact, comparison, sequence, practical_application, misconception, interpretation.
Interactions: active_recall, short_answer, command, mcq_single, mcq_multi, fill_blank, sequence, matching, diagram, scenario, artifact.

See docs/example-cards-v1.json for all supported interactions. Prompt, answer, explanation, labels and code are plain text. No HTML, script, or executable fields are supported.

## Scheduling decision
Use a small SM-2-style scheduler, with Again/Hard/Good/Easy mapped to quality 1/3/4/5. It maintains repetition count, interval, ease (minimum 1.3), lapses and due timestamp independently for every card. Again resets repetitions, increments lapses and schedules a 10-minute corrective revisit; successful recall starts at one day, then six days, then ease-adjusted intervals. Easy modestly lengthens the interval.

This is a transparent, established family of spaced-repetition scheduling, chosen to avoid a dependency and keep local migration simple. This exact parameterization is not claimed optimal or equivalent to modern FSRS. Structured correctness feedback is shown, but the user supplies a recall rating; recognition does not silently count as free recall.

## Local data and limitations
IndexedDB persists knowledge, schedules, logs, sessions and settings. Browser storage is profile/device-local, may be removed by user action or browser pressure, and does not sync. Recall requests persistent storage when supported but cannot guarantee a browser grant. Backups are portable JSON; restore validates before a single read-write transaction replacing Recall stores.
