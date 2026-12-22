# Source and target map

## Current source on remote main

- `index.html`: HTML shell, viewport/meta, relative CSS/JS/manifest links.
- `app.js`: Home, setup, immersive Review, Library, Import, Progress, and Settings views; safe DOM text rendering; current session and interaction wiring. Progress now includes a period activity chart, period-vs-library totals, domain strength summaries, and recurring forgotten knowledge points. Browser/runtime verification remains pending.
- `model.js`: v1/v2 bounded validation and compatibility projections; legacy SM-2-style scheduling; deterministic assessment, strength, timer-default and priority-tier session-selection primitives. FSRS remains blocked pending package verification.
- `storage.js`: IndexedDB v3 open/upgrade, concept/card/review/session/settings CRUD, atomic import/restore; upgrade adds indexes and preserves the five existing stores.
- `styles.css`: approved monochrome tokens, centered 480px mobile shell, touch targets, safe areas, artifact containment, progress chart styling and reduced motion; visual verification is pending.
- `sw.js`: app-shell cache/fallback, relative Pages paths.
- `manifest.webmanifest`, `icon.svg`: install metadata/assets.
- `scripts/build.py`: stdlib static build into `dist/`.
- `.github/workflows/pages.yml`: test/build and GitHub Pages deployment.
- `tests/model.test.js`: domain/schema/session/scheduler tests.
- `tests/test_static.py`: static/offline/path checks.
- `docs/example-cards-v1.json`: sample for all 11 legacy/current interaction identifiers. `docs/example-cards-v2.json`: structured sample for nine approved v2 interactions.

## Authoritative product documentation

- `docs/design/PRODUCT_SPECIFICATION.md`: approved full scope and platform boundaries.
- `docs/design/UI_AND_CARD_DESIGN.md`: visual identity, motion, approved/deferred card behavior.
- `docs/design/SCREEN_DESIGN.md`: target screen contents and navigation.
- `docs/design/LEARNING_ENGINE.md`: assessment, FSRS feasibility, queue, strength and timers.
- `docs/design/JSON_SCHEMA.md`: current v1 contract and proposed v2 compatibility-safe shape.
- `docs/engineering/IMPLEMENTATION_PLAN.md`: controlled implementation batches and gates.
- `docs/engineering/MIGRATION_PLAN.md`: non-destructive IndexedDB/schema strategy.
- `docs/engineering/ACCEPTANCE_TESTS.md`: planned acceptance cases, not test results.
- Root `PROJECT.md`, `STATUS.md`, `TESTING.md`: concise summary and actual verification record.
