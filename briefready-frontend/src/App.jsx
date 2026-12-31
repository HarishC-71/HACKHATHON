import { Navigate, Route, Routes } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import Analysis from './pages/Analysis'
import Brief from './pages/Brief'
import Dashboard from './pages/Dashboard'
import NewRequest from './pages/NewRequest'
import Questions from './pages/Questions'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="new" element={<NewRequest />} />
        <Route path="analysis" element={<Analysis />} />
        <Route path="brief" element={<Brief />} />
        <Route path="questions" element={<Questions />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
