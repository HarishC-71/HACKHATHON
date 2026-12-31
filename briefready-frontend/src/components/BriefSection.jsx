import { TBC } from '../utils/constants'

export default function BriefSection({ number, id, title, value, editing, onChange }) {
  const lines = value.split('\n').map((l) => l.trim()).filter(Boolean)
  return (
    <section className="border-b border-line py-5 last:border-b-0">
      <h2 className="mb-2 text-base font-semibold text-navy">
        {editing ? <label htmlFor={id}>{number}. {title}</label> : `${number}. ${title}`}
      </h2>
      {editing ? (
        <textarea id={id} className="field min-h-24 resize-y [field-sizing:content]" value={value} placeholder={TBC} onChange={(e) => onChange(e.target.value)} />
      ) : lines.length > 1 ? (
        <ul className="list-disc space-y-1 pl-5 text-sm leading-6">
          {lines.map((line, i) => <li key={i} className="break-words">{line.replace(/^[-•*]\s+/, '')}</li>)}
        </ul>
      ) : (
        <p className={`text-sm leading-6 break-words ${lines.length ? '' : 'text-muted italic'}`}>{lines[0] ?? TBC}</p>
      )}
    </section>
  )
}
