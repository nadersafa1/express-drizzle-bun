// src/db/schema/todo.ts
import { boolean, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const todo = pgTable('todos', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  completed: boolean('completed').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow()
})
