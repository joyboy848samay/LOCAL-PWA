# Recall — UI and Learning Interaction Design

This document records the approved visual and card interaction requirements. It is a target design specification, not a claim that these requirements are implemented.

## 1. Visual identity

Recall should have a premium, minimal, monochromatic black-and-ivory appearance.

| Purpose | Color |
| --- | --- |
| Primary background | `#0A0A0A` |
| Secondary surfaces | `#171717` |
| Artifact and diagram surfaces | `#111111` |
| Primary text | `#FFFFF0` |
| Secondary text | `#A6A398` |
| Inactive text | `#777770` |
| Borders and separators | `#30302D` |
| Primary button background | `#FFFFF0` |
| Primary button text | `#0A0A0A` |
| Correct feedback | `#4ADE80` |
| Partial or missed feedback | `#FBBF24` |
| Incorrect feedback | `#F87171` |
| Correct feedback surface | `#12251A` |
| Incorrect feedback surface | `#2B1515` |
| Partial or missed feedback surface | `#292313` |

Visual rules:

- Black and ivory dominate. Green, amber, and red are reserved for meaningful learning feedback; avoid green-tinted application backgrounds.
- Avoid gradients, neon glows, and decorative shadows. Use subtle borders and moderately rounded corners.
- Use generous spacing, with typography and spacing establishing hierarchy.
- Use consistent outline icons; avoid unnecessary badges, labels, and decoration.
- Selected elements generally use an ivory background with black text. Unselected elements use charcoal surfaces with subtle borders.
- Matching connections are an approved exception to the monochromatic palette because distinct colors help identify relationships.

## 2. Mobile-first layout

Recall is primarily an Android mobile PWA.

- Design for mobile first, in a single-column layout.
- On larger screens, limit application content to approximately 480 CSS pixels. Do not introduce desktop sidebars or desktop-style revision layouts.
- Prevent horizontal page overflow. Keep long logs, commands, and technical artifacts inside their containers.
- Account for mobile keyboards, dynamic viewport heights, and safe areas.
- Provide touch targets of at least 44 by 44 CSS pixels. Do not rely on hover.
- Avoid excessively compact layouts and maintain readable text without requiring zoom.

The revision interface must be immersive and full-screen. During active revision, hide application branding, ordinary bottom navigation, and unrelated settings or dashboard controls. Show session progress, relevant timers, question content, and learning interactions. Restore normal navigation after leaving the session.

The approved session and screen requirements are detailed in [SCREEN_DESIGN.md](SCREEN_DESIGN.md).

## 3. Micro-interactions and animation

Small actions should receive immediate visual feedback. Animations must serve a functional purpose.

| Interaction | Expected animation | Suggested duration |
| --- | --- | --- |
| Button press | Subtle compression | 100 ms |
| Knowledge-point selection | Checkmark appearance and subtle scale | 120 ms |
| Option selection | Background and border transition | 150 ms |
| Rating suggestion change | Smooth highlight transition | 180 ms |
| Sequence reordering | Smooth positional movement | 180 ms |
| Answer reveal | Fade and slight upward movement | 200 ms |
| Matching connection | Animated line creation | 200 ms |
| Card transition | Subtle horizontal movement | 200 ms |
| Progress update | Smooth width transition | 250 ms |

Also animate words moving into and out of blanks; connection creation, replacement, and removal; sequence insertion, removal, and reordering; and transitions between question and feedback states. Avoid unnecessary layout shifts and continuous decorative animations. Prefer lightweight CSS transforms, opacity, and transitions. Do not add a heavy animation dependency without a demonstrated requirement. Respect reduced-motion preferences. Animations must never delay or prevent interaction. Durations are suggested defaults, not strict implementation benchmarks.

## 4. Shared card structure

All revision cards should follow a consistent visual structure:

1. Minimal session controls.
2. Session progress indicator.
3. Domain and topic context.
4. Card question.
5. Card-specific interaction.
6. Answer submission or reveal.
7. Corrective feedback.
8. Assessment and rating.
9. Progression to the next card.

