import { v4 as uuidv4 } from 'uuid'
import type { SessionState, TranscriptSegment } from '../types.js'
import { SESSION_SCHEMA_VERSION } from '../types.js'

const sessions = new Map<string, SessionState>()
const MAX_ACTIVE_SESSIONS = 50
const SESSION_TTL_MINUTES = 30

function addMinutes(iso: string, minutes: number): string {
  return new Date(new Date(iso).getTime() + minutes * 60 * 1000).toISOString()
}

export function createSession(patientId: string): { state: SessionState; slotAvailable: boolean } {
  const sessionId = uuidv4()
  const now = new Date().toISOString()
  const state: SessionState = {
    sessionId,
    patientId,
    lifecycle: 'preparing',
    agentState: 'listening',
    startedAt: now,
    lastActivityAt: now,
    expiresAt: addMinutes(now, SESSION_TTL_MINUTES),
    segments: [],
    schemaVersion: SESSION_SCHEMA_VERSION,
  }
  sessions.set(sessionId, state)
  const slotAvailable = getActiveSessionCount() < MAX_ACTIVE_SESSIONS
  return { state, slotAvailable }
}

export function getSession(sessionId: string): SessionState | undefined {
  return sessions.get(sessionId)
}

export function updateSession(sessionId: string, patch: Partial<SessionState>): SessionState | undefined {
  const s = sessions.get(sessionId)
  if (!s) return undefined
  const now = new Date().toISOString()
  const updated: SessionState = {
    ...s,
    ...patch,
    lastActivityAt: now,
    expiresAt: patch.expiresAt !== undefined ? patch.expiresAt : addMinutes(now, SESSION_TTL_MINUTES),
  }
  sessions.set(sessionId, updated)
  return updated
}

export function addSegment(sessionId: string, segment: Omit<TranscriptSegment, 'segmentId' | 'sessionId'>): TranscriptSegment | undefined {
  const s = sessions.get(sessionId)
  if (!s) return undefined
  const newSegment: TranscriptSegment = {
    ...segment,
    segmentId: uuidv4(),
    sessionId,
  }
  s.segments.push(newSegment)
  s.lastActivityAt = new Date().toISOString()
  return newSegment
}

export function getActiveSessionCount(): number {
  let count = 0
  for (const s of sessions.values()) {
    if (s.lifecycle === 'in-progress' || s.lifecycle === 'resuming') count++
  }
  return count
}

export function canAcceptNewSession(): boolean {
  return getActiveSessionCount() < MAX_ACTIVE_SESSIONS
}

export function listSessionsByPatient(patientId: string): SessionState[] {
  return Array.from(sessions.values()).filter((s) => s.patientId === patientId)
}
