import type { LifecycleValue, AgentStateValue } from '../constants/status'

const BASE = '/api'

export type Lifecycle = LifecycleValue
export type AgentState = AgentStateValue

export interface SessionState {
  sessionId: string
  patientId: string
  lifecycle: Lifecycle
  agentState: AgentState
  startedAt: string
  lastActivityAt: string
  segments: unknown[]
}

export interface Capacity {
  active: number
  max: number
  queued: number
}

export async function createSession(patientId: string): Promise<SessionState> {
  const res = await fetch(`${BASE}/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ patientId }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.message || 'Could not start session') as Error & { sessionId?: string; session?: SessionState }
    err.sessionId = data.sessionId
    err.session = data.session
    throw err
  }
  return data
}

export async function getSession(sessionId: string): Promise<SessionState> {
  const res = await fetch(`${BASE}/sessions/${sessionId}`)
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    const err = new Error('Session not found') as Error & { code?: string; status?: number }
    err.code = res.status === 404 && data.error === 'Session not found' ? 'session_not_found' : undefined
    err.status = res.status
    throw err
  }
  return res.json()
}

export async function getCanResume(sessionId: string, patientId?: string): Promise<{ canResume: boolean; reason?: string; message?: string }> {
  const url = patientId ? `${BASE}/sessions/${sessionId}/can-resume?patientId=${encodeURIComponent(patientId)}` : `${BASE}/sessions/${sessionId}/can-resume`
  const res = await fetch(url)
  if (!res.ok) return { canResume: false }
  return res.json()
}

export interface SessionUpdateError extends Error {
  code?: string
  reason?: string
  status?: number
}

export async function updateSession(
  sessionId: string,
  patch: { lifecycle?: Lifecycle; agentState?: AgentState }
): Promise<SessionState> {
  const res = await fetch(`${BASE}/sessions/${sessionId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.message || 'Update failed') as SessionUpdateError
    err.code = res.status === 404 && data.error === 'Session not found' ? 'session_not_found' : data.error
    err.reason = data.reason
    err.status = res.status
    throw err
  }
  return data
}

export async function completeSession(sessionId: string): Promise<SessionState> {
  const res = await fetch(`${BASE}/sessions/${sessionId}/complete`, { method: 'POST' })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.message || 'Complete failed') as Error & { code?: string; status?: number }
    err.code = res.status === 404 && data.error === 'Session not found' ? 'session_not_found' : undefined
    err.status = res.status
    throw err
  }
  return data
}

export async function joinWait(sessionId: string): Promise<{ status: string }> {
  const res = await fetch(`${BASE}/sessions/${sessionId}/join-wait`, { method: 'POST' })
  if (!res.ok) throw new Error('Join wait failed')
  return res.json()
}

export async function getCapacity(): Promise<Capacity> {
  const res = await fetch(`${BASE}/queue/capacity`)
  if (!res.ok) throw new Error('Capacity check failed')
  return res.json()
}

export async function getQueuePosition(sessionId: string): Promise<{ position: number; estimatedWaitMinutes: number }> {
  const res = await fetch(`${BASE}/queue/position/${sessionId}`)
  if (!res.ok) throw new Error('Queue position failed')
  const data = await res.json()
  return { position: data.position, estimatedWaitMinutes: data.estimatedWaitMinutes ?? 0 }
}
