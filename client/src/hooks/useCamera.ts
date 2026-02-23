import { useState, useCallback, useEffect, useRef } from 'react'

export function useCamera(enabled: boolean) {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [active, setActive] = useState(false)
  const requestedRef = useRef(false)

  const start = useCallback(async () => {
    if (requestedRef.current && stream) return
    setError(null)
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
      requestedRef.current = true
      setStream(media)
      setActive(true)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Camera access failed'
      setError(msg)
      setActive(false)
    }
  }, [stream])

  const stop = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop())
      setStream(null)
    }
    requestedRef.current = false
    setActive(false)
  }, [stream])

  useEffect(() => {
    if (enabled) start()
    return () => stop()
  }, [enabled])

  useEffect(() => {
    return () => {
      if (stream) stream.getTracks().forEach((t) => t.stop())
    }
  }, [stream])

  return { stream, error, active, start, stop }
}
