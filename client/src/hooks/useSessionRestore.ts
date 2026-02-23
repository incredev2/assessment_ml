import { useState, useEffect, useRef } from 'react'
import { getSession, updateSession } from '../api/client'
import type { SessionState } from '../api/client'
import { LIFECYCLE, AGENT_STATE, SCREEN } from '../constants/status'
import { persistSession, clearPersistedSession, getStoredSession } from '../lib/sessionPersistence'
import type { InterviewScreen } from '../types/interview'

interface UseSessionRestoreArgs {
  setSession: (s: SessionState | null | ((prev: SessionState | null) => SessionState | null)) => void
  setScreen: (s: InterviewScreen) => void
  setTranscript: (t: { speaker: string; text: string }[] | ((prev: { speaker: string; text: string }[]) => { speaker: string; text: string }[])) => void
  setError: (e: string | null) => void
  session: SessionState | null
  screen: string
  transcript: { speaker: string; text: string }[]
}

export function useSessionRestore({
  setSession,
  setScreen,
  setTranscript,
  setError,
  session,
  screen,
  transcript,
}: UseSessionRestoreArgs): { restoring: boolean } {
  const [restoring, setRestoring] = useState(true)
  const sessionTranscriptRef = useRef<{ sessionId: string; patientId: string; transcript: { speaker: string; text: string }[] } | null>(null)

  useEffect(() => {
    if (session && (screen === SCREEN.INTERVIEW || screen === SCREEN.WAIT)) {
      sessionTranscriptRef.current = { sessionId: session.sessionId, patientId: session.patientId, transcript }
    } else {
      sessionTranscriptRef.current = null
    }
  }, [session, screen, transcript])

  useEffect(() => {
    const onUnload = () => {
      const cur = sessionTranscriptRef.current
      if (cur) persistSession(cur.sessionId, cur.patientId, cur.transcript)
    }
    window.addEventListener('beforeunload', onUnload)
    return () => window.removeEventListener('beforeunload', onUnload)
  }, [])

  useEffect(() => {
    let cancelled = false
    const data = getStoredSession()
    if (!data?.sessionId) {
      setRestoring(false)
      return
    }
    const { sessionId, patientId, transcript: storedTranscript } = data
    const transcriptList = Array.isArray(storedTranscript) ? storedTranscript : []
    const stubSession: SessionState = {
      sessionId,
      patientId: patientId || 'unknown',
      lifecycle: LIFECYCLE.IN_PROGRESS,
      agentState: AGENT_STATE.LISTENING,
      startedAt: '',
      lastActivityAt: '',
      segments: [],
    }
    setSession(stubSession)
    setScreen(SCREEN.INTERVIEW)
    setTranscript(transcriptList)
    setError(null)
    setRestoring(false)
    getSession(sessionId)
      .then((s) => {
        if (cancelled) return
        const isInterruptedOrCompleted = s.lifecycle === LIFECYCLE.INTERRUPTED || s.lifecycle === LIFECYCLE.COMPLETED
        const sessionToShow = isInterruptedOrCompleted ? s : { ...s, lifecycle: LIFECYCLE.IN_PROGRESS }
        setSession(sessionToShow)
        if (!isInterruptedOrCompleted && s.lifecycle !== LIFECYCLE.IN_PROGRESS && s.lifecycle !== LIFECYCLE.RESUMING) {
          updateSession(sessionId, { lifecycle: LIFECYCLE.IN_PROGRESS }).catch(() => {})
        }
      })
      .catch((e: unknown) => {
        const err = e as { code?: string }
        if (err?.code === 'session_not_found') {
          clearPersistedSession()
          setSession(null)
          setScreen(SCREEN.ENTRY)
          setError('Session no longer available. Please start a new interview.')
        } else {
          setSession((prev) => (prev ? { ...prev, lifecycle: LIFECYCLE.INTERRUPTED } : null))
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!session || (screen !== SCREEN.INTERVIEW && screen !== SCREEN.WAIT)) return
    const data = getStoredSession()
    if (!data || data.sessionId !== session.sessionId) return
    persistSession(session.sessionId, session.patientId, transcript)
  }, [session?.sessionId, screen, transcript])

  return { restoring }
}
