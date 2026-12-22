# JSON schema and compatibility

## Status

Schema v2 is the approved structured knowledge format. The current development branch validates v1 and v2 and normalizes v2 records for rendering while preserving legacy fields. V1 import remains supported. The v2 fixture covers all nine approved redesigned interactions. Runtime import and browser persistence still need browser verification. Complete knowledge packages never contain a user's scheduler state. A full Recall backup is a separate format with schedules, history, preferences, unfinished sessions, and explicit backup/database versions.

## Common v2 package

```json
{
  "schemaVersion": 2,
  "concepts": [
    {
      "id": "optional-stable-concept-id",
      "domain": "Networking",
      "topic": "TCP",
      "name": "TCP connection establishment",
      "explanation": "TCP establishes a connection using a three-way handshake.",
      "relatedConcepts": ["TCP flags", "Sequence numbers"],
      "cards": [
        {
          "id": "optional-stable-card-id",
          "contentVersion": 1,
          "category": "mechanism",
          "interaction": "active_recall",
          "prompt": "Explain the TCP three-way handshake.",
          "answer": "SYN, SYN-ACK, ACK.",
          "explanation": "The endpoints synchronize and acknowledge sequence numbers.",
          "knowledgePoints": [
            {"id":"client-syn","text":"Client sends SYN.","essential":true},
            {"id":"server-synack","text":"Server responds with SYN-ACK.","essential":true},
            {"id":"client-ack","text":"Client responds with ACK.","essential":true},
            {"id":"tcp-options","text":"SYN packets can negotiate TCP options.","essential":false}
          ],
          "misconceptions": [
            {"id":"two-packets","text":"The handshake has only two packets.","critical":true}
          ],
          "recallSeconds": 30
        }
      ]
    }
  ]
}
```

IDs are stable when supplied; the app assigns stable local IDs when absent and retains them in subsequent exports. `contentVersion` distinguishes substantive revisions to card content, not reviews. Scheduling identifiers/state stay outside this portable package. `domain`, `topic`, names, prompts, answer, and explanation are bounded plain text; no HTML/JS is accepted for execution.

## Interaction-specific v2 fields

Use fields only for the matching `interaction`; reject contradictory or malformed data. All IDs within a card are unique.

- **`command`:** `{ "reference": "ss -ltnp", "alternatives": [{"text":"ss -tlnp","note":"Equivalent flag order"}], "components": [{"id":"listen","token":"-l","meaning":"Listening sockets","essential":true}], "notes": ["Process details may require elevated permissions."] }`. The prompt is the practical task. Components can be selected independently; alternatives are not exact-string grading tokens.
- **`mcq_single` / `mcq_multi`:** `options: [{id,text,explanation?}]`, `correctOptionIds: [id,...]`, and optional per-card explanation. Single has exactly one correct ID; multi has one or more. IDs remain stable if options shuffle. MCQ cards may include explicit `guessSensitive` guidance for rating, not altered correctness.
- **`fill_blank`:** `blanks: [{id, acceptedAnswers:[string,...], wordItemIds:[id,...]}]`, `wordBank: [{id,text,distractor?:boolean}]`. A word-bank item is an instance, so repeated identical words can have separate IDs. A blank may reference multiple acceptable item IDs/answers; validation rejects impossible or ambiguous assignments unless equivalent arrangements are explicitly represented.
- **`sequence`:** `steps: [{id,text}]`, `orderingConstraints: [{beforeId,afterId}]`. Constraints encode required relative order while allowing unconstrained alternatives. If all positions are strict, all adjacent constraints can be listed. Avoid silently treating an ambiguous sequence as a unique answer.
- **`matching`:** `pairs: [{id,left:{id,label},right:{id,label}}]`. Stable endpoint IDs drive scoring; presentation order is independently shuffled. Match relationships are one-to-one unless a future schema version explicitly allows otherwise.
- **`scenario`:** `scenarioContext: [{id,label,value}]`; question in `prompt`; reference analysis in `answer`/`explanation`; essential/optional `knowledgePoints` and `misconceptions` express multiple valid reasoning approaches without embedding executable workflows.
- **`artifact`:** `artifact: {name,source,content,format?,evidence:[{id,locator:{line?,jsonPointer?},observation,knowledgePointIds?}]}`. `content` is the immutable raw artifact text. Locators are stable and point to evidence; evidence and answer-specific highlighting are not rendered before reveal. Optional extracted facts can use key/value pairs. Format is a display hint from an allowlist, never executable code.
- **`active_recall`:** common `knowledgePoints`/`misconceptions`; mental recall and reveal.
- **`short_answer` and `diagram`:** legacy v1 data remain readable and round-trippable. No new interaction redesign is part of this schema milestone; do not silently convert or drop fields.

Common optional `recallSeconds` is an integer from 5 through 600, overriding the adaptive default. Categories remain distinct from interaction types. Existing category identifiers remain compatible.

## Current implemented v1

Remote `main` baseline validates `{schemaVersion:1,concepts:[...]}`. The development branch additionally validates `{schemaVersion:2,concepts:[...]}`. Concept fields: `domain`, `topic`, `name`, `explanation`, optional `relatedConcepts`, non-empty `cards`. Card fields: `category`, `interaction`, `prompt`, `answer`, optional `explanation`, `code`, `options`, `correct`, `acceptedAnswers`, `steps`, `pairs`, `nodes`, `edges`, and `recallSeconds`. Categories are `definition`, `purpose`, `mechanism`, `technical_detail`, `command`, `artifact`, `comparison`, `sequence`, `practical_application`, `misconception`, `interpretation`. Interactions are `active_recall`, `short_answer`, `command`, `mcq_single`, `mcq_multi`, `fill_blank`, `sequence`, `matching`, `diagram`, `scenario`, `artifact`. Current bounds include 500 concepts, 2,000 cards, max 100 cards/concept, bounded text, and 5–600 seconds. Verify exact validation against `model.js`; v1 example is `docs/example-cards-v1.json`.

## Import and version rules

1. Parse bounded JSON only; never evaluate/import HTML or JavaScript. Render user/import strings as text nodes.
2. Validate schema and size before preview. Return path-specific errors.
3. Normalize v1/v2 into the domain model without changing existing IDs or schedules. The import preview classifies new domain/topic/concept, existing concept, exact duplicate, conflict, invalid, and legacy/deferred types.
4. Skip exact duplicates by default; merge explicitly; replacement requires confirmation and preserves the existing card identity/history/schedule according to documented content-edit policy.
5. A failed validation or IndexedDB transaction makes no partial changes. v2 source validation/preview exists; transaction behavior is not browser-verified yet. Selected conflicts are opt-in and use the existing card identity, schedule and review history.
