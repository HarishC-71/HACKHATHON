import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import Badge from '../components/Badge'
import CopyButton from '../components/CopyButton'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import ReclassifiedNotice from '../components/ReclassifiedNotice'
import { useAnalysis } from '../context/analysisStore'
import { questionsToText } from '../utils/brief'
import { PRIORITIES, PRIORITY_META } from '../utils/constants'

export default function Questions() {
  const { current } = useAnalysis()
  if (!current) return <EmptyState />

  const { questions } = current
  const total = PRIORITIES.reduce((sum, p) => sum + questions[p].length, 0)

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Client Clarification Questions" description={`${total} question${total === 1 ? '' : 's'} for ${current.projectName || 'this project'}`}>
        <Link to="/analysis" className="btn btn-secondary"><ArrowLeft size={16} /> Analysis</Link>
        <CopyButton className="btn btn-primary" label="Copy All Questions" text={questionsToText(questions)} disabled={!total} />
      </PageHeader>

      <ReclassifiedNotice titles={current.reclassified} subject="questions" />

      <div className="space-y-6">
        {PRIORITIES.map((priority) => (
          <section key={priority} className="card">
            <h2 className="flex items-center gap-3 border-b border-line px-5 py-3 font-semibold">
              <Badge className={PRIORITY_META[priority].badge}>{PRIORITY_META[priority].label} priority</Badge>
              <span className="text-sm text-muted">{questions[priority].length}</span>
            </h2>
            {questions[priority].length ? (
              <ol className="divide-y divide-line">
                {questions[priority].map((q, i) => (
                  <li key={q.id} className="flex items-start gap-3 px-5 py-4">
                    <span className="w-5 shrink-0 text-sm font-semibold text-muted">{i + 1}.</span>
                    <p className="min-w-0 flex-1 text-sm break-words">{q.text}</p>
                    <CopyButton text={q.text} ariaLabel={`Copy question ${i + 1}, ${priority} priority`} />
                  </li>
                ))}
              </ol>
            ) : (
              <p className="px-5 py-4 text-sm text-muted">No {priority} priority questions.</p>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
