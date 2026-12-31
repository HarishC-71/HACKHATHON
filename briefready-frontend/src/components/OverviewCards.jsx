import { AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react'
import { STATUS_META, STATUSES } from '../utils/constants'

const ICONS = { confirmed: CheckCircle2, unclear: HelpCircle, missing: AlertCircle }

/** Counts are shown as a dash until there is a real analysis. Pass onSelect to use as filters. */
export default function OverviewCards({ requirements, active, onSelect }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {STATUSES.map((status) => {
        const Icon = ICONS[status]
        const meta = STATUS_META[status]
        const Tag = onSelect ? 'button' : 'div'
        return (
          <Tag
            key={status}
            {...(onSelect && { type: 'button', onClick: () => onSelect(status), 'aria-pressed': active === status })}
            className={`card flex items-center gap-4 p-4 text-left ${active === status ? 'border-navy ring-1 ring-navy' : ''}`}
          >
            <span className={`grid size-11 shrink-0 place-items-center rounded-lg ${meta.icon}`}><Icon size={22} /></span>
            <span className="min-w-0">
              <span className="block text-2xl leading-tight font-bold">{requirements ? requirements.filter((r) => r.status === status).length : '–'}</span>
              <span className="block text-sm font-semibold">{meta.label}</span>
              <span className="block text-xs text-muted">{meta.hint}</span>
            </span>
          </Tag>
        )
      })}
    </div>
  )
}
