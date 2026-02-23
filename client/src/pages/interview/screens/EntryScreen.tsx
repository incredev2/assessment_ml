import { Logo } from '../../../components/Logo'

interface EntryScreenProps {
  restoring: boolean
  error: string | null
  onStart: () => void
}

export function EntryScreen({ restoring, error, onStart }: EntryScreenProps) {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 md:p-8 shadow-xl">
        <Logo variant="stacked" className="mb-6" />
        {restoring ? (
          <p className="text-slate-400 text-sm text-center">Checking for existing session…</p>
        ) : (
          <>
            <p className="text-slate-400 text-sm md:text-base text-center mb-6">
              A short face-to-face voice interview. You'll see and hear the AI; speak when it's your turn. If the connection drops, you can reconnect and continue.
            </p>
            {error && <p className="text-amber-400 text-sm text-center mb-4">{error}</p>}
            <button
              type="button"
              onClick={onStart}
              className="w-full rounded-xl bg-emerald-600 py-3.5 font-medium text-white hover:bg-emerald-500 active:bg-emerald-700 transition-colors"
            >
              Join interview
            </button>
          </>
        )}
      </div>
      {!restoring && (
        <a href="/timeline" className="mt-6 text-slate-500 text-sm hover:text-slate-400">
          Clinician timeline
        </a>
      )}
    </div>
  )
}
