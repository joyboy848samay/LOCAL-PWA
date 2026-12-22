# Android physical acceptance checklist

Status: **Not yet performed for this redesign.** Complete this checklist on the product owner's Android phone after a verified development preview or release is available. Use a throwaway test dataset. Do not enter personal knowledge during testing.

For each case, fill in **Actual**, select **Pass** or **Fail**, and record an issue ID for failures. Test fields are intentionally left blank.

## Device and build record

- Device / model: ____________________
- Android version: ____________________
- Browser and version: ____________________
- Install source / exact preview URL: ____________________
- Test date: ____________________
- Build commit: ____________________

## Home and navigation

| ID | Test | Exact actions | Expected | Actual / result |
|---|---|---|---|---|
| AND-HOME-01 | Install and launch | Open the HTTPS preview in Chrome; use the browser's install/add-to-home-screen action; launch Recall from the home screen. | Standalone app opens without a backend or account prompt; title and navigation are readable. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-HOME-02 | Dashboard actions | Tap Due, New, Weak, Start revision, Import knowledge, and a domain shortcut. Return Home between checks. | Each count opens setup with the relevant mode; shortcuts open their intended screen/scope. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-NAV-01 | Primary navigation | Open Home, Library, Import, and Progress from the bottom navigation; use Android Back. | Correct screen appears; back returns to the prior library level or home without losing data. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-NAV-02 | Settings | Open settings from the gear control and return. | Settings are reachable; normal app header and navigation return after leaving revision. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-MOB-01 | Viewport and touch | Check portrait widths approximately 320, 360, 390, and 430 CSS px if device/browser tools allow. Tap small and primary controls. | No horizontal page overflow; text remains legible; controls are comfortable to tap; app stays single-column. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-MOB-02 | Safe area and keyboard | Use a text field near the bottom; open and dismiss the Android keyboard; rotate if supported. | Keyboard does not hide the active field or primary action; safe areas remain usable; page scrolls normally. | Actual: ______ Pass / Fail: ____ Issue: ____ |

## Import and local data

| ID | Test | Exact actions | Expected | Actual / result |
|---|---|---|---|---|
| AND-IMP-01 | Version 2 file import | In Import choose the bundled v2 example file, validate, inspect preview, leave duplicates/conflicts untouched, confirm. | Preview lists the nine supported interaction types; data saves locally and library reflects the import. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-IMP-02 | Clipboard paste | Copy a valid small schema-v2 package; use Paste clipboard; validate and inspect it. | Clipboard JSON is parsed and previewed; no network is required. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-IMP-03 | Invalid and duplicate imports | Validate malformed JSON, then validate the same valid package twice. | Malformed data gives a clear error without writing; exact duplicate cards are identified and skipped by default. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-IMP-04 | Conflict safety | Preview changed content for an existing card and concept; do not select replacement. | Existing content, schedule, and history remain unchanged; replacement requires explicit selection and confirmation. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-LIB-01 | Hierarchy and search | Browse Domain → Topic → Concept; use breadcrumbs/back; search by a prompt fragment and domain. | Each level opens correctly; search finds relevant concepts/cards without a flat unbounded list. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-LIB-02 | Concept detail and history | Open a concept; view Overview, Cards, and History; expand card reference details. | Context and related concepts show; card status and recorded reviews show; reading alone adds no review. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-LIB-03 | Edit and delete | Edit non-substantive concept text; then edit card content; test card deletion only with disposable data and confirm. | Ordinary edit preserves history; substantive card edit resets live schedule safely; destructive action requests confirmation. | Actual: ______ Pass / Fail: ____ Issue: ____ |

## Revision setup and common session controls

| ID | Test | Exact actions | Expected | Actual / result |
|---|---|---|---|---|
| AND-REV-01 | Setup modes and sizes | Open Start revision; inspect Smart, Due, Weak, New and 5/10/20/All; begin a small New session. | Eligible counts and selected mode/size are clear; queue contains no duplicate initial cards. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-REV-02 | Immersive session | During an active session inspect header, progress, timer, pause, question, and navigation. | Bottom navigation and branding are hidden; progress counts completed cards; question and interaction are primary. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-REV-03 | Rating and next | Reveal/submit a response, select a rating, then wait before choosing Next card. | Rating selection does not advance; Next is separate; completed review is retained. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-REV-04 | Pause and resume | Pause mid-question, resume; then background Recall for a short interval and return. | Question is hidden while paused; answer state is preserved; timers pause and resume from timestamps. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-REV-05 | Restart recovery | Start a session, close the PWA or reload, reopen, and use Resume. | Current card, queued progress, answers, and timer remainder recover without duplicating a review. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-REV-06 | Exit and summary | Exit an unfinished session and resume it; finish another session and inspect the summary. | Completed reviews remain; unfinished work can resume; summary shows concepts, ratings, active time, and missed points. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-REV-07 | Timer settings | Test adaptive and fixed duration, timer disabled, card override, expiration, and pause. | Expiry reveals/evaluates the current interaction without forcing Again; entered/selected work is retained; pause stops countdown. | Actual: ______ Pass / Fail: ____ Issue: ____ |