The interaction remains the primary focus. Do not expose answers or corrective hints before submission unless the learning interaction explicitly requires it. Each card has an independent revision schedule. Knowledge category and interaction type are separate concepts.

## 5. Shared assessment principles

Recall prioritizes understanding over exact wording.

For subjective cards, reveal a reference answer, show independently selectable knowledge points, distinguish essential points from supporting details, suggest a revision rating, and permit manual override. Missing optional supporting details must not automatically prevent a Good rating. Essential points are defined for the actual question.

Rating meanings:

- **Again:** Unable to recall essential knowledge or demonstrated a critical misunderstanding.
- **Hard:** Partial understanding or substantial recall difficulty.
- **Good:** Recalled the essential knowledge correctly.
- **Easy:** Recalled the essential knowledge correctly and effortlessly.

For objective interactions, correctness contributes directly to the suggested rating. Correct guesses must not automatically count as strong understanding. Response speed alone never determines correctness. Store useful assessment details so frequently forgotten knowledge and recurring misconceptions can eventually be identified.

Deterministic per-type assessment and FSRS scheduling are specified in [LEARNING_ENGINE.md](LEARNING_ENGINE.md). FSRS integration remains subject to the recorded dependency feasibility blocker.

## 6. Card 01 — Conceptual recall

**Existing interaction identifier:** `active_recall`  
**Status:** Approved

**Purpose:** Test conceptual understanding through active mental recall.

**Question state:** Display a clear conceptual question. Do not require typing or provide hints. Let the learner formulate an answer mentally and provide a prominent **Reveal Answer** button.

**Feedback state:** Display a reference explanation and important knowledge points as selectable rows. Selected rows use ivory backgrounds, black text, and checkmarks; unselected rows use charcoal backgrounds. Allow the learner to indicate effortless recall and update the suggested rating as assessment selections change.

Support definitions, purposes, mechanisms, comparisons, technical details, and misconceptions. Do not require typing, exact text matching, or rigid percentage-based grading.

## 7. Card 02 — Short answer

**Existing interaction identifier:** `short_answer`  
**Status:** Deferred

Exact text matching cannot reliably evaluate semantic correctness, alternate wording, or partially correct understanding. Do not redesign or remove this interaction yet. Preserve existing stored cards and compatibility. A future decision will determine whether short-answer cards remain independent or convert to another interaction.

## 8. Card 03 — Command recall

**Existing interaction identifier:** `command`  
**Status:** Approved

**Purpose:** Recall commands, arguments, flags, and their practical purposes.

**Question state:** Display a realistic technical task. Example: “List listening TCP sockets using numeric ports and include process information.” Command input may be offered, but typing is not compulsory. Never execute learner-entered commands.

**Feedback state:** Display the reference command `ss -ltnp` and equivalent valid alternatives when appropriate, such as `ss -tlnp`, `ss -l -t -n -p`, and `netstat -ltnp` when available and appropriate. Provide an interactive, independently assessable breakdown:

- `ss`: socket inspection utility.
- `-l`: listening sockets.
- `-t`: TCP sockets.
- `-n`: numeric addresses and ports.
- `-p`: associated process information.

Include practical notes such as permissions needed to view process information.

Do not use exact command-string matching as the sole assessment method. Support equivalent syntax and alternative valid commands. Preserve monospace formatting, provide copy functionality where useful, contain long commands within the mobile viewport, and treat every explicitly requested capability as essential.

## 9. Card 04 — Single-choice MCQ

**Existing interaction identifier:** `mcq_single`  
**Status:** Approved

**Question state:** Show one question and full-width selectable option rows. Only one option may be selected; the learner can change it before submission. Selected options use ivory and black. Provide **Check Answer** and do not reveal correctness before submission.

**Feedback state:** Mark the correct option green and an incorrectly selected option red. Explain the correct answer and why the selected incorrect answer was wrong. Provide a suggested rating and manual override.

Shuffle options between revisions where appropriate; use plausible distractors. Distinguish correct guesses from confident understanding. Avoid unnecessary knowledge-point assessment for straightforward objective questions.

## 10. Card 05 — Multiple-choice MCQ

