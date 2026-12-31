import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FileText, MessageCircleQuestion } from 'lucide-react'
import EmptyState from '../components/EmptyState'
import HighlightedRequest from '../components/HighlightedRequest'
import OverviewCards from '../components/OverviewCards'
import PageHeader from '../components/PageHeader'
import RequirementCard from '../components/RequirementCard'
import { useAnalysis } from '../context/analysisStore'
import { PRIORITIES, STATUS_META, STATUSES } from '../utils/constants'

export default function Analysis() {
  const { current, updateCurrent } = useAnalysis()
  const [filter, setFilter] = useState(null)
  const [selectedId, setSelectedId] = useState(null)

  if (!current) return <EmptyState />

  const { requirements, originalRequest } = current

  function select(id, target = 'card') {
    setSelectedId(id)
    if (target === 'card') setFilter(null)
    // Wait for a cleared filter to render before scrolling.
    requestAnimationFrame(() => {
      document.getElementById(target === 'source' ? 'source-request' : `req-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }

  function save(item, changes) {
    updateCurrent((analysis) => {
      const changed = changes.status !== item.status
      const manualNote = changed
        ? `Manually changed from ${STATUS_META[item.status].label} to ${STATUS_META[changes.status].label}.`
        : item.manualNote
      return {
        ...analysis,
        requirements: analysis.requirements.map((r) => (r.id === item.id ? { ...r, ...changes, manualNote } : r)),
        reclassified: changed ? [...new Set([...analysis.reclassified, item.title])] : analysis.reclassified,
      }
    })
  }

  const visible = STATUSES.filter((s) => !filter || s === filter)

  return (
    <>
      <PageHeader title="Requirement Analysis" description={current.summary || current.projectName}>
        <Link to="/questions" className="btn btn-secondary"><MessageCircleQuestion size={17} /> Client questions</Link>
        <Link to="/brief" className="btn btn-primary"><FileText size={17} /> View brief</Link>
      </PageHeader>

      <section id="source-request" className="card mb-6 p-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">Original client request</h2>
          <p className="flex gap-3 text-xs text-muted">
            {['confirmed', 'unclear'].map((s) => (
              <span key={s} className={`rounded px-1.5 ${STATUS_META[s].mark}`}>{STATUS_META[s].label}</span>
            ))}
          </p>
        </div>
        <HighlightedRequest text={originalRequest} items={requirements} selectedId={selectedId} onSelect={select} />
        <p className="mt-2 text-xs text-muted">Select a highlighted phrase to jump to its requirement.</p>
      </section>

      <OverviewCards requirements={requirements} active={filter} onSelect={(s) => setFilter((f) => (f === s ? null : s))} />

      <div className="mt-6 space-y-8">
        {visible.map((status) => {
          const items = requirements
            .filter((r) => r.status === status)
            .sort((a, b) => PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority))
          return (
            <section key={status}>
              <h2 className="mb-3 text-lg font-semibold">
                {status === 'missing' ? 'Missing information' : `${STATUS_META[status].label} requirements`}{' '}
                <span className="text-muted">({items.length})</span>
              </h2>
              {items.length ? (
                <div className="grid items-start gap-3 md:grid-cols-2">
                  {items.map((item) => (
                    <RequirementCard
                      key={`${current.id}-${item.id}`}
                      item={item}
                      originalRequest={originalRequest}
                      selected={selectedId === item.id}
                      onSelect={select}
                      onSave={save}
                    />
                  ))}
                </div>
              ) : (
                <p className="card p-4 text-sm text-muted">Nothing in this group.</p>
              )}
            </section>
          )
        })}
      </div>
    </>
  )
}
