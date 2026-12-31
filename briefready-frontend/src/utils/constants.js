export const LIMITS = { min: 20, max: 5000, projectName: 120 }
export const TBC = 'To be confirmed'

export const STATUSES = ['confirmed', 'unclear', 'missing']
export const PRIORITIES = ['high', 'medium', 'low']

export const STATUS_META = {
  confirmed: {
    label: 'Confirmed',
    hint: 'Clearly stated by the client',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    accent: 'border-l-emerald-500',
    mark: 'bg-emerald-100 decoration-emerald-600',
    icon: 'text-emerald-600 bg-emerald-50',
  },
  unclear: {
    label: 'Unclear',
    hint: 'Mentioned, but needs clarification',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    accent: 'border-l-amber-500',
    mark: 'bg-amber-100 decoration-amber-600',
    icon: 'text-amber-600 bg-amber-50',
  },
  missing: {
    label: 'Missing',
    hint: 'Not provided in the request',
    badge: 'bg-rose-50 text-rose-800 border-rose-200',
    accent: 'border-l-rose-500',
    mark: 'bg-rose-100 decoration-rose-600',
    icon: 'text-rose-600 bg-rose-50',
  },
}

export const PRIORITY_META = {
  high: { label: 'High', badge: 'bg-rose-50 text-rose-800 border-rose-200' },
  medium: { label: 'Medium', badge: 'bg-amber-50 text-amber-800 border-amber-200' },
  low: { label: 'Low', badge: 'bg-slate-100 text-slate-700 border-slate-200' },
}

// `key` is the field read from data.generatedBrief; `aliases` are also accepted.
export const BRIEF_SECTIONS = [
  { key: 'projectOverview', title: 'Project overview', aliases: ['overview'] },
  { key: 'projectObjectives', title: 'Project objectives', aliases: ['objectives'] },
  { key: 'confirmedDeliverables', title: 'Confirmed deliverables', aliases: ['deliverables'] },
  { key: 'functionalRequirements', title: 'Functional requirements', aliases: ['functional'] },
  { key: 'designRequirements', title: 'Design requirements', aliases: ['design'] },
  { key: 'technicalRequirements', title: 'Technical requirements', aliases: ['technical'] },
  { key: 'timeline', title: 'Timeline', aliases: [] },
  { key: 'contentResponsibilities', title: 'Content responsibilities', aliases: ['content'] },
  { key: 'acceptanceCriteria', title: 'Acceptance criteria', aliases: [] },
]
