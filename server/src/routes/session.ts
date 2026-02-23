import { Router } from 'express'
import {
  createSession,
  getSession,
  updateSession,
  addSegment,
  listSessionsByPatient,
} from '../store/sessionStore.js'
import { registerActive, unregisterActive, enqueue, cleanupStale, getQueuePosition, getEstimatedWaitMinutes } from '../queue/rateLimit.js'
import { canResumeSession } from '../session/resumeRules.js'
import type { InterviewLifecycle, AgentState, FlowStep } from '../types.js'
import type { ResumeFailureReason } from '../session/resumeRules.js'

export const sessionRouter = Router()

function resumeNotAllowedMessage(reason: ResumeFailureReason): string {
  switch (reason) {
    case 'interview_already_complete':
      return 'This interview is already complete.'
    case 'session_expired':
    case 'resume_window_expired':
      return 'Too much time has passed. Please start a new interview.'
    case 'safety_triggered':
      return 'This session cannot be resumed for safety reasons. Please start a new interview.'
    case 'user_mismatch':
      return 'This session belongs to another user. Please start a new interview.'
    case 'schema_incompatibility':
      return 'This session is from an older version. Please start a new interview.'
    default:
      return 'This session cannot be resumed. Please start a new interview.'
  }
}

sessionRouter.post('/', (req, res) => {
  cleanupStale((id) => getSession(id)?.lastActivityAt)
  const patientId = (req.body.patientId as string) || 'anonymous'
  const { state: session, slotAvailable } = createSession(patientId)
  if (!slotAvailable) {
    res.status(503).json({
      error: 'capacity_full',
      message: "We're currently assisting other patients. You can join the wait to see your position and estimated wait time, or try again shortly.",
      sessionId: session.sessionId,
      queueAction: 'wait',
      session,
    })
    return
  }
  registerActive(session.sessionId)
  res.json(session)
})

sessionRouter.get('/:sessionId', (req, res) => {
  const session = getSession(req.params.sessionId)
  if (!session) {
    res.status(404).json({ error: 'Session not found' })
    return
  }
  res.json(session)
})

sessionRouter.get('/:sessionId/can-resume', (req, res) => {
  const session = getSession(req.params.sessionId)
  if (!session) {
    res.status(404).json({ error: 'Session not found' })
    return
  }
  const patientId = req.query.patientId as string | undefined
  const result = canResumeSession(session, { patientId })
  res.json({
    canResume: result.allowed,
    reason: result.reason,
    message: result.reason ? resumeNotAllowedMessage(result.reason) : undefined,
  })
})

sessionRouter.patch('/:sessionId', (req, res) => {
  cleanupStale((id) => getSession(id)?.lastActivityAt)
  const { lifecycle, agentState, patientId, flowStep } = req.body as {
    lifecycle?: InterviewLifecycle
    agentState?: AgentState
    patientId?: string
    flowStep?: FlowStep
  }
  if (lifecycle === 'interrupted') {
    const session = updateSession(req.params.sessionId, { lifecycle, agentState })
    if (!session) {
      res.status(404).json({ error: 'Session not found' })
      return
    }
    unregisterActive(session.sessionId)
    return res.json(session)
  }
  if (lifecycle === 'in-progress' || lifecycle === 'resuming') {
    const existing = getSession(req.params.sessionId)
    if (existing) {
      if (existing.lifecycle === 'completed') {
        res.status(400).json({
          error: 'resume_not_allowed',
          reason: 'interview_already_complete',
          message: resumeNotAllowedMessage('interview_already_complete'),
        })
        return
      }
      if (existing.lifecycle === 'interrupted' || existing.lifecycle === 'resuming') {
        const resumeCheck = canResumeSession(existing, { patientId })
        if (!resumeCheck.allowed && resumeCheck.reason) {
          res.status(400).json({
            error: 'resume_not_allowed',
            reason: resumeCheck.reason,
            message: resumeNotAllowedMessage(resumeCheck.reason),
          })
          return
        }
      }
    }
    const registered = registerActive(req.params.sessionId)
    if (!registered) {
      res.status(503).json({
        error: 'capacity_full',
        message: "We're currently assisting other patients. You're in line to resume. Wait a moment or try again shortly.",
      })
      return
    }
  }
  const session = updateSession(req.params.sessionId, { lifecycle, agentState, flowStep })
  if (!session) {
    if (lifecycle === 'in-progress' || lifecycle === 'resuming') unregisterActive(req.params.sessionId)
    res.status(404).json({ error: 'Session not found' })
    return
  }
  res.json(session)
})

sessionRouter.post('/:sessionId/segments', (req, res) => {
  const session = getSession(req.params.sessionId)
  if (!session) {
    res.status(404).json({ error: 'Session not found' })
    return
  }
  const segment = addSegment(req.params.sessionId, req.body)
  if (!segment) {
    res.status(400).json({ error: 'Failed to add segment' })
    return
  }
  res.json(segment)
})

sessionRouter.post('/:sessionId/complete', (req, res) => {
  const session = updateSession(req.params.sessionId, { lifecycle: 'completed' })
  if (session) unregisterActive(session.sessionId)
  if (!session) {
    res.status(404).json({ error: 'Session not found' })
    return
  }
  res.json(session)
})

sessionRouter.post('/:sessionId/join-wait', (req, res) => {
  const sessionId = req.params.sessionId
  const session = getSession(sessionId)
  if (!session) {
    res.status(404).json({ error: 'Session not found' })
    return
  }
  enqueue(sessionId).then(() => {
    res.json({
      status: 'slot_available',
      sessionId,
      message: 'A slot is available. You can start your interview now.',
    })
  })
})

sessionRouter.get('/patient/:patientId', (req, res) => {
  const list = listSessionsByPatient(req.params.patientId)
  res.json(list)
})
