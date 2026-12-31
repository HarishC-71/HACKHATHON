# Deployment

The API is stateless and needs only Node.js 20+. The steps below use Render; Railway and similar hosts work the same way. Menu names on these platforms can change.

## Render

1. Push the project to a GitHub repository. Do not commit `.env`.
2. In Render, create a **Web Service** from that repository.
3. Set the build command to `npm ci` and the start command to `npm start`.
4. Set the health check path to `/api/health`.
5. Add the environment variables:

   | Name | Value |
   |---|---|
   | `NODE_ENV` | `production` |
   | `CORS_ORIGIN` | your frontend origin, e.g. `https://briefready.vercel.app` |
   | `ENFORCE_HTTPS` | `true` |
   | `MAX_REQUEST_CHARS` | `10000` (optional) |

   Leave `PORT` unset; the platform provides it.
6. Deploy. The platform supplies the HTTPS certificate.
7. In the frontend, set `VITE_API_BASE_URL` to the service URL.

## Check after deploying

```bash
curl https://YOUR-SERVICE/api/health
curl -X POST https://YOUR-SERVICE/api/analyze \
  -H "Content-Type: application/json" -d '{"requestText":"Build a website."}'
```

## Your own server

Run `npm ci --omit=dev && npm start` under a process manager, behind Nginx or Caddy for HTTPS. The proxy must send `X-Forwarded-Proto`. The app trusts exactly one proxy hop.

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| Browser CORS error | `CORS_ORIGIN` does not exactly match the frontend's scheme, host and port |
| `HTTPS_REQUIRED` | The proxy is not sending `X-Forwarded-Proto: https` |
| Slow first request | Free hosting tiers may sleep when idle; open `/api/health` before a demo |
