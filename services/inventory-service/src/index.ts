// src/index.ts

import { Elysia } from 'elysia'
import { cors } from '@elysiajs/cors'
import { inventoryRoutes } from './routes/inventory.routes'
import { startConsumer } from './events/consumer'

const app = new Elysia()
  .use(cors())
  .use(inventoryRoutes)
  .get('/health', () => ({
    status: 'ok',
    service: 'inventory-service',
  }))
  .listen(3004)

console.log(
  `Inventory Service running at http://localhost:${app.server?.port}`
)

// start RabbitMQ consumer (untuk R3 nanti)
startConsumer().catch(console.error)