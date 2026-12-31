# BriefReady API

Base URL (local): `http://localhost:4000`. All responses are JSON.

## POST /api/analyze

Header: `Content-Type: application/json`

| Field | Type | Required | Rules |
|---|---|---|---|
| `requestText` | string | yes | Not blank. At most `MAX_REQUEST_CHARS` (default 10000). Plain text. |
| `projectName` | string | no | At most 120 characters. Used in `generatedBrief.overview`. |

### Types

| Path under `data` | Type |
|---|---|
| `originalRequest`, `summary` | string |
| `requirements.confirmed`, `.unclear`, `.missing` | Requirement[] |
| `deliverables` | string[] (empty if none confirmed) |
| `questions.high`, `.medium`, `.low` | string[] |
| `generatedBrief.overview`, `.timeline`, `.contentResponsibilities`, `.acceptanceCriteria` | string |
| `generatedBrief.objectives`, `.deliverables`, `.functionalRequirements`, `.designRequirements`, `.technicalRequirements` | string[] (`["To be confirmed"]` if none) |

**Requirement** (all strings): `id`, `title`, `description`, `sourceText`, `status` (`confirmed` \| `unclear` \| `missing`), `priority` (`high` \| `medium` \| `low`), `explanation`.

### Conventions for the frontend

- **Exclusions** are in `confirmed` with a title starting `Exclusion: `. Do not show them as things to build. They also appear in `functionalRequirements` as `Excluded: ...`.
- **Unclassified phrases** are in `unclear` with the title `Not categorised`.
- **Missing items** have `sourceText: "To be confirmed"`. Do not show it as a quotation.
- **One sentence can support several items**, so `sourceText` may repeat. Use `id` as the React key. Ids are only unique within one response.
- Render all text as plain text.

### Example

Request:

```json
{
  "projectName": "Northstar Learning Website",
  "requestText": "Build a modern website. Maybe add online payments. Do not include a blog."
}
```

Response `200` (actual output):

