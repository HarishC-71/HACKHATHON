import { useState } from 'react'
import { PRIORITIES, PRIORITY_META, STATUS_META, STATUSES } from '../utils/constants'
import { findPhrase } from '../utils/highlight'

export default function RequirementEditor({ item, originalRequest, onSave, onCancel }) {
  const [draft, setDraft] = useState({
    status: item.status,
    priority: item.priority,
    sourceText: item.status === 'missing' ? '' : item.sourceText,
  })
  const [error, setError] = useState('')
  const set = (key) => (e) => setDraft((d) => ({ ...d, [key]: e.target.value }))

  function submit(e) {
    e.preventDefault()
    const reclassified = draft.status !== item.status
    const sourceChanged = draft.sourceText.trim() !== item.sourceText
    // New Confirmed/Unclear classifications must point at real client wording.
    if (draft.status !== 'missing' && (reclassified || sourceChanged) && !findPhrase(originalRequest, draft.sourceText)) {
      return setError('Paste the exact words from the client request that support this.')
    }
    onSave({ ...draft, sourceText: draft.status === 'missing' ? '' : draft.sourceText.trim() })
  }

  const id = `edit-${item.id}`
  return (
    <form onSubmit={submit} className="mt-4 space-y-3 border-t border-line pt-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor={`${id}-status`}>Classification</label>
          <select id={`${id}-status`} className="field" value={draft.status} onChange={set('status')}>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor={`${id}-priority`}>Priority</label>
          <select id={`${id}-priority`} className="field" value={draft.priority} onChange={set('priority')}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_META[p].label}</option>)}
          </select>
        </div>
      </div>
      {draft.status !== 'missing' && (
        <div>
          <label className="label" htmlFor={`${id}-source`}>Supporting words from the request</label>
          <textarea id={`${id}-source`} rows={2} className="field" value={draft.sourceText} placeholder="Paste the exact words from the client request" onChange={set('sourceText')} />
        </div>
      )}
      {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" className="btn btn-primary btn-sm">Save change</button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
