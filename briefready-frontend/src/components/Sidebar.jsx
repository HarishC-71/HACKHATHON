import { NavLink } from 'react-router-dom'
import { FilePlus2, FileText, LayoutDashboard, ListChecks, MessageCircleQuestion, X } from 'lucide-react'
import { useAnalysis } from '../context/analysisStore'
import Logo from './Logo'

const LINKS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/new', label: 'New Project Request', icon: FilePlus2 },
  { to: '/analysis', label: 'Requirement Analysis', icon: ListChecks },
  { to: '/brief', label: 'Project Brief', icon: FileText },
  { to: '/questions', label: 'Client Questions', icon: MessageCircleQuestion },
]

export default function Sidebar({ open, onClose }) {
  const { current } = useAnalysis()

  return (
    <div className="screen-only">
      {open && <div className="fixed inset-0 z-30 bg-navy-dark/50 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-navy text-white transition-all duration-200 lg:visible lg:translate-x-0 ${open ? 'visible translate-x-0' : 'invisible -translate-x-full'}`}>
        <div className="flex items-center justify-between px-5 py-5">
          <Logo />
          <button type="button" onClick={onClose} aria-label="Close navigation" className="rounded-md p-1 hover:bg-white/10 lg:hidden">
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Main">
          {LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="m-3 rounded-lg bg-navy-dark p-3 text-xs text-slate-300">
          {current ? (
            <>
              <p>Current project</p>
              <p className="mt-0.5 truncate text-sm font-semibold text-white">{current.projectName || 'Untitled project'}</p>
            </>
          ) : (
            <p>From vague requests to clear project briefs.</p>
          )}
        </div>
      </aside>
    </div>
  )
}
