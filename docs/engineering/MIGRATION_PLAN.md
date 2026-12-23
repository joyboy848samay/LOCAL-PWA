# Migration plan

## Existing data (verified)

IndexedDB database `recall-local`, version 2; object stores: `concepts`, `cards`, `reviews`, `sessions`, `settings`. Import format is schemaVersion 1. Card schedule uses the existing SM-2-style shape. Current review records do not contain all new knowledge-point assessment fields. Existing data may be valuable personal knowledge; never reset or destructively replace this database.

## Invariants

- Keep concept/card IDs and content. Preserve reviews, current scheduling fields, settings, sessions, and `active_recall`/`short_answer`/`diagram` identifiers/data.
- Rename active recall only in UI. Deferred types remain compatible; no silent conversion/deletion.
- A card keeps an independent schedule. Existing SM-2 state is not FSRS state. No fabricated memory state or unvalidated date/interval conversion.
- Additive, versioned changes; validate before writes; atomic IndexedDB transactions; failure rolls back. Backups are versioned and restorable.
- Knowledge package schemas do not contain a learner's schedule/history. Full backup is a distinct, explicit personal-data format.

## Current additive migration in the development batch

The current working source has `DATABASE_VERSION = 3` (from existing v2). `onupgradeneeded` ensures the five existing stores and adds indexes only: concepts by domain and domain/topic; cards by concept, due timestamp, and interaction; reviews by card/time and time; sessions by start time. Existing records and stores are not rewritten or cleared. Service-worker shell cache is versioned separately to v3. This source edit passed static tests/build, but real browser IndexedDB upgrade/transaction behavior is not yet verified because this environment could not start a local preview server. A populated-v2 browser migration test remains required before this migration can be called verified.

## Staged implementation strategy

1. Completed: inspect source model and representative fixtures; add v2-shaped examples and v1 regression fixtures. No user-device data is accessed.
2. Completed in working source: v1 and v2 validation/normalization. Missing v2-only evidence remains absent; existing card schedules are preserved.
3. Implemented index-only DB v2→v3 upgrade. Pending browser verification against a populated v2 database. Future review fields must be additive/nullable; old evidence stays legacy/unknown.
4. Implemented on development branch: use `ts-fsrs` 6.0.1 / FSRS-7 at 90% desired retention. Preserve existing due state until a scheduled review. At that review, replay only scheduled reviews for the current content version and then apply the current grade; exclude additional practice and prior-content records. Versionless legacy logs are eligible only for content version 1. Keep the entire previous schedule at `legacySchedule`, keep all review records, and make no database migration. When eligible history is missing, initialize FSRS from a new card rather than inventing memory state. Browser/Node verification is pending the development Actions run.
5. Add contentVersion and stable knowledge point IDs. Substantive edits preserve review logs, increment version, and follow an explicit reset policy; non-substantive edits keep scheduling. Old card content version may be labeled legacy. No history erasure.
6. Add schema v2 validator/import plan with v1 still accepted. Assign stable local IDs for absent IDs; preserve IDs on update. Duplicate and conflict classification is explicit; replacement keeps identity/history and doesn't silently overwrite.
7. Backup/restore tests cover old/new backup formats, sessions, all stores, malformed payload, interrupted transaction, explicit overwrite and safe failure. Knowledge-only export excludes reviews/schedule/session.
8. Upgrade tests seed empty DB and populated v2 including all interaction identifiers, histories, settings and interrupted sessions; verify counts/content/IDs unchanged. Test repeated upgrade, transaction abort, import merge/conflict, restore/rollback, offline app update and downgrade note.

## Pending decisions with evidence

- FSRS migration blocked by npm registry proxy. No existing schedule is converted until install/build/test and a safe policy are verified.
- Incomplete historical assessment is left unknown. Additional user-visible policy is not needed if preserving legacy state is possible; destructive reset is not approved.
- If a migration cannot be fully atomic or a backup cannot validate, abort and leave existing data untouched.
