import { AlertTriangle } from 'lucide-react'

export default function ErrorAlert({ title, message, children }) {
  return (
    <div role="alert" className="flex gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
      <AlertTriangle className="mt-0.5 shrink-0" size={18} />
      <div className="min-w-0">
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 break-words">{message}</p>
        {children && <div className="mt-3 flex flex-wrap gap-2">{children}</div>}
      </div>
    </div>
  )
}
