# Recall · Personal Knowledge Retention

A local-first Android-friendly PWA for importing knowledge distilled from AI conversations and revisiting it with independent revision cards. User data stays in this browser profile; no account, backend, sync, or AI API is used.

## Run checks/build

Requires Node.js and Python 3. No npm packages are installed or required.

- npm test
- npm run build

GitHub Pages uses project-relative URLs. The workflow in .github/workflows/pages.yml runs tests, builds dist/, and deploys it after pushes to main.

## Import

Use schemaVersion 1 JSON with concepts and nested cards. See PROJECT.md and docs/example-cards-v1.json. Paste from clipboard or select a local file, preview, then confirm. Exact duplicates are skipped; changed-answer conflicts preserve the existing schedule when replaced.

## Local data

IndexedDB stores concepts, cards, review history, settings and unfinished session deadlines. Back up from Settings. Browser site data clearing can delete local knowledge; exported JSON is portable, but Recall does not sync it.

The scheduler is a small SM-2-style variant, described with its limits in PROJECT.md. This product is separate from the earlier feasibility-shell acceptance tests; see TESTING.md for the new app's manual Android checklist.
