# Migration plan

## Existing data (verified)

IndexedDB database `recall-local`, version 2; object stores: `concepts`, `cards`, `reviews`, `sessions`, `settings`. Import format is schemaVersion 1. Card schedule uses the existing SM-2-style shape. Current review records do not contain all new knowledge-point assessment fields. Existing data may be valuable personal knowledge; never reset or destructively replace this database.

## Invariants

- Keep concept/card IDs and content. Preserve reviews, current scheduling fields, settings, sessions, and `active_recall`/`short_answer`/`diagram` identifiers/data.
- Rename active recall only in UI. Deferred types remain compatible; no silent conversion/deletion.
- A card keeps an independent schedule. Existing SM-2 state is not FSRS state. No fabricated memory state or unvalidated date/interval conversion.
- Additive, versioned changes; validate before writes; atomic IndexedDB transactions; failure rolls back. Backups are versioned and restorable.
- Knowledge package schemas do not contain a learner's schedule/history. Full backup is a distinct, explicit personal-data format.

## Staged implementation strategy

1. Verify source model and representative fixtures only; do not inspect/upload user-device content. Add v2-shaped examples and v1 regression fixtures.
2. Add schema-aware normalization readers. v1 packages map to the current domain model; missing v2-only knowledge points stay absent/unknown, not synthesized.
3. Bump IndexedDB version only when additive fields/stores are ready. Upgrade `onupgradeneeded` must preserve all current records and stores. Store review assessment as nullable/versioned fields and mark old evidence `legacy`/unknown rather than inventing it.
4. Add scheduler identity/version field. While npm is blocked, leave current SM-2 state unchanged. After TS-FSRS install/browser verification, initialize new cards with FSRS. For already-reviewed cards, retain prior state and history and use a documented conservative migration (e.g., explicit reset to New only with confirmation/backup, or retain legacy scheduler until fresh evidence); don't invent conversion. If historical replay is supported, test exact review replay from stored ratings/timestamps and explain limitations; only replay when inputs are complete and semantics match.
5. Add contentVersion and stable knowledge point IDs. Substantive edits preserve review logs, increment version, and follow an explicit reset policy; non-substantive edits keep scheduling. Old card content version may be labeled legacy. No history erasure.
6. Add schema v2 validator/import plan with v1 still accepted. Assign stable local IDs for absent IDs; preserve IDs on update. Duplicate and conflict classification is explicit; replacement keeps identity/history and doesn't silently overwrite.
7. Backup/restore tests cover old/new backup formats, sessions, all stores, malformed payload, interrupted transaction, explicit overwrite and safe failure. Knowledge-only export excludes reviews/schedule/session.
8. Upgrade tests seed empty DB and populated v2 including all interaction identifiers, histories, settings and interrupted sessions; verify counts/content/IDs unchanged. Test repeated upgrade, transaction abort, import merge/conflict, restore/rollback, offline app update and downgrade note.

## Pending decisions with evidence

- DB target version should be next sequential version after inspection; not preselected here.
- FSRS migration blocked by npm registry proxy. No existing schedule is converted until install/build/test and a safe policy are verified.
- Incomplete historical assessment is left unknown. Additional user-visible policy is not needed if preserving legacy state is possible; destructive reset is not approved.
- If a migration cannot be fully atomic or a backup cannot validate, abort and leave existing data untouched.
