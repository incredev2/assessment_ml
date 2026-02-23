import { Router } from 'express'
import { getCapacity, getQueuePosition, getEstimatedWaitMinutes, cleanupStale } from '../queue/rateLimit.js'
import { getSession } from '../store/sessionStore.js'

export const queueRouter = Router()

queueRouter.get('/capacity', (req, res) => {
  cleanupStale((id) => getSession(id)?.lastActivityAt)
  res.json(getCapacity())
})

queueRouter.get('/position/:sessionId', (req, res) => {
  const session = getSession(req.params.sessionId)
  if (!session) {
    res.status(404).json({ error: 'Session not found' })
    return
  }
  const position = getQueuePosition(req.params.sessionId)
  const estimatedWaitMinutes = getEstimatedWaitMinutes(position)
  const capacity = getCapacity()
  const message =
    position === 0
      ? 'You are not in the wait queue.'
      : `You're #${position} in line. Estimated wait: ~${estimatedWaitMinutes} minute${estimatedWaitMinutes !== 1 ? 's' : ''}.`
  res.json({
    position,
    estimatedWaitMinutes,
    ...capacity,
    message,
  })
})
