// src/routes/inventory.routes.ts

import { Elysia } from 'elysia'
import { db } from '../db'
import { inventory } from '../db/schema'
import { eq, and } from 'drizzle-orm'

export const inventoryRoutes = new Elysia({ prefix: '/api/inventory' })

  // 🔎 GET stock per lens (semua cabang)
  .get('/lenses/:lensId', async ({ params }) => {
    const result = await db
      .select()
      .from(inventory)
      .where(eq(inventory.lensId, params.lensId))

    return result.map((row) => ({
      branchCode: row.branchCode,
      availableQuantity: row.availableQuantity,
    }))
  })

  // 🔒 Reserve stock
  .post('/reserve', async ({ body, set }) => {
    const { lensId, branchCode, quantity } = body as any

    return db.transaction(async (tx) => {
      const item = await tx
        .select()
        .from(inventory)
        .where(
          and(
            eq(inventory.lensId, lensId),
            eq(inventory.branchCode, branchCode)
          )
        )

      if (!item[0] || item[0].availableQuantity < quantity) {
        set.status = 409
        return { error: 'Insufficient stock' }
      }

      await tx
        .update(inventory)
        .set({
          availableQuantity:
            item[0].availableQuantity - quantity,
        })
        .where(eq(inventory.id, item[0].id))

      return { success: true }
    })
  })

  // 🔓 Release stock (manual endpoint)
  .post('/release', async ({ body }) => {
    const { lensId, branchCode, quantity } = body as any

    return db.transaction(async (tx) => {
      const item = await tx
        .select()
        .from(inventory)
        .where(
          and(
            eq(inventory.lensId, lensId),
            eq(inventory.branchCode, branchCode)
          )
        )

      await tx
        .update(inventory)
        .set({
          availableQuantity:
            item[0].availableQuantity + quantity,
        })
        .where(eq(inventory.id, item[0].id))

      return { success: true }
    })
  })