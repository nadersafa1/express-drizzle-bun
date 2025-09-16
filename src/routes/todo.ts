import { Router } from 'express'
import { db } from '../db'
import { todos } from '../db/schema/todo'
import { eq } from 'drizzle-orm'

const router = Router()

// Create
router.post('/', async (req: any, res) => {
  const { title } = req.body
  const userId = req.auth?.user?.id ?? null
  if (!title) return res.status(400).json({ error: 'title is required' })

  const [created] = await db.insert(todos).values({ title, userId }).returning()
  res.status(201).json(created)
})

// Read (optionally scoped to user)
router.get('/', async (req: any, res) => {
  const userId = req.auth?.user?.id
  const rows = userId
    ? await db.select().from(todos).where(eq(todos.userId, userId))
    : await db.select().from(todos)
  res.json(rows)
})

// Update
router.put('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const { title, completed } = req.body
  const [updated] = await db
    .update(todos)
    .set({ title, completed, updatedAt: new Date() })
    .where(eq(todos.id, id))
    .returning()
  if (!updated) return res.status(404).json({ error: 'Not found' })
  res.json(updated)
})

// Delete
router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id)
  const [deleted] = await db.delete(todos).where(eq(todos.id, id)).returning()
  if (!deleted) return res.status(404).json({ error: 'Not found' })
  res.status(204).send()
})

export default router
