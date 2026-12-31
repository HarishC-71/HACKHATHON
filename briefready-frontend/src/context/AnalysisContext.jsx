import { useCallback, useEffect, useMemo, useState } from 'react'
import { loadState, saveState } from '../utils/storage'
import { AnalysisContext } from './analysisStore'

const HISTORY_LIMIT = 8

export function AnalysisProvider({ children }) {
  const [state, setState] = useState(loadState)

  useEffect(() => saveState(state), [state])

  const current = state.analyses.find((a) => a.id === state.currentId) ?? null

  const addAnalysis = useCallback((analysis) => {
    setState((s) => ({
      analyses: [analysis, ...s.analyses].slice(0, HISTORY_LIMIT),
      currentId: analysis.id,
    }))
  }, [])

  const openAnalysis = useCallback((id) => setState((s) => ({ ...s, currentId: id })), [])

  const updateCurrent = useCallback((updater) => {
    setState((s) => ({
      ...s,
      analyses: s.analyses.map((a) => (a.id === s.currentId ? updater(a) : a)),
    }))
  }, [])

  const value = useMemo(
    () => ({ analyses: state.analyses, current, addAnalysis, openAnalysis, updateCurrent }),
    [state.analyses, current, addAnalysis, openAnalysis, updateCurrent],
  )

  return <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>
}
