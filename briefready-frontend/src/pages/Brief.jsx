import { Download, Pencil, Save } from 'lucide-react'
import BriefSection from '../components/BriefSection'
import CopyButton from '../components/CopyButton'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import ReclassifiedNotice from '../components/ReclassifiedNotice'
import { useAnalysis } from '../context/analysisStore'
import { BRIEF_SECTIONS } from '../utils/constants'
import { briefTitle, briefToText } from '../utils/brief'
import { exportToPdf } from '../utils/pdf'

export default function Brief() {
  const { current, updateCurrent } = useAnalysis()
  if (!current) return <EmptyState />

  // The draft lives in the store, so unsaved edits survive navigation and refresh.
  const draft = current.briefDraft
  const editing = draft !== null
  const shown = draft ?? current.brief

  const setDraft = (briefDraft) => updateCurrent((a) => ({ ...a, briefDraft }))
  const save = () => updateCurrent((a) => ({ ...a, brief: a.briefDraft, briefDraft: null }))

  return (
    <div className="mx-auto max-w-4xl">
      <div className="screen-only">
        <PageHeader title="Generated Project Brief" description={editing ? 'Editing. Save to enable copy and export.' : 'Review and edit before sharing with your client.'}>
          {editing ? (
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setDraft(null)}>Cancel</button>
              <button type="button" className="btn btn-primary" onClick={save}><Save size={16} /> Save</button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-secondary" onClick={() => setDraft({ ...current.brief })}><Pencil size={16} /> Edit</button>
              <CopyButton className="btn btn-secondary" label="Copy entire brief" text={briefToText(current)} />
              <button type="button" className="btn btn-primary" onClick={() => exportToPdf(briefTitle(current))}><Download size={16} /> Export as PDF</button>
            </>
          )}
        </PageHeader>
      </div>

      <ReclassifiedNotice titles={current.reclassified} subject="brief" />

      <article className="card px-5 py-2 sm:px-8 print:border-0 print:p-0 print:shadow-none">
        <header className="border-b-2 border-navy py-5">
          <p className="text-xs font-semibold text-muted">Project brief</p>
          <p className="mt-1 text-xl font-bold break-words">{briefTitle(current)}</p>
        </header>
        {BRIEF_SECTIONS.map(({ key, title }, i) => (
          <div key={key} className="print-section">
            <BriefSection
              id={`brief-${key}`}
              number={i + 1}
              title={title}
              value={shown[key]}
              editing={editing}
              onChange={(value) => setDraft({ ...draft, [key]: value })}
            />
          </div>
        ))}
      </article>
    </div>
  )
}
