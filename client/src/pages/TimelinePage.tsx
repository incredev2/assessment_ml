import { useState, useMemo, useEffect } from 'react'
import {
  parseCSV,
  eventGroupLabel,
  isActive,
  type TimelineEvent,
  type EventCategory,
} from '../types/timeline'

const CATEGORY_COLORS: Record<EventCategory, string> = {
  medication_psych: 'bg-violet-500',
  medication_non_psych: 'bg-amber-500',
  medical: 'bg-sky-500',
  social: 'bg-emerald-500',
}

const CATEGORY_BORDER: Record<EventCategory, string> = {
  medication_psych: 'border-l-violet-500',
  medication_non_psych: 'border-l-amber-500',
  medical: 'border-l-sky-500',
  social: 'border-l-emerald-500',
}

const CATEGORIES: EventCategory[] = [
  'medication_psych',
  'medication_non_psych',
  'medical',
  'social',
]

function formatDateRange(ev: TimelineEvent): string {
  const start = ev.start_date
  if (!ev.end_date || ev.end_date === start) return `${start}`
  return `${start} – ${ev.end_date}`
}

function formatOngoing(ev: TimelineEvent): string {
  if (ev.end_date) return formatDateRange(ev)
  return `${ev.start_date} – ongoing`
}

function getMinMax(events: TimelineEvent[], asOf: Date): { min: number; max: number } {
  let min = Infinity
  let max = -Infinity
  for (const e of events) {
    const s = new Date(e.start_date).getTime()
    const eEnd = e.end_date ? new Date(e.end_date).getTime() : asOf.getTime()
    min = Math.min(min, s)
    max = Math.max(max, eEnd)
  }
  return { min: min === Infinity ? asOf.getTime() : min, max: max === -Infinity ? asOf.getTime() : max }
}

function getYears(min: number, max: number): number[] {
  const y1 = new Date(min).getFullYear()
  const y2 = new Date(max).getFullYear()
  const out: number[] = []
  for (let y = y1; y <= y2; y++) out.push(y)
  return out
}