**Existing interaction identifier:** `mcq_multi`  
**Status:** Approved

**Question state:** Show a question with checkbox-style, selectable options. Show the number selected. Permit free selection and deselection before submission. Do not reveal the number of correct options unless explicitly required.

**Feedback state:** Use green for correctly selected options, amber for missed correct options, red for incorrectly selected options, and neutral styling for incorrect options correctly left unselected. Show compact Correct, Missed, and Incorrect counts and a concise explanation.

Consider omitted correct answers and incorrect selections. Selecting every option must not produce Good unless every option is genuinely correct. Support partial understanding and manual rating override.

## 11. Card 06 — Fill in the blank

**Existing interaction identifier:** `fill_blank`  
**Status:** Approved

Redesign this as word reconstruction rather than compulsory text entry.

**Question state:** Show one or more blanks and a shuffled word bank, including plausible distractors. The learner selects a blank and a word. Animate the word into the blank and automatically advance to the next empty blank. Allow inserted words to be replaced or removed; return removed words to the bank. Provide **Check Answers**.

**Feedback state:** Evaluate each blank independently, highlight correct and incorrect placements, and reveal correct terms for missed blanks. Provide a suggested rating and manual override.

The word bank intentionally makes this recognition-assisted. It avoids the limitations of exact text matching.

## 12. Card 07 — Sequence reconstruction

**Existing interaction identifier:** `sequence`  
**Status:** Approved

**Purpose:** Reconstruct workflows, protocols, procedures, and chronological relationships.

**Question state:** Show numbered vertical positions and shuffled available steps. Tapping a step inserts it. Permit drag-to-reorder, with accessible up/down controls as an alternative. Allow removing steps back to the available list. Animate insertion, removal, and reordering; use subtle vertical arrows to communicate sequence.

**Feedback state:** Highlight correct and incorrect positions, reveal the correct sequence, and explain the workflow.

Do not rely exclusively on exact-position scoring. Consider correctly ordered relationships so a single misplaced step does not necessarily invalidate the whole sequence. Use only questions whose expected order is meaningful and sufficiently unambiguous.

## 13. Card 08 — Matching

**Existing interaction identifier:** `matching`  
**Status:** Approved

Preserve the approved visual connection-based design; do not replace it with dropdown menus.

**Question state:** Show two columns of selectable items. The learner taps a left item, then its corresponding right item. Create a visible animated curved connection with matching endpoint indicators and connection colors. Permit changing and clearing connections. Show completed-pair count and provide **Check Matches**.

Suggested functional connection colors: blue `#60A5FA`, purple `#C4B5FD`, amber `#FBBF24`, and teal `#2DD4BF`.

**Feedback state:** Correct connections become green and incorrect connections red. Reveal correct relationships, show correctly matched pair count, and support partial assessment.

Prefer four to six pairs per mobile card. Shuffle both columns independently where appropriate. Keep lines aligned with endpoints; handle long labels. Do not rely solely on color to distinguish connections.

## 14. Card 09 — Diagram

**Existing interaction identifier:** `diagram`  
**Status:** Deferred

A diagram must eventually support more than connecting nodes. Potential future families include packet and file header reconstruction; layer reconstruction; architecture labeling; relationship graphs; flow diagrams; tree reconstruction; state diagrams; and memory representation. Potential subject areas include networking, Linux, Kali Linux, Windows, operating system internals, digital forensics, and security architecture.

The long-term direction is a reusable structured diagram engine. ChatGPT should generate diagram knowledge through JSON rather than arbitrary rendering code.

Unresolved concerns include mobile layout, node positioning, relationship ambiguity, alternative valid answers, field dimensions, header bit widths, answer leakage, import validation, and complex graph rendering. Do not implement the proposed engine yet. Preserve existing diagram functionality and stored data.

## 15. Card 10 — Scenario-based learning

**Existing interaction identifier:** `scenario`  
**Status:** Approved

**Purpose:** Test practical reasoning, troubleshooting, and investigation decisions.

**Question state:** Display a realistic scenario in a distinct charcoal surface with readable contextual key-value information and a practical question. Permit mental reasoning without compulsory typing and provide **Reveal Analysis**.