## Approved card interactions

Use a fresh sample card for each case. After feedback, rate and advance. Also try one partial or incorrect response where noted.

| ID | Interaction | Exact actions | Expected | Actual / result |
|---|---|---|---|---|
| AND-CARD-01 | Conceptual Recall | Read prompt; do not type; reveal; select essential points; leave optional point out; choose a rating. | No answer hint before reveal; optional omission can still suggest Good; misconception is separately selectable. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-CARD-02 | Command recall | Enter an equivalent command with reordered flags; reveal reference; assess command components. | Input is never executed; equivalent alternative and component explanations show; typing is optional. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-CARD-03 | Single-choice MCQ | Select correct option; check; then test one wrong option on another card. | Correct/wrong feedback and explanation appear after check; correct guess is not automatically Easy/Good. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-CARD-04 | Multiple-choice MCQ | Select a correct subset; check; test a missed answer and a false selection. | Selected, missed, incorrect, and neutral cases are distinct; counts are accurate; selecting every option is not rewarded as Good. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-CARD-05 | Fill in the blank | Assign bank words to multiple blanks, replace one, remove one, and submit a partial attempt. | Words move into blanks; removed words return; accepted alternatives and each blank's result are clear. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-CARD-06 | Sequence | Use tap/up/down to reorder; where supported, drag; remove/reinsert if available; submit correct and partial order. | Accessible controls work without drag; ordering constraints are explained and partial credit is sensible. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-CARD-07 | Matching | Connect every pair, change one connection, clear/reset, reconnect, and check. | Lines follow endpoints after scroll/resize; live pair count is correct; correct, wrong, and missing pairs are distinguishable. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-CARD-08 | Scenario | Read structured context; reveal analysis; select reasoning points; select a critical misconception on a second attempt. | Confirmed facts and hypotheses remain distinct; multiple reasoning points can be assessed without compulsory typing. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-CARD-09 | Artifact interpretation | Inspect raw log/output before reveal; copy it; reveal evidence and observations; scroll long content. | Original text is preserved; answer highlighting appears only after reveal; evidence lines and observations are readable. | Actual: ______ Pass / Fail: ____ Issue: ____ |

## Progress, settings, backup, and offline

| ID | Test | Exact actions | Expected | Actual / result |
|---|---|---|---|---|
| AND-PROG-01 | Progress periods | View 7 days, 30 days, and All time; expand a domain; inspect forgotten points. | Period activity is separate from current library totals; New is neutral; strength is described as an estimate. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-SET-01 | Preferences | Toggle timer, fixed/adaptive duration, default session size, option shuffle, animation; enable Android reduced motion. | Each setting persists after restart; reduced motion is respected; animation setting removes nonessential transitions. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-DATA-01 | Full backup/restore | Create a full backup, make a disposable change, restore the file, confirm replacement. | Restore preview/counts are accurate; concepts, cards, schedules, reviews, preferences and unfinished session return. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-DATA-02 | Knowledge-only export | Export knowledge only; inspect that no personal scheduling/review history is present. | Knowledge hierarchy and card content are exported without private review/scheduler state. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-DATA-03 | Delete local data | Create/export backup first; use Delete all local data and confirm; relaunch. | Explicit backup/confirmation path is shown; local knowledge/reviews/settings are removed. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-PWA-01 | Offline launch and revision | Install once, enable airplane mode, launch, browse, review, and import a local JSON file. | Installed app shell and local data work without network; all operations remain local. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-PWA-02 | Update and persistence | Go online, load the updated build, verify cards/reviews, then go offline and relaunch. | Update does not intentionally erase local database/history; offline app still starts. | Actual: ______ Pass / Fail: ____ Issue: ____ |
| AND-PWA-03 | Storage pressure | Inspect storage estimate and persistent-storage request behavior in settings; do not clear browser data. | App explains estimates and browser storage limits; user can make a backup; no guarantee of permanence is implied. | Actual: ______ Pass / Fail: ____ Issue: ____ |

## Results summary

- Passed: ____ / ____
- Failed: ____
- Issue references: ____________________
- Notes: ____________________________________________________________________
- Owner acceptance: ____________________ Date: ____________________
