import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { secureHeaders } from 'hono/secure-headers'
import uploadRouter from './routes/upload'
import fileRouter from './routes/file'
import { ensureUploadDir, cleanupOrphansOnStart } from './services/fileService'
import { startCleanupJob } from './jobs/cleanup'

const app = new Hono()

const PORT = Number(process.env.PORT) || 3001
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'

app.use('*', logger())
app.use('*', secureHeaders())
app.use('*', cors({
  origin: [FRONTEND_URL, 'http://localhost:5173', 'http://localhost:4173'],
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  allowHeaders: ['Content-Type'],
  exposeHeaders: ['Content-Disposition', 'Content-Length'],
}))

app.route('/api/upload', uploadRouter)
app.route('/api/file', fileRouter)

app.get('/api/health', (c) => c.json({ ok: true, time: new Date().toISOString() }))

app.notFound((c) => c.json({ error: 'NOT_FOUND' }, 404))

async function start() {
  await ensureUploadDir()
  await cleanupOrphansOnStart()
  startCleanupJob()

  console.log(`\n🔥 DropOnce backend запущен на http://localhost:${PORT}`)
  console.log(`   Режим: ${process.env.NODE_ENV || 'development'}`)
  console.log(`   CORS: ${FRONTEND_URL}\n`)
}

start().catch(console.error)

export default {
  port: PORT,
  fetch: app.fetch,
}