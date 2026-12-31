import { useState } from 'react'
import { Loader2, Sparkles } from 'lucide-react'
import { useAnalyzeRequest } from '../hooks/useAnalyzeRequest'
import { LIMITS } from '../utils/constants'
import { validateRequest } from '../utils/validate'
import ErrorAlert from './ErrorAlert'

const SAMPLE = {
  projectName: 'Northstar Learning Website',
  requestText:
    'We need a modern website for our learning centre. It should show our courses and have a contact form. Maybe add online payments later. We want it live soon.',
}

export default function RequestForm({ showProjectName = false, showSample = false, rows = 7 }) {
  const [projectName, setProjectName] = useState('')
  const [requestText, setRequestText] = useState('')
  const [invalid, setInvalid] = useState('')
  const { analyze, cancel, loading, error, clearError } = useAnalyzeRequest()

  function submit(event) {
    event?.preventDefault()
    const problem = validateRequest(requestText)
    setInvalid(problem)
    if (problem) return clearError()
    analyze({ projectName: projectName.trim(), requestText: requestText.trim() })
  }

  function useSample() {
    setProjectName(SAMPLE.projectName)
    setRequestText(SAMPLE.requestText)
    setInvalid('')
    clearError()
  }

  const over = requestText.length > LIMITS.max

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {showProjectName && (
        <div>
          <label htmlFor="projectName" className="label">Project name <span className="font-normal text-muted">(optional)</span></label>
          <input id="projectName" className="field" value={projectName} maxLength={LIMITS.projectName} disabled={loading} onChange={(e) => setProjectName(e.target.value)} placeholder="e.g. Northstar Learning Website" />
        </div>
      )}
      <div>
        <label htmlFor="requestText" className="label">Client request</label>
        <textarea
          id="requestText"
          rows={rows}
          className={`field resize-y ${invalid ? 'border-rose-500' : ''}`}
          value={requestText}
          disabled={loading}
          aria-invalid={Boolean(invalid)}
          aria-describedby="requestHelp"
          onChange={(e) => {
            setRequestText(e.target.value)
            if (invalid) setInvalid(validateRequest(e.target.value))
          }}
          placeholder="Paste the client's message, email or call notes exactly as received."
        />
        <div id="requestHelp" className="mt-1.5 flex justify-between gap-4 text-xs">
          <p className="text-rose-700" role="alert">{invalid}</p>
          <p className={`shrink-0 tabular-nums ${over ? 'font-semibold text-rose-700' : 'text-muted'}`}>
            {requestText.length.toLocaleString()} / {LIMITS.max.toLocaleString()}
          </p>
        </div>
      </div>

      {error && (
        <ErrorAlert title={error.title} message={error.message}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={submit}>Try again</button>
        </ErrorAlert>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <Loader2 size={17} className="animate-spin" /> : <Sparkles size={17} />}
          {loading ? 'Analyzing…' : 'Analyze Request'}
        </button>
        {loading && <button type="button" className="btn btn-secondary" onClick={cancel}>Cancel</button>}
        {showSample && !loading && !requestText && (
          <button type="button" className="text-sm font-semibold text-navy underline underline-offset-4" onClick={useSample}>
            Fill in a sample request
          </button>
        )}
        <span role="status" className="sr-only">{loading ? 'Analyzing request' : ''}</span>
      </div>
    </form>
  )
}
