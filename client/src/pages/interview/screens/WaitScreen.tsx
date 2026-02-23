interface WaitScreenProps {
  queuePosition: number
}

export function WaitScreen({ queuePosition }: WaitScreenProps) {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 text-center">
        <h2 className="text-lg font-semibold text-slate-100 mb-2">You're in line</h2>
        <p className="text-slate-400 text-sm mb-4">
          We're at capacity. You're #{queuePosition} in line. We'll start as soon as a slot opens.
        </p>
        <p className="text-slate-500 text-xs">Keep this page open.</p>
      </div>
    </div>
  )
}
