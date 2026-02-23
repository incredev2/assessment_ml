const MAX_CONCURRENT = 50
const STALE_SESSION_MINUTES = 30
const STALE_MS = STALE_SESSION_MINUTES * 60 * 1000
const activeSessionIds = new Set<string>()
const waitQueue: { sessionId: string; resolve: () => void }[] = []

export function cleanupStale(getLastActivityAt: (sessionId: string) => string | undefined): number {
  let removed = 0
  const now = Date.now()
  for (const sessionId of Array.from(activeSessionIds)) {
    const at = getLastActivityAt(sessionId)
    if (!at) continue
    if (now - new Date(at).getTime() > STALE_MS) {
      activeSessionIds.delete(sessionId)
      removed++
      if (waitQueue.length > 0 && activeSessionIds.size < MAX_CONCURRENT) {
        const next = waitQueue.shift()
        if (next) {
          activeSessionIds.add(next.sessionId)
          next.resolve()
        }
      }
    }
  }
  return removed
}

export function registerActive(sessionId: string): boolean {
  if (activeSessionIds.size >= MAX_CONCURRENT) return false
  activeSessionIds.add(sessionId)
  return true
}

export function unregisterActive(sessionId: string): void {
  activeSessionIds.delete(sessionId)
  if (waitQueue.length > 0 && activeSessionIds.size < MAX_CONCURRENT) {
    const next = waitQueue.shift()
    if (next) {
      activeSessionIds.add(next.sessionId)
      next.resolve()
    }
  }
}

export function getActiveCount(): number {
  return activeSessionIds.size
}

export function getQueuePosition(sessionId: string): number {
  const idx = waitQueue.findIndex((e) => e.sessionId === sessionId)
  return idx === -1 ? 0 : idx + 1
}

export function getEstimatedWaitMinutes(position: number): number {
  return Math.max(0, position * 2)
}

export function enqueue(sessionId: string): Promise<void> {
  return new Promise((resolve) => {
    waitQueue.push({ sessionId, resolve })
  })
}

export function getQueueLength(): number {
  return waitQueue.length
}

export function getCapacity(): { active: number; max: number; queued: number } {
  return {
    active: activeSessionIds.size,
    max: MAX_CONCURRENT,
    queued: waitQueue.length,
  }
}
