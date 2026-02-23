export const LIFECYCLE = {
  PREPARING: 'preparing',
  IN_PROGRESS: 'in-progress',
  INTERRUPTED: 'interrupted',
  RESUMING: 'resuming',
  COMPLETED: 'completed',
} as const

export const AGENT_STATE = {
  SPEAKING: 'speaking',
  LISTENING: 'listening',
  THINKING: 'thinking',
} as const

export const SCREEN = {
  ENTRY: 'entry',
  WAIT: 'wait',
  INTERVIEW: 'interview',
  COMPLETED: 'completed',
} as const

export type LifecycleValue = (typeof LIFECYCLE)[keyof typeof LIFECYCLE]
export type AgentStateValue = (typeof AGENT_STATE)[keyof typeof AGENT_STATE]
export type ScreenValue = (typeof SCREEN)[keyof typeof SCREEN]
