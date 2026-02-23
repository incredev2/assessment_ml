import type { Lifecycle } from '../../api/client'
import { LIFECYCLE } from '../../constants/status'
import { Logo } from '../Logo'

const LABELS: Record<Lifecycle, string> = {
  [LIFECYCLE.PREPARING]: 'Getting ready…',
  [LIFECYCLE.IN_PROGRESS]: 'In progress',
  [LIFECYCLE.INTERRUPTED]: 'Connection lost',
  [LIFECYCLE.RESUMING]: 'Reconnecting…',
  [LIFECYCLE.COMPLETED]: 'Ended',
}

interface MeetTopBarProps {
  lifecycle: Lifecycle
  onResume?: () => void
  onSimulateDrop?: () => void
}

export function MeetTopBar({ lifecycle, onResume, onSimulateDrop }: MeetTopBarProps) {
  const isInterrupted = lifecycle === LIFECYCLE.INTERRUPTED
  const inProgress = lifecycle === LIFECYCLE.IN_PROGRESS || lifecycle === LIFECYCLE.RESUMING
  return (
    <header className="flex items-center justify-between px-5 py-3 md:px-6 md:py-3.5 min-h-[56px] md:min-h-[60px] bg-slate-900 border-b border-slate-700 shrink-0 safe-area-top shadow-sm">
      <Logo className="shrink-0" />
      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-500">{LABELS[lifecycle]}</span>
        {isInterrupted && onResume && (
          <button
            type="button"
            onClick={onResume}
            className="rounded-full bg-amber-500/20 text-amber-300 px-4 py-2 text-xs font-medium hover:bg-amber-500/30 transition-colors"
          >
            Reconnect
          </button>
        )}
        {inProgress && onSimulateDrop && (
          <button
            type="button"
            onClick={onSimulateDrop}
            className="rounded-full bg-slate-600/60 text-slate-400 px-4 py-2 text-xs hover:bg-slate-600 transition-colors"
          >
            Simulate drop
          </button>
        )}
      </div>
    </header>
  )
}
