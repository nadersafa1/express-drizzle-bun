import { Router } from 'express'
import { db } from '../db'
import { todo } from '../db/schema'
import { eq } from 'drizzle-orm'

const router = Router()

// Create
router.post('/', async (req, res) => {
  const { title } = req.body as { title?: string }
  if (!title) return res.status(400).json({ error: 'title is required' })

  const [created] = await db.insert(todo).values({ title }).returning()
  res.status(201).json(created)
})

// Read
router.get('/', async (_req, res) => {
  const rows = await db.select().from(todo)
  res.json(rows)
})

// Update
router.put('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { title, completed } = req.body as {
    title?: string
    completed?: boolean
  }

  const [updated] = await db
    .update(todo)
    .set({
      ...(title !== undefined ? { title } : {}),
      ...(completed !== undefined ? { completed } : {}),
      updatedAt: new Date()
    })
    .where(eq(todo.id, id))
    .returning()

  if (!updated) return res.status(404).json({ error: 'Not found' })
  res.json(updated)
})

// Delete
router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const [deleted] = await db.delete(todo).where(eq(todo.id, id)).returning()
  if (!deleted) return res.status(404).json({ error: 'Not found' })
  res.status(204).send()
})

export default router
