import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAnalysis } from '../context/analysisStore'
import { analyzeRequest } from '../services/api'
import { normalizeAnalysis } from '../utils/normalize'

export function useAnalyzeRequest() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const controller = useRef(null)
  const { addAnalysis } = useAnalysis()
  const navigate = useNavigate()

  // Leaving the page cancels the request, so a late reply never hijacks navigation.
  useEffect(() => () => controller.current?.abort(), [])

  async function analyze(input) {
    if (controller.current && !controller.current.signal.aborted) return
    const own = new AbortController()
    controller.current = own
    setLoading(true)
    setError(null)
    try {
      const data = await analyzeRequest(input, { signal: own.signal })
      if (own.signal.aborted) return
      addAnalysis(normalizeAnalysis(data, input))
      navigate('/analysis')
    } catch (err) {
      if (!own.signal.aborted) {
        setError({ title: err.title ?? 'Something went wrong', message: err.message })
      }
    } finally {
      if (controller.current === own) controller.current = null
      if (!own.signal.aborted) setLoading(false)
    }
  }

  const cancel = () => {
    controller.current?.abort()
    controller.current = null
    setLoading(false)
  }

  return { analyze, cancel, loading, error, clearError: () => setError(null) }
}
