import type { ScreenValue } from '../constants/status'

export type InterviewScreen = ScreenValue

export interface TranscriptEntry {
  speaker: string
  text: string
}

export interface StoredSession {
  sessionId: string
  patientId: string
  transcript?: TranscriptEntry[]
}
