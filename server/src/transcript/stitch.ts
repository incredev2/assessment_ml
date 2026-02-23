import type { TranscriptSegment, Utterance, StitchedTranscript } from '../types.js'

const GAP_MESSAGE_PREFIX = '--- Session interrupted:'
const GAP_MESSAGE_SUFFIX = '---'
const MIN_GAP_MS = 1000

function gapMinutes(prevEnd: string | null, nextStart: string): number {
  if (!prevEnd) return 0
  const a = new Date(prevEnd).getTime()
  const b = new Date(nextStart).getTime()
  const diffMs = b - a
  return Math.max(0, Math.round(diffMs / 60000))
}

function contentHash(u: Utterance): string {
  return `${u.timestamp}-${u.speaker}-${u.text.slice(0, 100)}`
}

function utteranceKey(u: Utterance): string {
  if (u.id) return u.id
  return contentHash(u)
}

export function stitchTranscript(sessionId: string, segments: TranscriptSegment[]): StitchedTranscript {
  const ordered = [...segments].sort(
    (a, b) => new Date(a.startedAt).getTime() - new Date(b.startedAt).getTime()
  )
  const gaps: StitchedTranscript['gaps'] = []
  const fullUtterances: StitchedTranscript['fullUtterances'] = []
  const seenKeys = new Set<string>()

  for (let i = 0; i < ordered.length; i++) {
    const seg = ordered[i]
    const prevSeg = i > 0 ? ordered[i - 1] : null
    const prevEnd = prevSeg?.endedAt ?? prevSeg?.startedAt ?? null
    const gapMs = prevEnd && seg.startedAt ? new Date(seg.startedAt).getTime() - new Date(prevEnd).getTime() : 0
    if (i > 0 && gapMs >= MIN_GAP_MS) {
      const minutes = gapMinutes(prevEnd, seg.startedAt)
      const gapMessage = minutes > 0
        ? `${GAP_MESSAGE_PREFIX} ${minutes} minute${minutes !== 1 ? 's' : ''} ${GAP_MESSAGE_SUFFIX}`
        : `${GAP_MESSAGE_PREFIX} brief reconnection ${GAP_MESSAGE_SUFFIX}`
      gaps.push({ afterSegmentId: ordered[i - 1].segmentId, message: gapMessage })
      fullUtterances.push({
        id: `gap-${seg.segmentId}`,
        speaker: 'agent',
        text: gapMessage,
        timestamp: seg.startedAt,
        segmentId: seg.segmentId,
        gapBefore: true,
      })
    }
    const segmentUtterances = [...seg.utterances].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    )
    for (const u of segmentUtterances) {
      const key = utteranceKey(u)
      if (seenKeys.has(key)) continue
      seenKeys.add(key)
      fullUtterances.push({
        ...u,
        segmentId: seg.segmentId,
      })
    }
  }

  return {
    sessionId,
    orderedSegments: ordered,
    gaps,
    fullUtterances,
  }
}
