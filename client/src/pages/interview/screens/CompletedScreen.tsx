export function CompletedScreen() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 text-center">
        <h2 className="text-lg font-semibold text-slate-100 mb-2">Interview complete</h2>
        <p className="text-slate-400 text-sm mb-4">Your interview has been saved. A clinician will review it.</p>
        <p className="text-slate-500 text-sm mb-4">Take care.</p>
        <a href="/" className="text-emerald-400 text-sm hover:underline">
          Back to home
        </a>
      </div>
    </div>
  )
}
