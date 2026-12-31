import { createContext, useContext } from 'react'

export const AnalysisContext = createContext(null)
export const useAnalysis = () => useContext(AnalysisContext)
