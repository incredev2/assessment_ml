const iconSize = 'w-6 h-6 md:w-7 md:h-7'

export function MicIcon({ muted }: { muted: boolean }) {
  if (muted) {
    return (
      <svg className={`${iconSize} text-slate-300`} fill="currentColor" viewBox="0 0 24 24">
        <path d="M19 11h-1.7c0 .74-.16 1.43-.43 2.05l1.23 1.23c.56-.98.9-2.09.9-3.28zm-4.02.17c0-.06.02-.11.02-.17V5c0-1.66-1.34-3-3-3S9 3.34 9 5v.18c0 .06.02.11.02.17 0 .11.02.22.02.33 0 2.76 2.24 5 5 5s5-2.24 5-5c0-.11-.02-.22-.02-.33zM4.27 3L3 4.27l6.01 6.01V11c0 1.66 1.33 3 2.99 3 .22 0 .44-.03.65-.08l1.66 1.66c-.71.33-1.5.52-2.31.52-2.76 0-5-2.24-5-5 0-.81.19-1.56.52-2.31L4.27 3zM12 21c1.66 0 3-1.34 3-3v-1.73l-3-3V18c0 .55.45 1 1 1zm7-5h-3.07c-.5 1.12-1.35 2.1-2.42 2.72L14 15.73V17c0 .55.45 1 1 1h3z" />
      </svg>
    )
  }
  return (
    <svg className={`${iconSize} text-white`} fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z" />
    </svg>
  )
}

export function CameraIcon({ on }: { on: boolean }) {
  return (
    <svg className={`${iconSize} ${on ? 'text-white' : 'text-slate-400'}`} fill="currentColor" viewBox="0 0 24 24">
      <path d="M18 10.48V6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-4.48l4 3.98v-11l-4 3.98zm-2-.79V18H4V6h12v3.69z" />
    </svg>
  )
}

export function TranscriptIcon() {
  return (
    <svg className={`${iconSize} text-white`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  )
}

export function LeaveIcon() {
  return (
    <svg className={`${iconSize} text-white`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  )
}
