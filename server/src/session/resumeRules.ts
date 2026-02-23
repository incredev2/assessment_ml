import type { SessionState } from '../types.js'
import { SESSION_SCHEMA_VERSION } from '../types.js'

export const RESUME_WINDOW_MINUTES = 30
const RESUME_WINDOW_MS = RESUME_WINDOW_MINUTES * 60 * 1000

export type ResumeFailureReason =
  | 'interview_already_complete'
  | 'session_expired'
  | 'resume_window_expired'
  | 'invalid_state'
  | 'safety_triggered'
  | 'user_mismatch'
  | 'schema_incompatibility'

export function canResumeSession(
  session: SessionState,
  options?: { patientId?: string }
): { allowed: boolean; reason?: ResumeFailureReason } {
  if (session.lifecycle === 'completed') {
    return { allowed: false, reason: 'interview_already_complete' }
  }
  if (session.lifecycle !== 'interrupted' && session.lifecycle !== 'resuming' && session.lifecycle !== 'in-progress' && session.lifecycle !== 'preparing') {
    return { allowed: false, reason: 'invalid_state' }
  }
  const now = Date.now()
  const expiresAt = session.expiresAt ? new Date(session.expiresAt).getTime() : null
  if (expiresAt != null && now > expiresAt) {
    return { allowed: false, reason: 'session_expired' }
  }
  const lastActivity = new Date(session.lastActivityAt).getTime()
  if (now - lastActivity > RESUME_WINDOW_MS) {
    return { allowed: false, reason: 'resume_window_expired' }
  }
  if (session.safetyFlag === true) {
    return { allowed: false, reason: 'safety_triggered' }
  }
  if (options?.patientId != null && options.patientId !== session.patientId) {
    return { allowed: false, reason: 'user_mismatch' }
  }
  const schemaVersion = session.schemaVersion ?? 1
  if (schemaVersion !== SESSION_SCHEMA_VERSION) {
    return { allowed: false, reason: 'schema_incompatibility' }
  }
  return { allowed: true }
}
