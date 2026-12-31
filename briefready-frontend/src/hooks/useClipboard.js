import { useEffect, useRef, useState } from 'react'
import { copyText } from '../utils/clipboard'

export function useClipboard() {
  const [status, setStatus] = useState('idle')
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy(value) {
    const ok = await copyText(value)
    setStatus(ok ? 'copied' : 'failed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setStatus('idle'), 2000)
  }
  return { copy, status }
}
