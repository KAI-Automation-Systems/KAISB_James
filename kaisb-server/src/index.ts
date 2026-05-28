import cors from 'cors'
import express from 'express'
import http from 'http'
import { Server } from 'socket.io'
import { config } from './config'
import { initDb } from './db/database'
import { sessionsRouter } from './routes/sessions'
import { registerSessionSocket } from './socket/session.socket'

const app = express()

app.use(
  cors({
    origin: config.CORS_ORIGIN,
  }),
)
app.use(express.json())

app.use('/api/sessions', sessionsRouter)

const httpServer = http.createServer(app)

const io = new Server(httpServer, {
  cors: {
    origin: config.CORS_ORIGIN,
  },
})

registerSessionSocket(io)

async function main(): Promise<void> {
  await initDb()
  httpServer.listen(config.PORT, () => {
    console.log(`KAISB server running on port ${config.PORT}`)
  })
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err)
  console.error(message)
  process.exit(1)
})

export { app, io }
