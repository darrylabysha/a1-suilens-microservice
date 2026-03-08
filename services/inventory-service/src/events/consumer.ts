import amqplib from 'amqplib'
import { db } from '../db'
import { inventory, processedEvents } from '../db/schema'
import { eq, and } from 'drizzle-orm'

const RABBITMQ_URL =
  process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672'

const EXCHANGE_NAME = 'suilens.events'
const QUEUE_NAME = 'inventory-service.order-events'

export async function startConsumer() {
  const connection = await amqplib.connect(RABBITMQ_URL)
  const channel = await connection.createChannel()

  await channel.assertExchange(EXCHANGE_NAME, 'topic', {
    durable: true,
  })

  await channel.assertQueue(QUEUE_NAME, { durable: true })

  // hanya dengar event order.cancelled
  await channel.bindQueue(
    QUEUE_NAME,
    EXCHANGE_NAME,
    'order.cancelled'
  )

  console.log('📦 Inventory Service listening for order.cancelled')

  channel.consume(QUEUE_NAME, async (msg) => {
    if (!msg) return

    try {
      const event = JSON.parse(msg.content.toString())
      const { eventId, lensId, branchCode, quantity } =
        event.data

      // ✅ IDEMPOTENCY CHECK
      const existing = await db
        .select()
        .from(processedEvents)
        .where(eq(processedEvents.eventId, eventId))

      if (existing.length > 0) {
        console.log('⚠️ Event already processed')
        channel.ack(msg)
        return
      }

      await db.transaction(async (tx) => {
        const item = await tx
          .select()
          .from(inventory)
          .where(
            and(
              eq(inventory.lensId, lensId),
              eq(inventory.branchCode, branchCode)
            )
          )

        if (!item[0]) throw new Error('Inventory not found')

        await tx
          .update(inventory)
          .set({
            availableQuantity:
              item[0].availableQuantity + quantity,
          })
          .where(eq(inventory.id, item[0].id))

        await tx.insert(processedEvents).values({
          eventId,
        })
      })

      console.log('✅ Stock released for cancelled order')
      channel.ack(msg)
    } catch (error) {
      console.error('❌ Error processing event', error)
      channel.nack(msg, false, true)
    }
  })
}