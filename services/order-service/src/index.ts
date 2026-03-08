import { Elysia, t } from 'elysia';
import { cors } from '@elysiajs/cors';
import { db } from './db';
import { orders } from './db/schema';
import { eq } from 'drizzle-orm';
import { publishEvent } from './events';
import { randomUUID } from 'crypto';

const CATALOG_SERVICE_URL =
  process.env.CATALOG_SERVICE_URL || 'http://localhost:3001';

const INVENTORY_SERVICE_URL =
  process.env.INVENTORY_SERVICE_URL || 'http://localhost:3004';

async function reserveStock(
  lensId: string,
  branchCode: string,
  quantity: number
) {
  const response = await fetch(
    `${INVENTORY_SERVICE_URL}/api/inventory/reserve`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        lensId,
        branchCode,
        quantity,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(error?.message || 'Insufficient stock in selected branch');
  }
}

interface CatalogLens {
  id: string;
  modelName: string;
  manufacturerName: string;
  dayPrice: string;
}

const app = new Elysia()
  .use(cors())
  .post(
    '/api/orders',
    async ({ body }) => {
      // 1️⃣ Ambil data lens dari Catalog
      const lensResponse = await fetch(
        `${CATALOG_SERVICE_URL}/api/lenses/${body.lensId}`
      );

      if (!lensResponse.ok) {
        return new Response(
          JSON.stringify({ error: 'Lens not found' }),
          { status: 404 }
        );
      }

      const lens = (await lensResponse.json()) as CatalogLens;

      // 2️⃣ Validasi tanggal
      const start = new Date(body.startDate);
      const end = new Date(body.endDate);

      const days = Math.ceil(
        (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (days <= 0) {
        return new Response(
          JSON.stringify({ error: 'End date must be after start date' }),
          { status: 400 }
        );
      }

      const totalPrice = (days * parseFloat(lens.dayPrice)).toFixed(2);

      // 3️⃣ Reserve stock dulu (quantity = 1)
      try {
        await reserveStock(body.lensId, body.branchCode, 1);
      } catch (err: any) {
        return new Response(
          JSON.stringify({ error: err.message }),
          { status: 400 }
        );
      }

      // 4️⃣ Insert order kalau reserve sukses
      const [order] = await db
        .insert(orders)
        .values({
          customerName: body.customerName,
          customerEmail: body.customerEmail,
          lensId: body.lensId,
          branchCode: body.branchCode, // 🔥 WAJIB
          lensSnapshot: {
            modelName: lens.modelName,
            manufacturerName: lens.manufacturerName,
            dayPrice: lens.dayPrice,
          },
          startDate: start,
          endDate: end,
          totalPrice,
          status: 'confirmed',
        })
        .returning();

      if (!order) {
        return new Response(
          JSON.stringify({ error: 'Failed to create order' }),
          { status: 500 }
        );
      }

      // 5️⃣ Publish event
      await publishEvent('order.placed', {
        orderId: order.id,
        branchCode: body.branchCode,
        customerName: body.customerName,
        customerEmail: body.customerEmail,
        lensName: lens.modelName,
      });

      return new Response(JSON.stringify(order), { status: 201 });
    },
    {
      body: t.Object({
        customerName: t.String(),
        customerEmail: t.String({ format: 'email' }),
        lensId: t.String({ format: 'uuid' }),
        branchCode: t.String(), // 🔥 TAMBAH
        startDate: t.String(),
        endDate: t.String(),
      }),
    }
  )
  .get('/api/orders', async () => db.select().from(orders))
  .get('/api/orders/:id', async ({ params }) => {
    const results = await db
      .select()
      .from(orders)
      .where(eq(orders.id, params.id));

    if (!results[0]) {
      return new Response(
        JSON.stringify({ error: 'Order not found' }),
        { status: 404 }
      );
    }

    return results[0];
  })
  .get('/health', () => ({ status: 'ok', service: 'order-service' }))
  .patch('/api/orders/:id/cancel', async ({ params }) => {
    // 1️⃣ Cari order dulu
    const results = await db
      .select()
      .from(orders)
      .where(eq(orders.id, params.id));

    const order = results[0];

    if (!order) {
      return new Response(
        JSON.stringify({ error: 'Order not found' }),
        { status: 404 }
      );
    }

    // 2️⃣ Kalau sudah cancelled → jangan proses lagi
    if (order.status === 'cancelled') {
      return new Response(
        JSON.stringify({ message: 'Order already cancelled' }),
        { status: 200 }
      );
    }

    // 3️⃣ Update status jadi cancelled
    const [updated] = await db
      .update(orders)
      .set({ status: 'cancelled' })
      .where(eq(orders.id, params.id))
      .returning();

    // 4️⃣ Publish compensating event
    const eventId = randomUUID();

    await publishEvent('order.cancelled', {
      eventId,
      orderId: order.id,
      lensId: order.lensId,
      branchCode: order.branchCode,
      quantity: 1
    });

    return new Response(JSON.stringify(updated), { status: 200 });
  })

  .listen(3002);

console.log(`Order Service running on port ${app.server?.port}`);