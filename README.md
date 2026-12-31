# BriefReady

**From vague requests to clear project briefs.**

An integrated full-stack hackathon application with:

- **Frontend (`briefready-frontend/`)**: React 19, Vite, Tailwind CSS v4, React Router, Lucide Icons.
- **Backend (`briefready-backend/`)**: Node.js 20+, Express 5, express-validator, CORS, transparent rule-based requirement analysis engine (no external AI/LLM, no database, no request storage).

## Local Development

Run both servers independently in two terminals:

### 1. Backend (`http://localhost:4000`)

```bash
cd briefready-backend
npm ci
cp .env.example .env    # already configured for local development
npm run dev
```

Verify backend health & tests:

```bash
npm test
curl http://localhost:4000/api/health
```

### 2. Frontend (`http://localhost:5173`)

```bash
cd briefready-frontend
npm ci
cp .env.example .env    # VITE_API_BASE_URL=http://localhost:4000
npm run dev
```

Open `http://localhost:5173` in your browser.

## Production Build Commands

### Backend

```bash
cd briefready-backend
npm ci --omit=dev
npm start
```

### Frontend

```bash
cd briefready-frontend
npm ci
npm run build           # outputs static bundle to dist/
npm run preview         # optional local preview of dist/
```

## Environment Variables

### Backend (`briefready-backend/.env`)

| Variable | Local Default | Production (Render) |
|---|---|---|
| `NODE_ENV` | `development` | `production` |
| `PORT` | `4000` | leave unset (Render injects it) |
| `CORS_ORIGIN` | `http://localhost:5173` | exact Vercel URL, e.g. `https://briefready.vercel.app` (no trailing slash) |
| `MAX_REQUEST_CHARS` | `10000` | `10000` |
| `ENFORCE_HTTPS` | `false` | `true` |

### Frontend (`briefready-frontend/.env`)

| Variable | Local Default | Production (Vercel) |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:4000` | Render backend URL (no trailing slash or `/api/analyze`), e.g. `https://briefready-backend.onrender.com` |

> Never commit `.env` files to GitHub. Both projects include `.gitignore` rules for `.env` and `.env.local`.

## API Contract

- `GET /api/health` — liveness probe (`{ success: true, data: { status: "ok", uptimeSeconds } }`)
- `GET /api/info` — API metadata, engine type, `maxRequestChars`, endpoints
- `POST /api/analyze` — accepts `{ projectName?, requestText }`, returns:

```json
{
  "success": true,
  "data": {
    "originalRequest": "",
    "summary": "",
    "requirements": {
      "confirmed": [],
      "unclear": [],
      "missing": []
    },
    "deliverables": [],
    "questions": {
      "high": [],
      "medium": [],
      "low": []
    },
    "generatedBrief": {
      "overview": "",
      "objectives": [],
      "deliverables": [],
      "functionalRequirements": [],
      "designRequirements": [],
      "technicalRequirements": [],
      "timeline": "",
      "contentResponsibilities": "",
      "acceptanceCriteria": ""
    }
  }
}
```

See [briefready-backend/docs/API.md](briefready-backend/docs/API.md) for full details and error codes.

## Deployment

### Backend on Render

1. Push the repository to GitHub (verify `.env` is ignored).
2. Create a **Web Service** in Render (or deploy via `briefready-backend/render.yaml` Blueprint) with Root Directory `briefready-backend`.
3. Build command: `npm ci` | Start command: `npm start` | Health check path: `/api/health`.
4. Set `NODE_ENV=production`, `ENFORCE_HTTPS=true`, `MAX_REQUEST_CHARS=10000`, and `CORS_ORIGIN=https://<your-vercel-domain>`. Leave `PORT` unset.
5. Verify `https://<your-render-url>/api/health` returns `200`.

### Frontend on Vercel

1. Import the repository into Vercel with Root Directory `briefready-frontend`.
2. Framework preset: **Vite** | Build command: `npm run build` | Output directory: `dist`.
3. Set `VITE_API_BASE_URL=https://<your-render-url>` (no trailing slash).
4. `vercel.json` is configured for SPA rewrites so refreshing `/new`, `/analysis`, `/brief`, or `/questions` works cleanly.
5. Confirm `CORS_ORIGIN` on Render matches the deployed Vercel origin exactly (including `https://`, no trailing slash).

## Known Rule-Engine Limitations

- English only; only topics defined in `briefready-backend/src/rules/catalog.rules.js` are recognized.
- `"We will provide the logo"` is reported as `Not categorised` (unclear) rather than confirming logo design — safe, since the client is supplying the logo rather than requesting design work.
- `"course pages"` is categorized as `functional` (`Course listings`) rather than `page`, so `Required pages` may still appear under `Missing information`.
- Manual edits to requirement classifications on the Analysis screen do not auto-regenerate the brief or questions (the app warns users to review them).
- Frontend enforces a 20–5000 character range; backend enforces non-empty plain text up to `MAX_REQUEST_CHARS` (default 10000).
