import { useState, useEffect, useCallback } from 'react'
import {
  createSession,
  getSession,
  updateSession,
  completeSession,
  joinWait,
  getQueuePosition,
  type SessionState,
  type SessionUpdateError,
} from '../api/client'
import { LIFECYCLE, AGENT_STATE, SCREEN } from '../constants/status'
import { persistSession, clearPersistedSession } from '../lib/sessionPersistence'
import type { InterviewScreen } from '../types/interview'
import { useMockAgent } from './useMockAgent'
import { useCamera } from './useCamera'
import { useSpeechRecognition } from './useSpeechRecognition'
import { useSpeechSynthesis } from './useSpeechSynthesis'

export function useInterviewSession() {
  const [screen, setScreen] = useState<InterviewScreen>(SCREEN.ENTRY)
  const [session, setSession] = useState<SessionState | null>(null)
  const [queuePosition, setQueuePosition] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [transcript, setTranscript] = useState<{ speaker: string; text: string }[]>([])
  const [transcriptOpen, setTranscriptOpen] = useState(false)

  const onAgentUtterance = useCallback((text: string) => {
    setTranscript((t) => [...t, { speaker: 'agent', text }])
  }, [])

  const { speak: speakTTS, cancel: cancelTTS } = useSpeechSynthesis()
  const onSpeak = useCallback(
    (text: string, onDone: () => void) => {
      speakTTS(text, onDone)
    },
    [speakTTS]
  )

  const { agentState, currentLine, speak, stop } = useMockAgent(
    session?.sessionId ?? null,
    onAgentUtterance,
    onSpeak
  )

  const onHeard = useCallback(
    (text: string) => {
      if (!text || !session) return
      if (session.lifecycle !== LIFECYCLE.IN_PROGRESS && session.lifecycle !== LIFECYCLE.RESUMING) return
      setTranscript((t) => [...t, { speaker: 'patient', text }])
      speak()
    },
    [session, speak]
  )

  const cameraEnabled = screen === SCREEN.INTERVIEW
  const { stream: cameraStream, error: cameraError, active: cameraActive, start: startCamera, stop: stopCamera } = useCamera(cameraEnabled)

  const voiceListeningAllowed =
    screen === SCREEN.INTERVIEW &&
    (session?.lifecycle === LIFECYCLE.IN_PROGRESS || session?.lifecycle === LIFECYCLE.RESUMING) &&
    agentState === AGENT_STATE.LISTENING
  const { listening, interim, start: startListening, stop: stopListening, supported: speechSupported } = useSpeechRecognition(onHeard, true)

  useEffect(() => {
    if (agentState === AGENT_STATE.SPEAKING || agentState === AGENT_STATE.THINKING) stopListening()
    else if (!voiceListeningAllowed) stopListening()
    else if (voiceListeningAllowed && !listening) startListening()
  }, [agentState, voiceListeningAllowed, listening, startListening, stopListening])

  useEffect(() => {
    if (!session || (session.lifecycle !== LIFECYCLE.IN_PROGRESS && session.lifecycle !== LIFECYCLE.RESUMING)) return
    updateSession(session.sessionId, { agentState }).catch((e: unknown) => {
      const err = e as { code?: string; reason?: string; status?: number }
      if (err.code === 'resume_not_allowed') return
      if (err.code === 'session_not_found') {
        cancelTTS()
        stop()
        clearPersistedSession()
        setSession(null)
        setScreen(SCREEN.ENTRY)
        setError('Session no longer available. Please start a new interview.')
        return
      }
      cancelTTS()
      stop()
      setSession((prev) => (prev ? { ...prev, lifecycle: LIFECYCLE.INTERRUPTED } : null))
    })
  }, [session?.sessionId, session?.lifecycle, agentState, stop, cancelTTS])

  const handleStart = useCallback(async () => {
    setError(null)
    try {
      const patientId = 'patient-' + Date.now()
      const s = await createSession(patientId)
      setSession(s)
      persistSession(s.sessionId, s.patientId, [])
      if (s.lifecycle === LIFECYCLE.PREPARING) {
        setScreen(SCREEN.INTERVIEW)
        await updateSession(s.sessionId, { lifecycle: LIFECYCLE.IN_PROGRESS })
        setSession((prev) => (prev ? { ...prev, lifecycle: LIFECYCLE.IN_PROGRESS } : null))
        setTimeout(() => speak(), 800)
      }
    } catch (e: unknown) {
      const err = e as Error & { sessionId?: string; session?: SessionState }
      const msg = err.message || 'Something went wrong'
      if (msg.includes('slots') || msg.includes('capacity') || err.sessionId) {
        setError('All interview slots are in use.')
        setScreen(SCREEN.WAIT)
        try {
          let s = err.session as SessionState | undefined
          if (!s?.sessionId && err.sessionId) {
            s = await getSession(err.sessionId)
          }
          if (s) {
            setSession(s)
            await joinWait(s.sessionId)
            const pos = await getQueuePosition(s.sessionId)
            setQueuePosition(pos.position)
          } else {
            const newSession = await createSession('patient-' + Date.now())
            setSession(newSession)
            await joinWait(newSession.sessionId)
            const pos = await getQueuePosition(newSession.sessionId)
            setQueuePosition(pos.position)
          }
        } catch {
          setError('Could not join wait list. Please try again in a moment.')
        }
      } else {
        setError(msg)
      }
    }
  }, [speak])

  const handlePatientSubmit = useCallback(() => {
    if (!session || (session.lifecycle !== LIFECYCLE.IN_PROGRESS && session.lifecycle !== LIFECYCLE.RESUMING)) return
    startListening()
    setTranscript((t) => [...t, { speaker: 'patient', text: '(Your response is being heard.)' }])
    speak()
  }, [session, speak, startListening])

  const handleInterrupt = useCallback(() => {
    if (!session) return
    updateSession(session.sessionId, { lifecycle: LIFECYCLE.INTERRUPTED })
      .then((s) => setSession(s))
      .catch((e: unknown) => {
        const err = e as { code?: string; status?: number }
        if (err.code === 'session_not_found') {
          clearPersistedSession()
          setSession(null)
          setScreen(SCREEN.ENTRY)
          setError('Session no longer available. Please start a new interview.')
        } else {
          setSession((prev) => (prev ? { ...prev, lifecycle: LIFECYCLE.INTERRUPTED } : null))
        }
      })
    cancelTTS()
    stopListening()
    stop()
  }, [session, stop, cancelTTS, stopListening])

  const handleResume = useCallback(async () => {
    if (!session) return
    setError(null)
    try {
      await updateSession(session.sessionId, { lifecycle: LIFECYCLE.RESUMING })
      const s = await getSession(session.sessionId)
      setSession(s)
      await updateSession(session.sessionId, { lifecycle: LIFECYCLE.IN_PROGRESS })
      setSession((prev) => (prev ? { ...prev, lifecycle: LIFECYCLE.IN_PROGRESS } : null))
      speak()
    } catch (e) {
      const err = e as SessionUpdateError & { code?: string; status?: number; message?: string }
      if (err.reason === 'interview_already_complete') {
        setSession((prev) => (prev ? { ...prev, lifecycle: LIFECYCLE.COMPLETED } : null))
        setScreen(SCREEN.COMPLETED)
        return
      }
      if (err.code === 'session_not_found') {
        clearPersistedSession()
        setSession(null)
        setScreen(SCREEN.ENTRY)
        setError('Session no longer available. Please start a new interview.')
        return
      }
      const msg = err.message || ''
      const serverUnreachable = !err.status || msg.includes('fetch') || msg.includes('network') || msg.includes('Failed')
      setError(serverUnreachable ? 'Cannot reach server. Check that the server is running and try Reconnect again.' : msg || 'Could not reconnect.')
    }
  }, [session, speak])

  const handleComplete = useCallback(async () => {
    if (!session) return
    cancelTTS()
    stopListening()
    stop()
    try {
      await completeSession(session.sessionId)
      clearPersistedSession()
      setSession((prev) => (prev ? { ...prev, lifecycle: LIFECYCLE.COMPLETED } : null))
      setScreen(SCREEN.COMPLETED)
    } catch (e: unknown) {
      const err = e as { code?: string; status?: number }
      if (err.code === 'session_not_found') {
        clearPersistedSession()
        setSession(null)
        setScreen(SCREEN.ENTRY)
        setError('Session no longer available. Please start a new interview.')
      } else {
        setError((e as Error).message || 'Could not end interview.')
      }
    }
  }, [session, stop, cancelTTS, stopListening])

  const rawLifecycle = session?.lifecycle ?? LIFECYCLE.PREPARING
  const lifecycle =
    screen === SCREEN.INTERVIEW || screen === SCREEN.WAIT
      ? rawLifecycle === LIFECYCLE.INTERRUPTED || rawLifecycle === LIFECYCLE.COMPLETED
        ? rawLifecycle
        : LIFECYCLE.IN_PROGRESS
      : rawLifecycle
  const showReassurance = agentState === AGENT_STATE.THINKING && (lifecycle === LIFECYCLE.IN_PROGRESS || lifecycle === LIFECYCLE.RESUMING)
  const liveCaption = currentLine || ''
  const showMicPrompt =
    speechSupported &&
    screen === SCREEN.INTERVIEW &&
    (session?.lifecycle === LIFECYCLE.IN_PROGRESS || session?.lifecycle === LIFECYCLE.RESUMING) &&
    agentState === AGENT_STATE.LISTENING &&
    !listening

  return {
    screen,
    setScreen,
    session,
    setSession,
    transcript,
    setTranscript,
    error,
    setError,
    queuePosition,
    transcriptOpen,
    setTranscriptOpen,
    lifecycle,
    showReassurance,
    liveCaption,
    showMicPrompt,
    agentState,
    cameraStream,
    cameraError,
    cameraActive,
    startCamera,
    stopCamera,
    listening,
    interim,
    startListening,
    stopListening,
    speechSupported,
    handleStart,
    handlePatientSubmit,
    handleInterrupt,
    handleResume,
    handleComplete,
  }
}
