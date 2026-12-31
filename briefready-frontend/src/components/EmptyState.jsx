import { Link } from 'react-router-dom'
import { FilePlus2 } from 'lucide-react'

export default function EmptyState({ title = 'No analysis yet', message = 'Analyze a client request to see results here.' }) {
  return (
    <div className="card flex flex-col items-center px-6 py-16 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-canvas text-navy"><FilePlus2 size={22} /></span>
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-muted">{message}</p>
      <Link to="/new" className="btn btn-primary mt-5">Create New Brief</Link>
    </div>
  )
}
