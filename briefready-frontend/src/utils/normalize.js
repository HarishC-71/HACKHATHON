/** Turns the API response into the safe internal shape. Adds nothing the backend did not send. */
import { BRIEF_SECTIONS, PRIORITIES, STATUSES } from './constants'

const text = (value) =>
  typeof value === 'string' ? value.trim() : typeof value === 'number' ? String(value) : ''
const list = (value) => (Array.isArray(value) ? value : [])

/** Flattens strings, arrays and simple objects from generatedBrief into plain lines. */
export function toLines(value) {
  if (Array.isArray(value)) return value.map(toLines).filter(Boolean).join('\n')
  if (value && typeof value === 'object') {
    const main = text(value.title) || text(value.name) || text(value.text)
    const detail = text(value.description)
    if (main || detail) return [main, detail].filter(Boolean).join(': ')
    return Object.entries(value)
      .map(([key, entry]) => {
        const inner = toLines(entry)
        return inner && `${key}: ${inner.replace(/\n/g, '; ')}`
      })
      .filter(Boolean)
      .join('\n')
  }
  return text(value)
}

function normalizeItem(item, status, index) {
  const priority = text(item?.priority).toLowerCase()
  return {
    id: text(item?.id) || `${status}-${index}`,
    title: text(item?.title) || text(item?.description) || 'Untitled requirement',
    description: text(item?.description),
    sourceText: text(item?.sourceText),
    // The array an item arrives in decides its classification.
    status,
    priority: PRIORITIES.includes(priority) ? priority : 'medium',
    explanation: text(item?.explanation),
  }
}

function normalizeRequirements(requirements) {
  const seen = new Set()
  return STATUSES.flatMap((status) =>
    list(requirements?.[status]).map((raw, index) => {
      const item = normalizeItem(raw, status, index)
      let id = item.id
      for (let n = 2; seen.has(id); n += 1) id = `${item.id}-${n}`
      seen.add(id)
      return { ...item, id }
    }),
  )
}

function normalizeQuestions(questions) {
  return Object.fromEntries(
    PRIORITIES.map((priority) => [
      priority,
      list(questions?.[priority])
        .map((q, index) => ({
          id: `${priority}-${text(q?.id) || index}`,
          text: typeof q === 'string' ? q.trim() : text(q?.question) || text(q?.text) || text(q?.title),
        }))
        .filter((q) => q.text),
    ]),
  )
}

function buildBrief(data) {
  const source = data.generatedBrief ?? {}
  const brief = Object.fromEntries(
    BRIEF_SECTIONS.map(({ key, aliases }) => {
      const found = [key, ...aliases].map((name) => toLines(source[name])).find(Boolean)
      return [key, found ?? '']
    }),
  )
  brief.projectOverview ||= text(data.summary)
  brief.confirmedDeliverables ||= toLines(
    list(data.deliverables).filter((d) => !d?.status || d.status === 'confirmed'),
  )
  return brief
}

export function normalizeAnalysis(data, { projectName, requestText }) {
  return {
    id: `${Date.now()}`,
    createdAt: new Date().toISOString(),
    projectName,
    // Keep exactly what was submitted if the backend omits it.
    originalRequest: typeof data.originalRequest === 'string' && data.originalRequest ? data.originalRequest : requestText,
    summary: text(data.summary),
    requirements: normalizeRequirements(data.requirements),
    questions: normalizeQuestions(data.questions),
    brief: buildBrief(data),
    briefDraft: null,
    reclassified: [],
  }
}
