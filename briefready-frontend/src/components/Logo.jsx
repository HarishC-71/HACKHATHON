import { FileCheck2 } from 'lucide-react'

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid size-8 place-items-center rounded-lg bg-white text-navy">
        <FileCheck2 size={19} />
      </span>
      <span className="text-lg font-bold tracking-tight">BriefReady</span>
    </span>
  )
}
