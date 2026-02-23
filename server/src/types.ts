export type InterviewLifecycle = 'preparing' | 'in-progress' | 'interrupted' | 'resuming' | 'completed'
export type AgentState = 'speaking' | 'listening' | 'thinking'

export type FlowStep = 'intake' | 'diagnosis' | 'follow-up' | 'other'

export const SESSION_SCHEMA_VERSION = 1

export interface SessionState {
  sessionId: string
  patientId: string
  lifecycle: InterviewLifecycle
  agentState: AgentState
  startedAt: string
  lastActivityAt: string
  expiresAt?: string
  segments: TranscriptSegment[]
  flowStep?: FlowStep
  safetyFlag?: boolean
  schemaVersion?: number
  metadata?: Record<string, unknown>
}

export interface TranscriptSegment {
  segmentId: string
  sessionId: string
  startedAt: string
  endedAt: string | null
  utterances: Utterance[]
  dropped: boolean
}

export interface Utterance {
  id: string
  speaker: 'patient' | 'agent'
  text: string
  timestamp: string
}

export interface StitchedTranscript {
  sessionId: string
  orderedSegments: TranscriptSegment[]
  gaps: { afterSegmentId: string; message: string }[]
  fullUtterances: (Utterance & { segmentId: string; gapBefore?: boolean })[]
}
