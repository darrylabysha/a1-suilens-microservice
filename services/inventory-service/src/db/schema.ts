import {
  pgTable,
  uuid,
  varchar,
  integer,
  timestamp,
  primaryKey
} from 'drizzle-orm/pg-core';

export const branches = pgTable('branches', {
  code: varchar('code', { length: 20 }).primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  address: varchar('address', { length: 255 }).notNull(),
});

export const inventory = pgTable('inventory', {
  id: uuid('id').primaryKey().defaultRandom(),
  lensId: uuid('lens_id').notNull(),
  branchCode: varchar('branch_code', { length: 20 })
    .references(() => branches.code)
    .notNull(),
  totalQuantity: integer('total_quantity').notNull(),
  availableQuantity: integer('available_quantity').notNull(),
});


// Untuk idempotency
export const processedEvents = pgTable('processed_events', {
  eventId: varchar('event_id', { length: 255 }).primaryKey(),
  processedAt: timestamp('processed_at').defaultNow().notNull(),
});