import type { AgentState } from '../api/client'
import { AGENT_STATE } from '../constants/status'

const LABELS: Record<AgentState, string> = {
  [AGENT_STATE.SPEAKING]: 'Speaking',
  [AGENT_STATE.LISTENING]: 'Listening to you',
  [AGENT_STATE.THINKING]: 'Thinking',
}

export function AgentStateIndicator({ state }: { state: AgentState }) {
  return (
    <div className="flex items-center gap-2 text-slate-400" role="status" aria-live="polite">
      {state === AGENT_STATE.THINKING && (
        <span className="flex gap-1">
          <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-amber-400" style={{ animationDelay: '0ms' }} />
          <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-amber-400" style={{ animationDelay: '200ms' }} />
          <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-amber-400" style={{ animationDelay: '400ms' }} />
        </span>
      )}
      {state === AGENT_STATE.LISTENING && (
        <span className="flex gap-0.5">
          <span className="h-2 w-0.5 animate-breathing rounded-full bg-emerald-400" />
          <span className="h-3 w-0.5 animate-breathing rounded-full bg-emerald-400" style={{ animationDelay: '150ms' }} />
          <span className="h-2 w-0.5 animate-breathing rounded-full bg-emerald-400" style={{ animationDelay: '300ms' }} />
        </span>
      )}
      {state === AGENT_STATE.SPEAKING && (
        <span className="h-2 w-2 rounded-full bg-sky-400 animate-pulse" />
      )}
      <span className="text-sm">{LABELS[state]}</span>
    </div>
  )
}
