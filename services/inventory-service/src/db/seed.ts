import { db } from './index';
import { branches, inventory } from './schema';

const seedBranches = [
  {
    code: 'KB-JKT-S',
    name: 'Kebayoran Baru',
    address: 'Jakarta Selatan',
  },
  {
    code: 'KB-JKT-E',
    name: 'Jatinegara',
    address: 'Jakarta Timur',
  },
  {
    code: 'KB-JKT-N',
    name: 'Kelapa Gading',
    address: 'Jakarta Utara',
  },
];

const LENS_LEICA    = '3dde4682-f698-4f51-88a7-3fbd0eca7af6';
const LENS_SIGMA    = '698438dd-f596-419f-9164-28df0cd78425';
const LENS_NIKON    = '1fb342dc-f54d-4ebb-80f4-b8b2e485e46a';
const LENS_CANON    = 'faa76505-1e6e-4675-aa04-5556d46ed3dd';
const LENS_SONY     = '0605873b-ea58-4ff8-a675-86d766bfe19b';
const LENS_FUJIFILM = '017c6f8c-dec2-4278-a362-6dffffd5d881';

const seedInventory = [
  // 1. Leica Summilux-M 35mm
  { lensId: LENS_LEICA, branchCode: 'KB-JKT-S', totalQuantity: 4, availableQuantity: 4 },
  { lensId: LENS_LEICA, branchCode: 'KB-JKT-E', totalQuantity: 2, availableQuantity: 2 },
  { lensId: LENS_LEICA, branchCode: 'KB-JKT-N', totalQuantity: 0, availableQuantity: 0 },

  // 2. Sigma Art 24-70mm
  { lensId: LENS_SIGMA, branchCode: 'KB-JKT-S', totalQuantity: 5, availableQuantity: 5 },
  { lensId: LENS_SIGMA, branchCode: 'KB-JKT-E', totalQuantity: 3, availableQuantity: 3 },
  { lensId: LENS_SIGMA, branchCode: 'KB-JKT-N', totalQuantity: 1, availableQuantity: 1 },

  // 3. NIKKOR Z 70-200mm
  { lensId: LENS_NIKON, branchCode: 'KB-JKT-S', totalQuantity: 3, availableQuantity: 3 },
  { lensId: LENS_NIKON, branchCode: 'KB-JKT-E', totalQuantity: 1, availableQuantity: 1 },
  { lensId: LENS_NIKON, branchCode: 'KB-JKT-N', totalQuantity: 1, availableQuantity: 1 },

  // 4. Canon RF 85mm
  { lensId: LENS_CANON, branchCode: 'KB-JKT-S', totalQuantity: 3, availableQuantity: 3 },
  { lensId: LENS_CANON, branchCode: 'KB-JKT-E', totalQuantity: 0, availableQuantity: 0 },
  { lensId: LENS_CANON, branchCode: 'KB-JKT-N', totalQuantity: 0, availableQuantity: 0 },

  // 5. Sony FE 24mm
  { lensId: LENS_SONY, branchCode: 'KB-JKT-S', totalQuantity: 2, availableQuantity: 2 },
  { lensId: LENS_SONY, branchCode: 'KB-JKT-E', totalQuantity: 2, availableQuantity: 2 },
  { lensId: LENS_SONY, branchCode: 'KB-JKT-N', totalQuantity: 2, availableQuantity: 2 },

  // 6. Fujifilm XF 56mm
  { lensId: LENS_FUJIFILM, branchCode: 'KB-JKT-S', totalQuantity: 2, availableQuantity: 2 },
  { lensId: LENS_FUJIFILM, branchCode: 'KB-JKT-E', totalQuantity: 1, availableQuantity: 1 },
  { lensId: LENS_FUJIFILM, branchCode: 'KB-JKT-N', totalQuantity: 0, availableQuantity: 0 },
];

async function seed() {
  console.log('🌱 Seeding inventory database...');

  try {
    await db.insert(branches).values(seedBranches).onConflictDoNothing();
    console.log(`✔ Seeded ${seedBranches.length} branches`);

    await db.insert(inventory).values(seedInventory).onConflictDoNothing();
    console.log(`✔ Seeded ${seedInventory.length} inventory records`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();