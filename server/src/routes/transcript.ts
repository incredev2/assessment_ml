import { Router } from 'express'
import { getSession } from '../store/sessionStore.js'
import { stitchTranscript } from '../transcript/stitch.js'

export const transcriptRouter = Router()

transcriptRouter.get('/stitched/:sessionId', (req, res) => {
  const session = getSession(req.params.sessionId)
  if (!session) {
    res.status(404).json({ error: 'Session not found' })
    return
  }
  const stitched = stitchTranscript(session.sessionId, session.segments)
  res.json(stitched)
})
