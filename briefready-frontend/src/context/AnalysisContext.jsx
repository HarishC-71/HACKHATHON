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

  const removeAnalysis = useCallback((id) => {
    setState((s) => {
      const analyses = s.analyses.filter((a) => a.id !== id)
      const currentId = s.currentId === id ? (analyses[0]?.id ?? null) : s.currentId
      return { analyses, currentId }
    })
  }, [])

  const clearAnalyses = useCallback(() => {
    setState({ analyses: [], currentId: null })
  }, [])

  const updateCurrent = useCallback((updater) => {
    setState((s) => ({
      ...s,
      analyses: s.analyses.map((a) => (a.id === s.currentId ? updater(a) : a)),
    }))
  }, [])

  const value = useMemo(
    () => ({ analyses: state.analyses, current, addAnalysis, openAnalysis, removeAnalysis, clearAnalyses, updateCurrent }),
    [state.analyses, current, addAnalysis, openAnalysis, removeAnalysis, clearAnalyses, updateCurrent],
  )

  return <AnalysisContext.Provider value={value}>{children}</AnalysisContext.Provider>
}
