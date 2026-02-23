import express from 'express'
import cors from 'cors'
import { sessionRouter } from './routes/session.js'
import { queueRouter } from './routes/queue.js'
import { transcriptRouter } from './routes/transcript.js'

const app = express()
app.use(cors({ origin: true }))
app.use(express.json())

app.get('/api/health', (_req, res) => res.json({ ok: true }))
app.use('/api/sessions', sessionRouter)
app.use('/api/queue', queueRouter)
app.use('/api/transcript', transcriptRouter)

const PORT = process.env.PORT ?? 5000
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`)
})
