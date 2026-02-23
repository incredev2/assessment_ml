import { useState, useCallback, useRef, useEffect } from 'react'

interface ISpeechRecognition extends EventTarget {
  start(): void
  stop(): void
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((e: { resultIndex: number; results: { length: number; [i: number]: { isFinal: boolean; 0: { transcript: string } } } }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
}

declare global {
  interface Window {
    SpeechRecognition?: new () => ISpeechRecognition
    webkitSpeechRecognition?: new () => ISpeechRecognition
  }
}

const SpeechRecognitionAPI =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : undefined

export function useSpeechRecognition(onResult: (text: string) => void, enabled: boolean) {
  const [listening, setListening] = useState(false)
  const [supported, setSupported] = useState(false)
  const [interim, setInterim] = useState('')
  const recognitionRef = useRef<ISpeechRecognition | null>(null)

  useEffect(() => {
    setSupported(!!SpeechRecognitionAPI)
  }, [])

  const start = useCallback(() => {
    if (!SpeechRecognitionAPI || !enabled) return
    const rec = new SpeechRecognitionAPI()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = 'en-US'
    rec.onresult = (e: { resultIndex: number; results: { length: number; [i: number]: { isFinal: boolean; 0: { transcript: string } } } }) => {
      let final = ''
      let interimText = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const item = e.results[i]
        const text = item[0].transcript
        if (item.isFinal) final += text
        else interimText += text
      }
      if (final) onResult(final.trim())
      setInterim(interimText)
    }
    rec.onerror = () => setListening(false)
    rec.onend = () => setListening(false)
    try {
      rec.start()
      recognitionRef.current = rec
      setListening(true)
    } catch {
      setListening(false)
    }
  }, [enabled, onResult])

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {}
      recognitionRef.current = null
    }
    setListening(false)
    setInterim('')
  }, [])

  return { listening, interim, start, stop, supported }
}
