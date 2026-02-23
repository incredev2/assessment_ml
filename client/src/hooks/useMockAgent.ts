import { useState, useCallback, useRef } from 'react'
import type { AgentState } from '../api/client'
import { AGENT_STATE } from '../constants/status'

const MOCK_PROMPTS = [
  "I'm here with you. How have you been feeling over the past few days?",
  "Thank you for sharing that. When did you first notice these feelings?",
  "That sounds really hard. Can you tell me a bit more about what's been going on?",
  "I hear you. You're not alone in this. What do you do when things feel overwhelming?",
  "Thank you for trusting me with that. How is your sleep lately?",
  "It's okay to take your time. Is there anything that usually helps you feel a bit better?",
  "I'm still here. Take all the time you need.",
]

export function useMockAgent(
  sessionId: string | null,
  onUtterance: (text: string) => void,
  onSpeak: (text: string, onDone: () => void) => void
) {
  const [agentState, setAgentState] = useState<AgentState>(AGENT_STATE.LISTENING)
  const [currentLine, setCurrentLine] = useState('')
  const indexRef = useRef(0)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>()

  const speak = useCallback(() => {
    if (!sessionId) return
    setAgentState(AGENT_STATE.THINKING)
    const thinkingDuration = 1200 + Math.random() * 1800
    timeoutRef.current = setTimeout(() => {
      setAgentState(AGENT_STATE.SPEAKING)
      const prompt = MOCK_PROMPTS[indexRef.current % MOCK_PROMPTS.length]
      indexRef.current += 1
      setCurrentLine(prompt)
      onUtterance(prompt)
      onSpeak(prompt, () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current)
        setCurrentLine('')
        setAgentState(AGENT_STATE.LISTENING)
      })
    }, thinkingDuration)
  }, [sessionId, onUtterance, onSpeak])

  const stop = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setAgentState(AGENT_STATE.LISTENING)
    setCurrentLine('')
  }, [])

  return { agentState, currentLine, speak, stop }
}
