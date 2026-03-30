import { useState, useEffect, useCallback, useRef } from 'react'
import { getVideoStatus } from '../api/client'

const TERMINAL_STATUSES = new Set(['succeeded', 'failed', 'canceled'])

export function useReplicateStatus(predictionId: string | null) {
  const [status, setStatus] = useState<string>('')
  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopPolling = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const poll = useCallback(async () => {
    if (!predictionId) return
    try {
      const result = await getVideoStatus(predictionId)
      setStatus(result.status)
      if (result.output_url) {
        setOutputUrl(result.output_url)
      }
      if (TERMINAL_STATUSES.has(result.status)) {
        stopPolling()
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Poll failed')
      stopPolling()
    }
  }, [predictionId, stopPolling])

  useEffect(() => {
    if (!predictionId) return
    setStatus('')
    setOutputUrl(null)
    setError(null)
    stopPolling()

    poll()
    intervalRef.current = setInterval(poll, 3000)

    return () => stopPolling()
  }, [predictionId, poll, stopPolling])

  return { status, outputUrl, error }
}
