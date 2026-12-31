# BriefReady (frontend)

From vague requests to clear project briefs.

React, Vite, JavaScript, Tailwind CSS v4, React Router, Fetch API and Lucide icons. The backend is a separate Express project.

## Setup

Requires Node.js 22.12 or newer.

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev              # http://localhost:5173
```

| Variable | Meaning | Example |
|---|---|---|
| `VITE_API_BASE_URL` | Backend base URL, without `/api/analyze` | `http://localhost:4000` |

Restart the dev server after changing `.env`. Vite reads the value at build time.

`npm run build` writes the site to `dist/`. On a static host, rewrite all routes to `index.html` so that refreshing `/brief` works.

## Structure

```
src/
  components/  reusable UI
  pages/       the five screens
  layouts/     sidebar shell
  services/    api.js (all backend communication)
  hooks/       request and clipboard state
  context/     current analysis and history
  utils/       response handling, validation, highlighting, copy, PDF
```

Theme colours are in `src/index.css`.

## Backend integration

`POST {VITE_API_BASE_URL}/api/analyze` with `{ "projectName": string, "requestText": string }`.
`projectName` may be an empty string. `requestText` is 20 to 5000 characters.

The response follows the agreed contract: `success`, and `data` with `originalRequest`, `summary`, `requirements`, `deliverables`, `questions` and `generatedBrief`.
All three arrays under `requirements` must be present, or the app shows an error.

### Backend checklist

- **Enable CORS** for the frontend origin (for example `app.use(cors({ origin: 'http://localhost:5173' }))`).
- `sourceText` should be copied **word for word** from the request for confirmed and unclear items, so it can be highlighted.
- `priority` is `high`, `medium` or `low`.
- On failure, the backend returns `{ "success": false, "error": { "code": "...", "message": "Readable message" } }` (the frontend also accepts `{ "success": false, "error": "Readable message" }`).
- On macOS, port 5000 is often taken by AirPlay Receiver, so the backend defaults to port 4000.

### Inner shapes confirmed with the backend

- `questions.high/medium/low`: arrays of strings (the frontend also accepts objects with `question`, `text` or `title`).
- `deliverables`: arrays of strings (the frontend also accepts objects with `title` and `description`).
- `generatedBrief`: the backend sends `overview`, `objectives`, `deliverables`, `functionalRequirements`, `designRequirements`, `technicalRequirements`, `timeline`, `contentResponsibilities`, and `acceptanceCriteria` (each a string or array of strings). The frontend also accepts `projectOverview`, `projectObjectives`, and `confirmedDeliverables`.

## Vercel deployment

1. Import the frontend folder (`briefready-frontend`) into Vercel (Framework Preset: **Vite**).
2. Build command: `npm run build`, Output directory: `dist`.
3. Add environment variable `VITE_API_BASE_URL` pointing to your Render backend URL (no trailing slash or `/api/analyze`), e.g. `https://briefready-backend.onrender.com`.
4. `vercel.json` is already included to rewrite client-side routes (`/new`, `/analysis`, `/brief`, `/questions`) to `index.html`.
5. After deploying, set the backend's `CORS_ORIGIN` on Render to your exact Vercel URL (e.g. `https://briefready.vercel.app`) and redeploy if needed.

A missing brief section shows "To be confirmed". Two exceptions use other backend data: the overview falls back to `summary`, and confirmed deliverables fall back to `deliverables`.

## Behaviour to know

- There are no fake results. "Fill in a sample request" only fills the form; analysis still calls the backend.
- History (last 8), edits and unsaved drafts are stored in the browser's `localStorage`. Clear site data before a demo on a shared machine.
- Reclassifying an item to Confirmed or Unclear requires wording that appears in the request. The brief and questions are not regenerated (there is no endpoint for it), so the app asks you to review them.
- "Export as PDF" opens the print dialog. Choose **Save as PDF**.
