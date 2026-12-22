# Source and target map

## Current source on remote main

- `index.html`: HTML shell, viewport/meta, relative CSS/JS/manifest links.
- `app.js`: current Home/Review/Library/Import/Settings views, actions, templates, timers, safe DOM text rendering.
- `model.js`: schema v1 categories/interactions and validation, duplicate/import preview, SM-2-style schedule, session selection, backup validation, timer arithmetic.
- `storage.js`: IndexedDB v2 open/upgrade, concept/card/review/session/settings CRUD, atomic import/restore.
- `styles.css`: current responsive styling; actual app/page max widths are 1100/760px and need target correction after reproducing layout.
- `sw.js`: app-shell cache/fallback, relative Pages paths.
- `manifest.webmanifest`, `icon.svg`: install metadata/assets.
- `scripts/build.py`: stdlib static build into `dist/`.
- `.github/workflows/pages.yml`: test/build and GitHub Pages deployment.
- `tests/model.test.js`: domain/schema/session/scheduler tests.
- `tests/test_static.py`: static/offline/path checks.
- `docs/example-cards-v1.json`: sample for all 11 legacy/current interaction identifiers.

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
