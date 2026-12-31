import { LIMITS } from './constants'

export function validateRequest(value) {
  const text = value.trim()
  if (!text) return 'Enter the client request.'
  if (!/\p{L}/u.test(text)) return 'The request needs some words to analyze.'
  if (text.length < LIMITS.min) return `Add a little more detail (at least ${LIMITS.min} characters).`
  if (value.length > LIMITS.max) return `Shorten the request to ${LIMITS.max} characters or fewer.`
  return ''
}
