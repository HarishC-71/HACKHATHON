import { BRIEF_SECTIONS, PRIORITIES, PRIORITY_META, TBC } from './constants'

export const briefTitle = (analysis) => analysis.projectName || 'Untitled project'

export function briefToText(analysis) {
  const sections = BRIEF_SECTIONS.map(
    ({ key, title }) => `${title.toUpperCase()}\n${analysis.brief[key].trim() || TBC}`,
  )
  return [`PROJECT BRIEF: ${briefTitle(analysis)}`, ...sections].join('\n\n')
}

export function questionsToText(questions) {
  return PRIORITIES.filter((p) => questions[p].length)
    .map((p) => `${PRIORITY_META[p].label} priority\n${questions[p].map((q, i) => `${i + 1}. ${q.text}`).join('\n')}`)
    .join('\n\n')
}
