import type { StoredSession } from '../types/interview'
import { SESSION_STORAGE_KEY } from '../constants/storage'

export function persistSession(
  sessionId: string,
  patientId: string,
  transcript?: { speaker: string; text: string }[]
): void {
  try {
    const existing = localStorage.getItem(SESSION_STORAGE_KEY)
    const data: StoredSession = existing ? { ...JSON.parse(existing), sessionId, patientId } : { sessionId, patientId }
    if (transcript !== undefined) data.transcript = transcript
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(data))
  } catch {}
}

export function clearPersistedSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {}
}

export function getStoredSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as StoredSession
  } catch {
    return null
  }
}
