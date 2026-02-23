import type { Lifecycle } from '../api/client'
import { LIFECYCLE } from '../constants/status'

const LABELS: Record<Lifecycle, string> = {
  [LIFECYCLE.PREPARING]: 'Getting ready for you…',
  [LIFECYCLE.IN_PROGRESS]: 'Interview in progress',
  [LIFECYCLE.INTERRUPTED]: 'Connection interrupted',
  [LIFECYCLE.RESUMING]: 'Reconnecting…',
  [LIFECYCLE.COMPLETED]: 'Interview complete',
}

const STYLES: Record<Lifecycle, string> = {
  [LIFECYCLE.PREPARING]: 'bg-slate-700/80 text-amber-200',
  [LIFECYCLE.IN_PROGRESS]: 'bg-emerald-900/60 text-emerald-100',
  [LIFECYCLE.INTERRUPTED]: 'bg-amber-900/70 text-amber-100',
  [LIFECYCLE.RESUMING]: 'bg-sky-900/60 text-sky-100',
  [LIFECYCLE.COMPLETED]: 'bg-slate-700/80 text-slate-200',
}

interface Props {
  lifecycle: Lifecycle
  onResume?: () => void
}

export function LifecycleBanner({ lifecycle, onResume }: Props) {
  return (
    <div
      className={`safe-area-top flex min-h-10 items-center justify-center px-4 py-2 text-sm font-medium ${STYLES[lifecycle]}`}
      role="status"
      aria-live="polite"
    >
      <span>{LABELS[lifecycle]}</span>
      {lifecycle === LIFECYCLE.INTERRUPTED && onResume && (
        <button
          type="button"
          onClick={onResume}
          className="ml-3 rounded-full bg-amber-500/30 px-3 py-1 text-amber-100 hover:bg-amber-500/50"
        >
          Reconnect
        </button>
      )}
    </div>
  )
}
