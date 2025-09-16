// src/server.ts
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import todosRouter from './routes/todo'
import { sql, db } from './db'
import { migrate } from 'drizzle-orm/postgres-js/migrator'

const app = express()

app.use(cors())
app.use(express.json())

// Health for Docker healthcheck
app.get('/health', (_req, res) => res.json({ ok: true }))

// To-Do routes
app.use('/api/todos', todosRouter)

async function bootstrap() {
  // Ensure DB is reachable (Compose also waits on Postgres health)
  await sql`SELECT 1`

  // Run pending migrations automatically on startup
  // Note: 'drizzle' folder is copied into the container image at /app/drizzle
  await migrate(db, { migrationsFolder: 'drizzle' })

  const port = Number(process.env.PORT || 3000)
  app.listen(port, () => {
    console.log(`API listening on http://0.0.0.0:${port}`)
  })
}

bootstrap().catch(err => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
