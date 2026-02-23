interface LogoProps {
  variant?: 'inline' | 'stacked'
  className?: string
}

export function Logo({ variant = 'inline', className = '' }: LogoProps) {
  const icon = (
    <span className="flex shrink-0 items-center justify-center rounded-lg bg-slate-800 p-1.5 ring-1 ring-slate-600">
      <svg
        viewBox="0 0 32 32"
        className="h-5 w-5 md:h-6 md:w-6 text-emerald-400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M8 16h3l2-4 2 8 2-6 2 2h3"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="16" r="10" stroke="currentColor" strokeWidth="1.2" className="text-slate-500" />
      </svg>
    </span>
  )

  if (variant === 'stacked') {
    return (
      <div className={`flex flex-col items-center gap-3 ${className}`} aria-label="Voice AI Doctor">
        <span className="flex shrink-0 items-center justify-center rounded-xl bg-slate-800 p-3 ring-1 ring-slate-600">
          <svg
            viewBox="0 0 32 32"
            className="h-10 w-10 text-emerald-400"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M8 16h3l2-4 2 8 2-6 2 2h3"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="16" cy="16" r="10" stroke="currentColor" strokeWidth="1.2" className="text-slate-500" />
          </svg>
        </span>
        <span className="text-center">
          <span className="block font-semibold text-slate-100 tracking-tight text-xl md:text-2xl">Voice AI</span>
          <span className="block text-sm font-medium text-slate-500 tracking-widest uppercase mt-0.5">Doctor</span>
        </span>
      </div>
    )
  }

  return (
    <div className={`flex items-center gap-2.5 ${className}`} aria-label="Voice AI Doctor">
      {icon}
      <span className="font-semibold text-slate-100 tracking-tight text-sm md:text-base whitespace-nowrap">
        Voice AI Doctor
      </span>
    </div>
  )
}
