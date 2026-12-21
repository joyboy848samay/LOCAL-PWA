# Testing and acceptance

## Automated commands
Run npm run build then npm test. The test script checks JS syntax, runs pure schema/scheduling/session unit tests and Python static checks. These checks do not prove runtime browser IndexedDB behavior.

Current coverage: schema and malformed input, card interaction structure, duplicates/conflicts, schedule grades, session priority, relative Pages paths, DB transaction presence and safe DOM rendering. Runtime transaction/migration and all-screen interaction automation remain to be added.

## Android acceptance checklist
After Pages deploys, open the published URL in Android Chrome and verify:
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

Physical acceptance results must be added by the user. The earlier ten tests were against the feasibility shell, not this knowledge app.

## Latest live browser check
The deployed Pages app loaded at the repository project path. The example file passed preview and was imported into browser-local IndexedDB; the library displayed its concept and 11 cards. The first answer-reveal click found a stale in-memory session refresh defect; after the fix, answer reveal worked, session resume restored progress, and Good advanced to the next card. The live browser check preceded the due/new dashboard fix. Automated tests now confirm new cards are not counted as due; the updated Home is awaiting deployment and browser confirmation.
