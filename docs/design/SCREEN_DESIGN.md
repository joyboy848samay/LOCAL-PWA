# Screen design

**Status:** Requirements below are approved target design, not a claim of current implementation. The full immersive active-session visual arrangement is approved at a high level; exact detailed composition remains to be specified in [UI_AND_CARD_DESIGN.md](UI_AND_CARD_DESIGN.md).

## Global shell

Single-column content, approximately 480 CSS px maximum and centered at wider viewports. Home, Library, Import, Progress in a consistent bottom bar; Settings linked from Home. Use black/ivory tokens, safe-area padding, >=44px touch targets, keyboard-aware spacing, no hover dependency, and overflow containment. Hide the normal shell during active review. Do not use a desktop sidebar.

## Home

Recall title and Settings. Actionable due/new/weak counters; prominent Start Revision. Show resume panel only if an unfinished session exists, with its progress and Resume Session. Show domain shortcuts, today's completed reviews, and today's active learning time. No gamification or competition metrics.

## Session setup

Show counts for Due/New/Weak, choose Smart/Due/Weak/New, choose 5/10/20/All, recall timer toggle, and Begin Revision. Default to 10 unless changed in settings. Preserve a library scope if launched for a concept/domain.

## Active revision

Full screen, no branding or bottom navigation. Header has exit, current card/total, completion progress bar, pause, elapsed session time, and optional remaining recall time. Main content has knowledge location, interaction type, question and interaction. Feedback follows reveal/submit; assessment and suggested/manual rating follow feedback. Rating and separate Next Card are distinct actions. Completed-card progress is distinct from the current card index.

Pause hides the question, pauses both timers and retains the interaction state. Exit offers save/pause or return; ending early retains completed reviews. Restore unfinished sessions after app closure using persisted state and timestamps.

## Summary

Show completion state, completed reviews, active learning time, concepts covered, rating distribution, actual knowledge points needing attention, and expandable card history. Offer Practice Weak Cards and Return to Dashboard. Label extra practice separately from scheduled review. Avoid aggregate percentage scores.

## Library

Root presents total concept/card counts, domains with topic/concept counts, and search. Navigate Domain → Topic → Concept with back and interactive breadcrumbs. Search knowledge and card content without rendering a single unbounded flat list. Concept detail tabs:

- Overview: explanation, key knowledge, related concepts.
- Cards: cards, interaction type, independent revision status, expandable reference material, edit/remove.
- History: review times, cards, ratings, relevant review detail.

Support concept editing, related navigation, card create/edit/remove, scoped review, destructive confirmation, and history preservation for non-substantive edits. Reading alone never creates a review.

## Import

Paste JSON or choose a local JSON file. Validate first; preview concepts and cards with selection and expansion; classify additions, duplicates, conflicts, invalid and legacy/deferred types; explain errors; confirm before transaction; show result. Never silently overwrite. Keep all processing local.

## Progress

Period selector: seven days, thirty days, all time. Show completed reviews, concepts, active learning time, total cards (lifetime), activity, domain strength and frequently forgotten knowledge. New cards get neutral classification. Label period-specific metrics separately from current library totals. Strength is an estimate, not a measured guarantee of human retention.

## Settings

Learning: recall timer off/adaptive/fixed, default session size, option shuffling. Appearance: animation toggle and reduced-motion support. Data: approximate storage usage, card/review counts, last backup, full backup, restore, knowledge-only export, format guide, delete all. Explain local-only privacy. Before deletion, require confirmation and offer backup.

## Existing implementation observation (not target design)

The deployed legacy app was inspected at a 1212×799 CSS-pixel browser viewport. Starting revision rendered a 760px-wide review card; computed `.app` max-width was 1100px, `.page` and `.review-card` were 760px. The Recall branding header, footer and ordinary bottom navigation stayed visible during the active question. This reproduces the reported desktop-like revision experience. The proximate cause is the shared generic shell and wide app/page CSS constraints, not a viewport meta omission (the shell has `viewport-fit=cover`). The target requires the dedicated immersive full-screen session and approximately 480px content maximum; implement with a review-specific shell and mobile width constraints, then recheck 320/360/390/430px and wider viewport.
