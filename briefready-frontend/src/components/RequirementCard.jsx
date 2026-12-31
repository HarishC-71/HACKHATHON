import { useState } from 'react'
import { Pencil, Quote } from 'lucide-react'
import { PRIORITY_META, STATUS_META } from '../utils/constants'
import { findPhrase } from '../utils/highlight'
import Badge from './Badge'
import RequirementEditor from './RequirementEditor'

export default function RequirementCard({ item, originalRequest, selected, onSelect, onSave }) {
  const [editing, setEditing] = useState(false)
  const status = STATUS_META[item.status]
  const found = Boolean(findPhrase(originalRequest, item.sourceText))

  return (
    <article id={`req-${item.id}`} className={`card scroll-mt-20 border-l-4 p-4 ${status.accent} ${selected ? 'ring-2 ring-navy' : ''}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <Badge className={status.badge}>{status.label}</Badge>
          <Badge className={PRIORITY_META[item.priority].badge}>{PRIORITY_META[item.priority].label} priority</Badge>
        </div>
        {!editing && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(true)} aria-label={`Edit classification of ${item.title}`}>
            <Pencil size={13} /> Edit
          </button>
        )}
      </div>

      <h3 className="mt-3 font-semibold break-words">{item.title}</h3>
      {item.description && item.description !== item.title && <p className="mt-1 text-sm break-words">{item.description}</p>}

      <p className="mt-3 text-sm break-words text-muted">
        <span className="font-semibold text-ink">Why {status.label.toLowerCase()}: </span>
        {item.manualNote ?? (item.explanation || 'No explanation was returned.')}
      </p>

      {item.status !== 'missing' && (
        <div className="mt-3 rounded-lg bg-canvas p-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-muted"><Quote size={13} /> Original wording</p>
          {item.sourceText ? (
            <>
              <p className="mt-1 text-sm break-words">“{item.sourceText}”</p>
              {found ? (
                <button type="button" className="mt-2 text-xs font-semibold text-navy underline underline-offset-4" onClick={() => onSelect(item.id, 'source')}>
                  Show in request
                </button>
              ) : (
                <p className="mt-1 text-xs text-amber-800">This wording was not found word for word in the request.</p>
              )}
            </>
          ) : (
            <p className="mt-1 text-sm text-amber-800">No source wording was returned for this item.</p>
          )}
        </div>
      )}

      {editing && (
        <RequirementEditor
          item={item}
          originalRequest={originalRequest}
          onCancel={() => setEditing(false)}
          onSave={(changes) => {
            setEditing(false)
            onSave(item, changes)
          }}
        />
      )}
    </article>
  )
}
