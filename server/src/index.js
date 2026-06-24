import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { apiRouter } from './routes/api.js'

const app = express()
const PORT = Number(process.env.PORT) || 3001

app.use(
  cors({
    origin: true,
    credentials: true,
  }),
)
app.use(express.json({ limit: '12mb' }))

app.use('/api', apiRouter)

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`SafeCircle API listening on http://localhost:${PORT}`)
})
