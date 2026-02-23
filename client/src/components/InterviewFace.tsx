import { useState } from 'react'
import type { AgentState } from '../api/client'
import { AGENT_STATE } from '../constants/status'

const STATE_LABELS: Record<AgentState, string> = {
  [AGENT_STATE.LISTENING]: 'Listening',
  [AGENT_STATE.THINKING]: 'Thinking',
  [AGENT_STATE.SPEAKING]: 'Speaking',
}

interface InterviewFaceProps {
  state: AgentState
  className?: string
}

function AvatarSVG({ state }: { state: AgentState }) {
  return (
    <svg
      viewBox="0 0 200 220"
      className="w-full max-w-[240px] md:max-w-md h-auto text-slate-300"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="faceGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id="cheekGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#64748b" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#475569" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="110" rx="85" ry="95" fill="url(#faceGrad)" stroke="#64748b" strokeWidth="1" />
      <ellipse cx="100" cy="108" rx="75" ry="88" fill="#334155" />
      <ellipse cx="65" cy="95" rx="8" ry="10" fill="#1e293b" />
      <ellipse cx="135" cy="95" rx="8" ry="10" fill="#1e293b" />
      {state === AGENT_STATE.LISTENING && (
        <>
          <ellipse cx="65" cy="94" rx="4" ry="5" fill="#94a3b8" className="animate-pulse" />
          <ellipse cx="135" cy="94" rx="4" ry="5" fill="#94a3b8" className="animate-pulse" />
          <path d="M 75 135 Q 100 148 125 135" stroke="#64748b" strokeWidth="3" strokeLinecap="round" fill="none" className="animate-pulse" style={{ opacity: 0.8 }} />
        </>
      )}
      {state === AGENT_STATE.THINKING && (
        <>
          <ellipse cx="65" cy="92" rx="5" ry="6" fill="#94a3b8" />
          <ellipse cx="135" cy="92" rx="5" ry="6" fill="#94a3b8" />
          <path d="M 70 132 Q 100 125 130 132" stroke="#64748b" strokeWidth="2" strokeLinecap="round" fill="none" style={{ opacity: 0.7 }} />
          <circle cx="100" cy="165" r="12" fill="none" stroke="#64748b" strokeWidth="2" className="animate-pulse" style={{ opacity: 0.6 }} />
          <circle cx="92" cy="162" r="2" fill="#94a3b8" className="animate-pulse" />
          <circle cx="100" cy="163" r="2" fill="#94a3b8" className="animate-pulse" style={{ animationDelay: '0.2s' }} />
          <circle cx="108" cy="162" r="2" fill="#94a3b8" className="animate-pulse" style={{ animationDelay: '0.4s' }} />
        </>
      )}
      {state === AGENT_STATE.SPEAKING && (
        <>
          <ellipse cx="65" cy="95" rx="4" ry="5" fill="#94a3b8" />
          <ellipse cx="135" cy="95" rx="4" ry="5" fill="#94a3b8" />
          <ellipse cx="100" cy="142" rx="18" ry="12" fill="#475569" className="origin-center animate-speak" />
          <path d="M 82 135 L 82 148 L 118 148 L 118 135" fill="#334155" className="origin-center animate-speak" style={{ animationDelay: '0.15s' }} />
        </>
      )}
      <ellipse cx="55" cy="85" rx="12" ry="8" fill="url(#cheekGrad)" />
      <ellipse cx="145" cy="85" rx="12" ry="8" fill="url(#cheekGrad)" />
    </svg>
  )
}

export function InterviewFace({ state, className = '' }: InterviewFaceProps) {
  const [imageError, setImageError] = useState(false)

  if (imageError) {
    return (
      <div className={`flex flex-col items-center justify-center ${className}`} role="img" aria-label={`AI interviewer is ${state}`}>
        <AvatarSVG state={state} />
      </div>
    )
  }

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden ${className}`}
      role="img"
      aria-label={`AI interviewer is ${state}`}
    >
      <img
        src="/doctor.jpg"
        alt="Doctor"
        className="w-full h-full object-cover object-center"
        onError={() => setImageError(true)}
      />
      <span className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-black/60 text-white text-xs font-medium backdrop-blur-sm">
        {STATE_LABELS[state]}
      </span>
    </div>
  )
}
