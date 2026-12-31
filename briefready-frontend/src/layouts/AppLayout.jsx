import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Menu } from 'lucide-react'
import Logo from '../components/Logo'
import Sidebar from '../components/Sidebar'

const TITLES = {
  '/': 'Dashboard',
  '/new': 'New Project Request',
  '/analysis': 'Requirement Analysis',
  '/brief': 'Project Brief',
  '/questions': 'Clarification Questions',
}

export default function AppLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    document.title = `${TITLES[pathname] ?? 'BriefReady'} · BriefReady`
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="min-h-screen lg:pl-64 print:pl-0">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <header className="screen-only sticky top-0 z-20 flex items-center gap-3 bg-navy px-4 py-3 text-white lg:hidden">
        <button type="button" onClick={() => setOpen(true)} aria-label="Open navigation" aria-expanded={open} className="rounded-md p-1.5 hover:bg-white/10">
          <Menu size={22} />
        </button>
        <Logo />
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8 print:p-0">
        <Outlet />
      </main>
    </div>
  )
}
