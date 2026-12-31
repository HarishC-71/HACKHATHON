import { STATUS_META } from '../utils/constants'
import { segmentText } from '../utils/highlight'

export default function HighlightedRequest({ text, items, selectedId, onSelect }) {
  return (
    <p className="text-sm leading-8 break-words whitespace-pre-wrap">
      {segmentText(text, items).map((segment) => {
        if (!segment.items.length) return <span key={segment.start}>{segment.text}</span>
        const selected = segment.items.find((i) => i.id === selectedId)
        const shown = selected ?? segment.items.find((i) => i.status === 'unclear') ?? segment.items[0]
        // Repeated clicks cycle through overlapping items.
        const next = segment.items[(segment.items.indexOf(selected) + 1) % segment.items.length]
        const names = segment.items.map((i) => `${STATUS_META[i.status].label}: ${i.title}`).join('; ')
        return (
          <mark
            key={segment.start}
            role="button"
            tabIndex={0}
            title={names}
            onClick={() => onSelect(next.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onSelect(next.id)
              }
            }}
            className={`cursor-pointer rounded-sm py-0.5 text-ink underline decoration-2 underline-offset-4 ${STATUS_META[shown.status].mark} ${selected ? 'ring-2 ring-navy' : ''}`}
          >
            {segment.text}
          </mark>
        )
      })}
    </p>
  )
}
