# Function and source map

- App shell/navigation: index.html and app.js implement Home, Review, Library, Import and Settings.
- Domain/schema: model.js defines categories, interaction types, schema validation, duplicate/conflict preview, answer normalization, SM-2-style scheduling, mixed session selection and backup validation.
- Persistence: storage.js implements IndexedDB v2, atomic import/review/restore transactions, session recovery and cascading deletes.
- Presentation: styles.css and app.js provide mobile layouts, dark appearance, safe text rendering and interaction templates.
- Import: app.js, model.js and storage.js support paste/file, validation, preview, duplicate skip and conflict replacement preserving existing schedule.
- Library: app.js and storage.js support search, concept detail, related concepts, editing and confirmed deletion.
- Review: app.js, model.js and storage.js implement timers, deadline recovery, interaction response, feedback and rating.
- Backup: app.js, model.js and storage.js implement JSON export and validated atomic restore.
- Offline/deployment: sw.js, manifest.webmanifest, scripts/build.py and .github/workflows/pages.yml.
- Automated tests: tests/model.test.js and tests/test_static.py.
- Example: docs/example-cards-v1.json covers all 11 interaction types.

Imported values are rendered using DOM text nodes, not HTML.
