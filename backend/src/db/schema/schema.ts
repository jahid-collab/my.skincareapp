import { pgTable, text, timestamp, integer, boolean } from 'drizzle-orm/pg-core';
import { user } from './auth-schema.js';

export const products = pgTable('products', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  brand: text('brand').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(), // cleanser, toner, serum, moisturizer, sunscreen, eye_cream, mask, exfoliator, oil, mist
  skin_type: text('skin_type').notNull(), // all, oily, dry, combination, sensitive, normal
  image_url: text('image_url').notNull(),
  step_order: integer('step_order'),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const routines = pgTable('routines', {
  id: text('id').primaryKey(),
  user_id: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  time_of_day: text('time_of_day').notNull(), // morning, evening, both
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const routine_steps = pgTable('routine_steps', {
  id: text('id').primaryKey(),
  routine_id: text('routine_id').notNull().references(() => routines.id, { onDelete: 'cascade' }),
  product_id: text('product_id').notNull().references(() => products.id),
  step_number: integer('step_number').notNull(),
  notes: text('notes'),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const skin_logs = pgTable('skin_logs', {
  id: text('id').primaryKey(),
  user_id: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  date: text('date').notNull(),
  skin_condition: text('skin_condition').notNull(), // great, good, okay, bad, terrible
  notes: text('notes'),
  completed_morning: boolean('completed_morning').notNull().default(false),
  completed_evening: boolean('completed_evening').notNull().default(false),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});
