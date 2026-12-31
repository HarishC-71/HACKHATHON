# BriefReady Backend

**From vague requests to clear project briefs.**

An Express API that analyses a client's project request with transparent rules. It uses no database, no external AI and no LLM.

## Quick start

Requires Node.js 20 or later.

```bash
npm ci
cp .env.example .env
npm run dev      # http://localhost:4000
npm test
```

```bash
curl -X POST http://localhost:4000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"projectName":"Demo","requestText":"Build a modern website. Maybe add online payments. Do not include a blog."}'
```

## Documentation

- [API reference and frontend integration](docs/API.md)
- [Deployment](docs/DEPLOYMENT.md)

## Structure

| Path | Responsibility |
|---|---|
| `src/routes/` | Endpoints, content type and method checks |
| `src/controllers/` | Request and response handling |
| `src/services/` | Orchestrates the analysis |
| `src/analyzers/` | Clause splitting, extraction, missing information, questions, brief |
| `src/rules/` | Vocabulary, request cues, negation, uncertainty, vagueness, project fields |
| `src/validators/` | Input validation (express-validator) |
| `src/middleware/` | Error handling |
| `tests/` | API tests (Node's built-in test runner) |

## How classification works

1. The text is split into sentences and clauses. Each keeps its position, so `sourceText` is always an exact slice of the original.
2. Vocabulary rules find **what** is mentioned.
3. Status is decided separately, by **how** it is mentioned, in this order:

| Evidence | Result |
|---|---|
| Negation linked to the item ("no blog") | Confirmed exclusion |
| Negation that cannot be linked safely | Not categorised |
| Uncertainty, condition or question ("maybe", "if", "?") | Unclear |
| Request cue ("build", "we need", "should include") | Confirmed |
| Keyword with no cue ("Blog.", "I love their gallery") | Not categorised |

4. Conflicting statements about one topic become Unclear.
5. Questions are generated only from unclear and missing information.

## Design choice: when in doubt, do not confirm

A missed confirmation costs one extra question to the client. A false confirmation puts unagreed work into the brief.

## Known limitations

- English only.
- Only topics in `src/rules/catalog.rules.js` are recognised. Add an entry there to teach it a new feature.
- Rules do not understand meaning. Sarcasm, long nested sentences and unusual phrasing can be misread, so a person should review the brief.
- Pronouns are not resolved: in "We have no logo. Design one." neither sentence is classified.
- Polite questions ("Can you build a website?") are deliberately marked Unclear.
- Unrecognised items inside long lists are not always reported.

## Privacy and security

- Request text is held in memory only while being analysed. It is not stored or logged by this app. Check your hosting platform's own logging settings.
- Error responses contain no stack traces and never echo request content.
- Text is returned unchanged inside JSON. React escapes it by default; **do not render it with `dangerouslySetInnerHTML`**.
- CORS restricts browsers only. It is not authentication. There is no rate limiting; add it before wider public use.
