# Recall PWA engineering notes

Recall is a personal offline-first knowledge retention PWA. Keep user knowledge in browser-local storage; do not add accounts, backend, cloud sync, AI API integration, Capacitor, or native builds. Preserve GitHub Pages project-relative paths and its Actions deployment workflow.

Use plain JavaScript modules unless an environment capability makes an added dependency necessary. Validate imported JSON as bounded data. Never execute or interpret imported HTML/JavaScript. Render external text with text nodes. Keep each card's schedule independent and use stored timestamps for timers/session recovery.

Before changes, inspect relevant source, PROJECT.md, MAP.md and STATUS.md. Run npm test and npm run build; document actual results in TESTING.md and STATUS.md. Push milestones through the GitHub integration when local Git is unavailable, verify remote files and Actions runs, and do not claim Android acceptance for this app until the user reports it.

Current main files: app.js (views/actions), model.js (schema/scheduler/session selection), storage.js (IndexedDB), styles.css, sw.js, manifest.webmanifest, scripts/build.py. Tests are in tests/. Schema example and rationale are in docs/ and PROJECT.md.
