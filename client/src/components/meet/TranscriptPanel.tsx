import { useEffect, useRef } from 'react'

interface TranscriptEntry {
  speaker: string
  text: string
}

interface TranscriptPanelProps {
  entries: TranscriptEntry[]
  open: boolean
  onClose: () => void
  className?: string
}

export function TranscriptPanel({ entries, open, onClose, className = '' }: TranscriptPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [open, entries])

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/40 ${open ? 'block' : 'hidden'} md:pointer-events-none`}
        aria-hidden="true"
        onClick={onClose}
      />
      <aside
        className={`fixed z-50 flex flex-col bg-slate-900 border-slate-700 transition-transform duration-200 ease-out ${className}
          bottom-0 left-0 right-0 h-[60vh] max-h-[400px] rounded-t-xl border-t
          md:top-14 md:bottom-20 md:left-auto md:right-0 md:w-80 md:max-w-[90vw] md:h-auto md:max-h-none md:rounded-l-xl md:rounded-tr-none md:border-l md:border-t-0 md:shadow-2xl
          ${open ? 'translate-y-0 translate-x-0' : 'translate-y-full md:translate-x-full'}`}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 shrink-0">
          <h3 className="text-sm font-semibold text-slate-200">Transcript</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-700 hover:text-slate-200"
            aria-label="Close transcript"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 py-3 space-y-3 min-h-0"
        >
          {entries.length === 0 ? (
            <p className="text-slate-500 text-sm">Nothing yet. Speak or wait for the AI to respond.</p>
          ) : (
            entries.map((e, i) => (
              <div key={i} className="flex gap-2">
                <span className="shrink-0 text-xs font-medium text-slate-500 w-12 pt-0.5">
                  {e.speaker === 'agent' ? 'AI' : 'You'}
                </span>
                <p className={`text-sm ${e.speaker === 'agent' ? 'text-sky-200' : 'text-slate-300'}`}>
                  {e.text}
                </p>
              </div>
            ))
          )}
        </div>
      </aside>
    </>
  )
}
