import { useCallback } from 'react'

export function useSpeechSynthesis() {
  const speak = useCallback((text: string, onEnd?: () => void) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      onEnd?.()
      return
    }
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.rate = 0.92
    u.pitch = 1.08
    const voices = window.speechSynthesis.getVoices()
    const youngFemale = voices.find(
      (v) =>
        v.lang.startsWith('en') &&
        (v.name.toLowerCase().includes('female') ||
          v.name.includes('Samantha') ||
          v.name.includes('Zira') ||
          v.name.includes('Victoria') ||
          v.name.includes('Karen') ||
          v.name.includes('Kate') ||
          v.name.includes('Aria') ||
          v.name.includes('Susan') ||
          v.name.includes('Google'))
    )
    const fallback = voices.find((v) => v.lang.startsWith('en'))
    u.voice = youngFemale || fallback || null
    u.lang = 'en-US'
    u.onend = () => onEnd?.()
    u.onerror = () => onEnd?.()
    window.speechSynthesis.speak(u)
  }, [])

  const cancel = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel()
  }, [])

  return { speak, cancel }
}
