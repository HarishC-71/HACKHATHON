import { Info } from 'lucide-react'

export default function ReclassifiedNotice({ titles, subject }) {
  if (!titles.length) return null
  return (
    <div className="screen-only mb-4 flex gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
      <Info size={18} className="mt-0.5 shrink-0" />
      <p>
        You changed the classification of <strong>{titles.join(', ')}</strong>. The {subject} came from the original
        analysis and {subject === 'brief' ? 'was' : 'were'} not updated automatically, so please review {subject === 'brief' ? 'it' : 'them'}.
      </p>
    </div>
  )
}