Example: a SIEM reports repeated failed authentication attempts followed by a successful login from an unfamiliar IP. Context may include account, attempt count, login time, and source IP.

**Feedback state:** Display reference reasoning, explain possible conclusions and limitations, and present independently selectable reasoning or investigation points. Allow effortless-recall assessment and generate a suggested rating.

Support multiple valid approaches. Distinguish essential reasoning from optional investigation steps. Avoid presenting hypotheses as confirmed facts, requiring one rigid sequence, or losing track of frequently missed reasoning points.

## 16. Card 11 — Artifact interpretation

**Existing interaction identifier:** `artifact`  
**Status:** Approved

**Purpose:** Develop practical evidence-reading and technical interpretation skills.

Supported content may include Linux and Windows logs, authentication events, command output, configuration files, JSON and XML, network traffic details, registry information, and digital forensic artifacts.

**Question state:** Provide a dedicated artifact viewer with artifact name or source, monospace content, line numbers where appropriate, copy control, preserved formatting, and appropriate syntax highlighting. Show an interpretation question. Do not highlight answer-specific evidence before revealing the answer.

**Feedback state:** Highlight important evidence, show extracted key-value information, provide a reference interpretation, and show independently selectable knowledge and observation points. Permit effortless-recall assessment and generate a suggested rating.

Preserve original artifact content. Do not silently alter raw evidence. Distinguish observations from hypotheses and avoid conclusions unsupported by the artifact. Keep long lines and large artifacts inside the mobile viewport, allowing contained scrolling. Syntax highlighting must not reveal answers accidentally.

Scenario cards test what the learner would do. Artifact cards test what the available evidence actually demonstrates.

## 17. Approved and deferred interactions

**Approved:** Conceptual recall (`active_recall`), command recall (`command`), single-choice MCQ (`mcq_single`), multiple-choice MCQ (`mcq_multi`), fill in the blank (`fill_blank`), sequence reconstruction (`sequence`), matching (`matching`), scenario-based learning (`scenario`), and artifact interpretation (`artifact`).

**Deferred:** Short answer (`short_answer`) and diagram (`diagram`). Deferred interactions must not be deleted or redesigned without approval.

## 18. Approved interaction refinements and boundaries

- The visible name for `active_recall` is **Conceptual Recall**; keep the identifier compatible.
- Command recall treats all explicitly requested capabilities as essential, supports equivalent flag order and valid alternatives, and never executes entered text.
- Single-choice options may shuffle only if stable option IDs preserve correctness. Correct guesses may suggest Hard; wrong answers normally suggest Again, subject to override.
- Multi-choice feedback separates correct selections, missed correct options, false selections, and correctly rejected distractors. Selecting everything cannot earn Good unless all options are correct.
- Fill blanks use instance IDs for repeated identical words, allow alternative valid terms, and evaluate each blank separately.
- Sequence scoring honors valid before/after relationships and alternatives, not only absolute position.
- Matching stays connection-based. Its lines must remain aligned through scroll, resize, and orientation change; connections also need endpoint/label cues so color is not the only signal.
- Scenario feedback accepts multiple valid approaches and clearly labels hypotheses.
- Artifact raw content is preserved; evidence locators should be stable lines or structured-field paths; no evidence highlight is shown before reveal.
- Short answer and diagram are legacy/deferred. Preserve data and compatibility; do not redesign, remove, or destructively convert them.

Animation is functional only: use suggested timings in §3, animate blank word movement and connection replacement/removal, avoid layout shifts, and never delay input. Include an app animation setting and honor `prefers-reduced-motion`.

The approved product scope is documented in [PRODUCT_SPECIFICATION.md](PRODUCT_SPECIFICATION.md). Approved screens are in [SCREEN_DESIGN.md](SCREEN_DESIGN.md); learning and scheduling rules are in [LEARNING_ENGINE.md](LEARNING_ENGINE.md); unresolved technical choices and migration boundaries are in [MIGRATION_PLAN.md](../engineering/MIGRATION_PLAN.md). The current implementation does not yet satisfy all of this target specification.
