interface Props {
  visible: boolean
}

export function ProcessingReassurance({ visible }: Props) {
  if (!visible) return null
  return (
    <div
      className="flex flex-col items-center gap-2 rounded-2xl bg-slate-800/60 px-5 py-4 text-center text-slate-300"
      role="status"
      aria-live="polite"
    >
      <span className="text-sm">I'm here. Taking a moment to reflect on what you shared.</span>
      <span className="text-xs text-slate-500">You're not alone.</span>
    </div>
  )
}
