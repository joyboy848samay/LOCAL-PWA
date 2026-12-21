# Testing and acceptance

## Automated verification

Latest commands run locally and successfully:
- npm test — 12 Node domain tests pass, then 5 Python static checks pass. This also runs node --check on app.js, model.js and storage.js.
- npm run build — passed; dist contains 8 app shell/module assets.

GitHub Actions run 50921566090 for commit d37df61f45a896acaee5eb52b091478edcb36051 completed successfully. It ran npm test, npm run build, uploaded the Pages artifact and deployed it.

Unit checks cover JSON schema/malformed data, all interaction schemas, duplicate/conflict handling, schedule grades, mixed session selection, new-vs-due distinctions, timer arithmetic, example JSON and backup validation. Static checks cover IndexedDB transactions, safe text nodes, app shell assets and project-relative Pages paths.

Live browser checks performed before the final dashboard-only correction: deployed app load, example file import preview and commit, concept/library view, session resume, answer reveal, Good rating and advance. The final dashboard distinction passed automated tests and is on the successfully deployed commit, but its live Home view was not reopened after that final change.

## Android acceptance checklist

Open the deployed app at https://joyboy848samay.github.io/LOCAL-PWA/ in Android Chrome and verify:
1. Home, Review, Library, Import navigation and responsive layout.
2. Import example JSON, inspect preview, confirm, reload and check persistence.
3. Try every card interaction; reveal answers and rate Again/Hard/Good/Easy.
4. Confirm card timeout reveals without forcing a failure rating.
5. Pause, background, close/reopen and resume a timed session.
6. Search, edit and delete concepts/cards; confirm deletion and history cleanup.
7. Export backup, modify data, restore backup, and confirm schedules/history.
8. Install the PWA, switch to airplane mode, reopen and use local data.
9. Confirm browser restart persistence; note clearing site data removes data.
10. Check phone keyboard, dark appearance, safe areas and touch targets.

The user has not yet completed these tests for the knowledge app. The earlier ten tests were against the feasibility shell.