```json
{
  "success": true,
  "data": {
    "originalRequest": "Build a modern website. Maybe add online payments. Do not include a blog.",
    "summary": "Website project requiring clarification.",
    "requirements": {
      "confirmed": [
        {
          "id": "req-001",
          "title": "Website development",
          "description": "Build a modern website",
          "sourceText": "Build a modern website",
          "status": "confirmed",
          "priority": "high",
          "explanation": "Website development is explicitly stated in the request."
        },
        {
          "id": "req-002",
          "title": "Exclusion: Blog",
          "description": "Blog is excluded from the project scope",
          "sourceText": "Do not include a blog",
          "status": "confirmed",
          "priority": "high",
          "explanation": "The client explicitly excludes blog."
        }
      ],
      "unclear": [
        {
          "id": "req-003",
          "title": "Design style: \"modern\"",
          "description": "Build a modern website",
          "sourceText": "Build a modern website",
          "status": "unclear",
          "priority": "low",
          "explanation": "\"modern\" is not defined in measurable terms."
        },
        {
          "id": "req-004",
          "title": "Online payments",
          "description": "Maybe add online payments",
          "sourceText": "Maybe add online payments",
          "status": "unclear",
          "priority": "high",
          "explanation": "Client has not confirmed online payments (uncertain wording: \"Maybe\")."
        }
      ],
      "missing": [
        {
          "id": "req-005",
          "title": "Required pages",
          "description": "The list of pages is not specified",
          "sourceText": "To be confirmed",
          "status": "missing",
          "priority": "high",
          "explanation": "The request does not mention required pages."
        },
        {
          "id": "req-006",
          "title": "Deadline",
          "description": "Deadline to be confirmed",
          "sourceText": "To be confirmed",
          "status": "missing",
          "priority": "high",
          "explanation": "The request does not mention deadline."
        },
        {
          "id": "req-007",
          "title": "Budget",
          "description": "Budget to be confirmed",
          "sourceText": "To be confirmed",
          "status": "missing",
          "priority": "medium",
          "explanation": "The request does not mention budget."
        },
        {
          "id": "req-008",
          "title": "Target audience",
          "description": "Target audience to be confirmed",
          "sourceText": "To be confirmed",
          "status": "missing",
          "priority": "medium",
          "explanation": "The request does not mention target audience."
        },
        {
          "id": "req-009",
          "title": "Content responsibilities",
          "description": "Content responsibilities to be confirmed",
          "sourceText": "To be confirmed",
          "status": "missing",
          "priority": "medium",
          "explanation": "The request does not mention content responsibilities."
        },
        {
          "id": "req-010",
          "title": "Acceptance criteria",
          "description": "Acceptance criteria to be confirmed",
          "sourceText": "To be confirmed",
          "status": "missing",
          "priority": "medium",
          "explanation": "The request does not mention acceptance criteria."
        },
        {
          "id": "req-011",
          "title": "Responsibilities and approvals",
          "description": "Responsibilities and approvals to be confirmed",
          "sourceText": "To be confirmed",
          "status": "missing",
          "priority": "medium",
          "explanation": "The request does not mention responsibilities and approvals."
        },
        {
          "id": "req-012",
          "title": "Reference examples",
          "description": "Reference examples to be confirmed",
          "sourceText": "To be confirmed",
          "status": "missing",
          "priority": "low",
          "explanation": "The request does not mention reference examples."
        }
      ]
    },
    "deliverables": [
      "Website development"
    ],
    "questions": {
      "high": [
        "Should online payments be included in this project?",
        "Which pages are required?",
        "What is the deadline?"
      ],
      "medium": [
        "What is the budget?",
        "Who is the target audience?",
        "Who provides the content (text, images, videos)?",
        "What are the acceptance criteria for calling the project complete?",
        "Who is responsible for reviews and approvals?"
      ],
      "low": [
        "What does \"modern\" mean to you? Please describe the preferred style, colours and typography.",
        "Are there example websites or apps you would like us to reference?"
      ]
    },
    "generatedBrief": {
      "overview": "Northstar Learning Website. Confirmed scope: Website development. Explicitly excluded: Blog.",
      "objectives": [
        "To be confirmed"
      ],
      "deliverables": [
        "Website development"
      ],
      "functionalRequirements": [
        "Excluded: Blog"
      ],
      "designRequirements": [
        "To be confirmed"
      ],
      "technicalRequirements": [
        "To be confirmed"
      ],
      "timeline": "To be confirmed",
      "contentResponsibilities": "To be confirmed",
      "acceptanceCriteria": "To be confirmed"
    }
  }
}
```

### React example

```js
export async function analyze(projectName, requestText) {
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projectName, requestText }),
  });
  const body = await res.json();
  if (!body.success) throw new Error(body.error.message);
  return body.data;
}
```

## GET /api/health

```json
{ "success": true, "data": { "status": "ok", "uptimeSeconds": 12 } }
```

## GET /api/info

Returns name, tagline, version, engine type, `maxRequestChars` (useful for a character counter) and the endpoint list.

## Errors

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "requestText is required.",
    "details": [{ "field": "requestText", "message": "requestText is required." }]
  }
}
```

`details` is present only for validation errors.

| Status | Code | Cause |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Missing, blank, wrong type or binary input |
| 400 | `INVALID_JSON` | Malformed JSON |
| 403 | `HTTPS_REQUIRED` | Plain HTTP while `ENFORCE_HTTPS=true` |
| 404 | `NOT_FOUND` | Unknown route |
| 405 | `METHOD_NOT_ALLOWED` | Wrong HTTP method |
| 413 | `REQUEST_TOO_LONG` | `requestText` over the character limit |
| 413 | `PAYLOAD_TOO_LARGE` | Body over the byte limit |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | Not `application/json` |
| 500 | `INTERNAL_ERROR` | Unexpected failure |
