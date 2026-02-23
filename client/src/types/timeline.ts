export type EventCategory = 'medication_psych' | 'medication_non_psych' | 'medical' | 'social'

export interface TimelineEvent {
  event_id: string
  event_category: EventCategory
  event_type: string
  description: string
  start_date: string
  end_date: string | null
  metadata?: string
}

export function parseCSV(text: string): TimelineEvent[] {
  const lines = text.trim().split(/\r?\n/)
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map((h) => h.trim())
  const idx = (key: string) => {
    const i = headers.indexOf(key)
    return i === -1 ? 0 : i
  }
  const id = idx('event_id')
  const cat = idx('event_category')
  const type = idx('event_type')
  const desc = idx('description')
  const start = idx('start_date')
  const end = idx('end_date')
  const meta = idx('metadata')
  const out: TimelineEvent[] = []
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i]
    const parts = row.split(',').map((p) => p.trim())
    const endVal = parts[end] || null
    out.push({
      event_id: parts[id] || String(i),
      event_category: (parts[cat] as EventCategory) || 'medical',
      event_type: parts[type] || '',
      description: parts[desc] || '',
      start_date: parts[start] || '',
      end_date: endVal && endVal.length > 0 ? endVal : null,
      metadata: parts[meta],
    })
  }
  return out
}

export function eventGroupLabel(cat: EventCategory): string {
  switch (cat) {
    case 'medication_psych':
      return 'Medication (Psychiatric)'
    case 'medication_non_psych':
      return 'Medication (Non-Psychiatric)'
    case 'medical':
      return 'Medical events'
    case 'social':
      return 'Social / life events'
    default:
      return cat
  }
}

export function isActive(ev: TimelineEvent, asOf: Date): boolean {
  const start = new Date(ev.start_date).getTime()
  const asOfMs = asOf.getTime()
  if (ev.end_date) {
    return asOfMs >= start && asOfMs <= new Date(ev.end_date).getTime()
  }
  return asOfMs >= start
}