export function TimelinePage() {
  const [raw, setRaw] = useState<string>('')
  const [filterCategory, setFilterCategory] = useState<EventCategory | 'all'>('all')
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'completed'>('all')
  const [medsToggle, setMedsToggle] = useState<'all' | 'psych' | 'non_psych'>('all')
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null)
  const [collapsedGroups, setCollapsedGroups] = useState<Set<EventCategory>>(new Set())
  const [collapsedYears, setCollapsedYears] = useState<Set<number>>(new Set())

  const asOf = useMemo(() => new Date(), [])

  useEffect(() => {
    fetch('/patient_history.csv')
      .then((r) => r.text())
      .then(setRaw)
      .catch(() => setRaw(''))
  }, [])

  const events = useMemo(() => parseCSV(raw), [raw])

  const filtered = useMemo(() => {
    return events.filter((e) => {
      if (filterCategory !== 'all' && e.event_category !== filterCategory) return false
      const active = isActive(e, asOf)
      if (filterActive === 'active' && !active) return false
      if (filterActive === 'completed' && active) return false
      if (medsToggle === 'psych' && e.event_category === 'medication_non_psych') return false
      if (medsToggle === 'non_psych' && e.event_category === 'medication_psych') return false
      return true
    })
  }, [events, filterCategory, filterActive, medsToggle, asOf])

  const groupOrder: EventCategory[] = ['medication_psych', 'medication_non_psych', 'medical', 'social']
  const grouped = useMemo(() => {
    const m = new Map<EventCategory, TimelineEvent[]>()
    for (const c of groupOrder) m.set(c, [])
    for (const e of filtered) {
      const list = m.get(e.event_category)
      if (list) list.push(e)
    }
    return groupOrder
      .map((c) => ({
        category: c,
        events: (m.get(c) || []).sort(
          (a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime()
        ),
      }))
      .filter((g) => g.events.length > 0)
  }, [filtered])

  const toggleGroup = (c: EventCategory) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(c)) next.delete(c)
      else next.add(c)
      return next
    })
  }

  const { min, max } = useMemo(() => getMinMax(filtered, asOf), [filtered, asOf])
  const years = useMemo(() => getYears(min, max), [min, max])
  const totalMs = max - min || 1

  const toggleYear = (y: number) => {
    setCollapsedYears((prev) => {
      const next = new Set(prev)
      if (next.has(y)) next.delete(y)
      else next.add(y)
      return next
    })
  }

  return (
    <div className="h-screen min-h-0 flex flex-col bg-slate-950 text-slate-100 overflow-hidden md:min-h-screen md:h-auto">
      <header className="flex items-center justify-between px-5 py-3 md:px-6 md:py-3.5 min-h-[56px] md:min-h-[60px] bg-slate-900 border-b border-slate-700 shrink-0 safe-area-top shadow-sm">
        <a href="/" className="text-slate-400 hover:text-slate-200 text-sm font-medium flex items-center gap-2 transition-colors">
          <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Interview
        </a>
        <h1 className="text-sm font-semibold text-slate-200">Patient history</h1>
        <div className="w-14 shrink-0" />
      </header>

      <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="p-5 pb-4 md:p-6 md:pb-5 shrink-0 space-y-4">
          <div className="flex flex-wrap gap-3">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as EventCategory | 'all')}
              className="rounded-lg bg-slate-800 border border-slate-600 text-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/50 flex-1 min-w-[120px]"
            >
              <option value="all">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {eventGroupLabel(c)}
                </option>
              ))}
            </select>
            <select
              value={filterActive}
              onChange={(e) => setFilterActive(e.target.value as 'all' | 'active' | 'completed')}
              className="rounded-lg bg-slate-800 border border-slate-600 text-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/50"
            >
              <option value="all">All status</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
            <select
              value={medsToggle}
              onChange={(e) => setMedsToggle(e.target.value as 'all' | 'psych' | 'non_psych')}
              className="rounded-lg bg-slate-800 border border-slate-600 text-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/50"
            >
              <option value="all">All meds</option>
              <option value="psych">Psych only</option>
              <option value="non_psych">Non-psych only</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500">
            {CATEGORIES.map((c) => (
              <span key={c} className="flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-sm shrink-0 ${CATEGORY_COLORS[c]}`} />
                {eventGroupLabel(c)}
              </span>
            ))}
          </div>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain px-5 pb-5 md:hidden">
          <div className="space-y-6 max-w-lg mx-auto pb-4">
            {grouped.map(({ category, events: groupEvents }) => {
              const collapsed = collapsedGroups.has(category)
              return (
                <section key={category}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(category)}
                    className="flex items-center gap-2 w-full text-left py-2"
                  >
                    <span className={`w-2 h-2 rounded-full shrink-0 ${CATEGORY_COLORS[category]}`} />
                    <span className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
                      {eventGroupLabel(category)}
                    </span>
                    <span className="text-slate-500 text-xs">
                      {groupEvents.length} {groupEvents.length === 1 ? 'event' : 'events'}
                    </span>
                    <span className="ml-auto text-slate-500">
                      {collapsed ? '▶' : '▼'}
                    </span>
                  </button>
                  {!collapsed && (
                    <ul className="space-y-2 pl-4 border-l-2 border-slate-700 ml-1">
                      {groupEvents.map((ev) => {
                        const active = isActive(ev, asOf)
                        const isSelected = selectedEvent?.event_id === ev.event_id
                        return (
                          <li key={ev.event_id}>
                            <button
                              type="button"
                              onClick={() => setSelectedEvent(isSelected ? null : ev)}
                              className={`w-full text-left rounded-lg p-3 transition-colors border-l-4 ${CATEGORY_BORDER[ev.event_category]} ${
                                isSelected ? 'bg-slate-800 ring-2 ring-sky-500/50' : 'bg-slate-800/60 hover:bg-slate-800 active:bg-slate-800'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                  <p className="font-medium text-slate-100 truncate">
                                    {ev.event_type || ev.description}
                                  </p>
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    {formatOngoing(ev)}
                                  </p>
                                  {isSelected && ev.description && (
                                    <p className="text-sm text-slate-400 mt-2">
                                      {ev.description}
                                    </p>
                                  )}
                                </div>
                                <span
                                  className={`shrink-0 text-xs font-medium px-2 py-0.5 rounded ${
                                    active ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-600 text-slate-400'
                                  }`}
                                >
                                  {active ? 'Active' : 'Done'}
                                </span>
                              </div>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </section>
              )
            })}
          </div>
        </div>

        <div className="hidden md:flex flex-1 min-h-0 flex-col p-5 md:p-6">
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden rounded-xl border border-slate-700 bg-slate-900/80">
            <div className="w-full min-w-0 p-5">
              <div className="flex border-b border-slate-600 pb-2 mb-3">
                <div className="w-48 shrink-0 text-slate-500 text-xs font-medium uppercase tracking-wider">
                  Event
                </div>
                <div className="flex-1 relative h-8 flex items-center">
                  {years.map((y) => (
                    <button
                      key={y}
                      type="button"
                      onClick={() => toggleYear(y)}
                      className="absolute top-0 bottom-0 flex items-center justify-center text-slate-400 text-xs font-medium hover:text-slate-200 hover:bg-slate-700/50 rounded px-1 transition-colors"
                      style={{
                        left: `${((new Date(y, 0, 1).getTime() - min) / totalMs) * 100}%`,
                        width: `${Math.min(100, (365.25 * 24 * 60 * 60 * 1000) / totalMs * 100)}%`,
                        minWidth: '2rem',
                      }}
                    >
                      {y} {collapsedYears.has(y) ? '▶' : '▼'}
                    </button>
                  ))}
                </div>
              </div>

              {grouped.map(({ category, events: groupEvents }) => (
                <div key={category} className="mb-5">
                  <div className="text-slate-300 text-xs font-semibold uppercase tracking-wider mb-2 pl-1">
                    {eventGroupLabel(category)}
                  </div>
                  <div className="space-y-2">
                    {groupEvents.map((ev) => {
                      const startMs = new Date(ev.start_date).getTime()
                      const endMs = ev.end_date ? new Date(ev.end_date).getTime() : asOf.getTime()
                      const isSingleDay =
                        ev.start_date === ev.end_date ||
                        (!ev.end_date && startMs >= asOf.getTime() - 86400000)
                      const left = ((startMs - min) / totalMs) * 100
                      const width = Math.max(
                        isSingleDay ? 2 : 0.5,
                        ((endMs - startMs) / totalMs) * 100
                      )
                      const hiddenByYear = collapsedYears.has(new Date(ev.start_date).getFullYear())
                      if (hiddenByYear) return null
                      const isSelected = selectedEvent?.event_id === ev.event_id
                      return (
                        <div key={ev.event_id} className="flex items-center h-9 md:h-10 group">
                          <div className="w-48 shrink-0 truncate text-slate-400 text-sm pr-3">
                            {ev.event_type || ev.description}
                          </div>
                          <div
                            className="flex-1 relative h-6 md:h-7 cursor-pointer"
                            onClick={() => setSelectedEvent(isSelected ? null : ev)}
                          >
                            <div
                              className={`absolute top-0 bottom-0 rounded-md ${CATEGORY_COLORS[ev.event_category]} transition-opacity ${
                                isSelected ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900' : 'hover:opacity-90'
                              }`}
                              style={{
                                left: `${left}%`,
                                width: isSingleDay ? '6px' : `${width}%`,
                                minWidth: '6px',
                              }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedEvent && (
            <div
              className="mt-5 p-5 rounded-xl bg-slate-800 border border-slate-600 shrink-0"
              role="dialog"
              aria-label="Event details"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-slate-100">{selectedEvent.event_type}</p>
                  <p className="text-sm text-slate-400 mt-0.5">{selectedEvent.description}</p>
                  <p className="text-xs text-slate-500 mt-2">
                    {selectedEvent.start_date}
                    {selectedEvent.end_date ? ` – ${selectedEvent.end_date}` : ' – ongoing'}
                  </p>
                  <span
                    className={`inline-block mt-2 text-xs font-medium px-2 py-0.5 rounded ${
                      isActive(selectedEvent, asOf) ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-600 text-slate-400'
                    }`}
                  >
                    {isActive(selectedEvent, asOf) ? 'Active' : 'Completed'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="rounded-full p-1.5 text-slate-400 hover:bg-slate-700 hover:text-slate-200"
                  aria-label="Close"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
