import { Check, Copy } from 'lucide-react'
import { useClipboard } from '../hooks/useClipboard'

export default function CopyButton({ text, label = 'Copy', ariaLabel, className = 'btn btn-secondary btn-sm', disabled }) {
  const { copy, status } = useClipboard()
  return (
    <button type="button" className={className} onClick={() => copy(text)} disabled={disabled} aria-label={status === 'idle' ? ariaLabel : undefined}>
      {status === 'copied' ? <Check size={15} /> : <Copy size={15} />}
      <span aria-live="polite">{status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : label}</span>
    </button>
  )
}
