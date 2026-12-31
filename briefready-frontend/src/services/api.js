/** The only module that talks to the backend. */
const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '')
const TIMEOUT_MS = 60_000

export class ApiError extends Error {
  constructor(title, message) {
    super(message)
    this.name = 'ApiError'
    this.title = title
  }
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

function serverMessage(body) {
  const candidate = body?.error?.message ?? body?.error ?? body?.message
  return typeof candidate === 'string' ? candidate : ''
}

export async function analyzeRequest({ projectName, requestText }, { signal } = {}) {
  if (!BASE_URL) {
    throw new ApiError('Backend not configured', 'Set VITE_API_BASE_URL in your .env file, then restart the dev server.')
  }

  const timeout = AbortSignal.timeout(TIMEOUT_MS)
  let response
  let body = null
  try {
    response = await fetch(`${BASE_URL}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ projectName, requestText }),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    })
    const raw = await response.text()
    try {
      body = JSON.parse(raw)
    } catch {
      body = null
    }
  } catch (error) {
    if (signal?.aborted) throw error
    if (timeout.aborted) {
      throw new ApiError('The analysis timed out', 'The server took too long to respond. Your text is still here, so you can try again.')
    }
    throw new ApiError('Cannot reach the analysis service', `No response from ${BASE_URL}. Check that the backend is running and allows requests from this site (CORS).`)
  }

  if (!response.ok || body?.success === false) {
    throw new ApiError('Analysis failed', serverMessage(body) || `The server responded with status ${response.status}.`)
  }

  const requirements = body?.data?.requirements
  const valid =
    body?.success === true &&
    isObject(body.data) &&
    isObject(requirements) &&
    ['confirmed', 'unclear', 'missing'].every((key) => Array.isArray(requirements[key]))
  if (!valid) {
    throw new ApiError('Unexpected server response', 'The response did not match the agreed /api/analyze format.')
  }
  return body.data
}
