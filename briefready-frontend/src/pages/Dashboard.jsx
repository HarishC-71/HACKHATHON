import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight, Clock, Plus, Trash2 } from 'lucide-react'
import OverviewCards from '../components/OverviewCards'
import PageHeader from '../components/PageHeader'
import RequestForm from '../components/RequestForm'
import { useAnalysis } from '../context/analysisStore'
import { STATUS_META, STATUSES } from '../utils/constants'

export default function Dashboard() {
  const { analyses, current, openAnalysis, removeAnalysis, clearAnalyses } = useAnalysis()
  const navigate = useNavigate()

  return (
    <>
      <PageHeader title="Welcome to BriefReady" description="From vague requests to clear project briefs.">
        <Link to="/new" className="btn btn-primary"><Plus size={17} /> Create New Brief</Link>
      </PageHeader>

      <section aria-label="Requirement overview" className="mb-6">
        <p className="mb-2 truncate text-xs font-semibold text-muted">
          {current ? `Overview: ${current.projectName || 'Untitled project'}` : 'Overview appears after your first analysis'}
        </p>
        <OverviewCards requirements={current?.requirements} />
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-5">
        <section className="card p-5 xl:col-span-3">
          <h2 className="mb-4 text-lg font-semibold">Analyze a project request</h2>
          <RequestForm showSample rows={6} />
        </section>

        <section className="card p-5 xl:col-span-2">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">Recent activity</h2>
            {analyses.length > 0 && (
              <button
                type="button"
                className="btn btn-secondary btn-sm text-muted hover:text-red-600"
                onClick={clearAnalyses}
              >
                <Trash2 size={14} /> Clear all
              </button>
            )}
          </div>
          {analyses.length === 0 ? (
            <p className="text-sm text-muted">No requests analyzed yet. Use “Fill in a sample request” to try the workflow.</p>
          ) : (
            <ul className="divide-y divide-line">
              {analyses.map((a) => {
                const title = a.projectName || a.originalRequest
                return (
                  <li key={a.id} className="flex items-center gap-1 hover:bg-canvas">
                    <button
                      type="button"
                      className="flex min-w-0 flex-1 items-center gap-3 py-3 text-left"
                      onClick={() => {
                        openAnalysis(a.id)
                        navigate('/analysis')
                      }}
                    >
                      <Clock size={17} className="shrink-0 text-muted" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{title}</span>
                        <span className="block text-xs text-muted">
                          {new Date(a.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                        </span>
                        <span className="block text-xs text-muted">
                          {STATUSES.map((s) => `${a.requirements.filter((r) => r.status === s).length} ${STATUS_META[s].label.toLowerCase()}`).join(' · ')}
                        </span>
                      </span>
                      <ChevronRight size={17} className="shrink-0 text-muted" />
                    </button>
                    <button
                      type="button"
                      className="shrink-0 rounded-lg p-2 text-muted transition-colors hover:bg-red-50 hover:text-red-600"
                      aria-label={`Remove ${title} from recent activity`}
                      title="Remove"
                      onClick={() => removeAnalysis(a.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          {analyses.length > 0 && <p className="mt-3 text-xs text-muted">Saved in this browser only.</p>}
        </section>
      </div>
    </>
  )
}
