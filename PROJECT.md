# Recall project

## Purpose and constraints

Recall is a personal local-first learning PWA for retaining practical/technical knowledge through active recall, spaced review, interactions, feedback, point assessment and targeted practice. No backend, accounts, sync, AI API, native app, or competitive mechanics. Knowledge is stored in browser IndexedDB and is offline-capable after initial installation. Deployment remains static GitHub Pages.

## Approved target

Authoritative approved product and design requirements are in `docs/design/PRODUCT_SPECIFICATION.md`, `docs/design/UI_AND_CARD_DESIGN.md`, `docs/design/SCREEN_DESIGN.md`, `docs/design/LEARNING_ENGINE.md`, and `docs/design/JSON_SCHEMA.md`. The implementation and data plans are `docs/engineering/IMPLEMENTATION_PLAN.md` and `docs/engineering/MIGRATION_PLAN.md`; planned acceptance is `docs/engineering/ACCEPTANCE_TESTS.md`.

Nine interaction redesigns are approved: Conceptual Recall, Command, single MCQ, multi MCQ, Fill Blank, Sequence, Matching, Scenario, Artifact. Keep internal identifiers compatible. Short-answer and diagram are deferred legacy interactions; preserve them. Product scope includes Home, Library, Import, Progress, Settings, session setup/full-screen review/summary, schema v2 with v1 compatibility, timers, assessment, knowledge strength and backup.

## Verified current architecture (remote main at audit)

Plain HTML/CSS and JavaScript ES modules; no runtime dependencies. `model.js` contains schema validation, session selection and FSRS-backed schedule boundary. Development bundles `ts-fsrs` locally for offline browser use; `main` retains its previous scheduler until any approved release. `storage.js` uses IndexedDB `recall-local` version 2 and stores concepts/cards/reviews/sessions/settings. `app.js` on `main` implements the original four views and Settings; development branch adds session setup/Progress and approved mobile shell. `styles.css` currently has `.app` max-width 1100px and `.page` max-width 760px; reproduce the desktop-like revision layout before changing. `sw.js` caches the static app; `scripts/build.py` builds relative-path `dist`; `.github/workflows/pages.yml` runs tests/build and deploys Pages.

Current package: Node check + model tests + Python static tests; no dependencies. On remote `main`, import is schemaVersion 1 and the scheduler is a non-FSRS SM-2-style variant. The development branch currently contains bounded schema v2 validation/preview normalization, deterministic learning primitives, an additive IndexedDB v3 index upgrade, a 480px shell, session setup, four-item navigation, progress/settings entry, structured card feedback, hierarchical library, and selective import preview. It is not yet feature-complete; several screens, browser verification and full regression workflows remain.

## Verification / migration boundaries

Environment has Node 24.22.3, npm 11.19.1, Python 3.12.14 and Git 2.56.1. Npm registry access fails via unavailable proxy; connector can inspect public GitHub source. `ts-fsrs` repository source reports v6.0.1, MIT and browser ESM, but published npm tarball/install/browser bundle cannot be verified. Keep SM-2 state and document this scheduler blocker; implement other requirements without claiming FSRS. Existing DB v2 and schema v1 remain compatibility baselines. No data reset or unvalidated FSRS conversion.

## Commands

- `npm test`
- `npm run build`
