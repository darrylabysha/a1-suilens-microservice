import { db } from './index';
import { lenses } from './schema';

const seedLenses = [
  {
    modelName: 'Summilux-M 35mm f/1.4 ASPH.',
    manufacturerName: 'Leica',
    minFocalLength: 35,
    maxFocalLength: 35,
    maxAperture: '1.4',
    mountType: 'Leica M',
    dayPrice: '450000.00',
    weekendPrice: '750000.00',
    description: 'A legendary 35mm lens renowned for its rendering and character.',
  },
  {
    modelName: 'Art 24-70mm f/2.8 DG DN',
    manufacturerName: 'Sigma',
    minFocalLength: 24,
    maxFocalLength: 70,
    maxAperture: '2.8',
    mountType: 'Sony E',
    dayPrice: '200000.00',
    weekendPrice: '350000.00',
    description: 'Professional-grade standard zoom for mirrorless systems.',
  },
  {
    modelName: 'NIKKOR Z 70-200mm f/2.8 VR S',
    manufacturerName: 'Nikon',
    minFocalLength: 70,
    maxFocalLength: 200,
    maxAperture: '2.8',
    mountType: 'Nikon Z',
    dayPrice: '350000.00',
    weekendPrice: '600000.00',
    description: 'Nikon flagship telephoto zoom for the Z system.',
  },
  {
    modelName: 'RF 85mm f/1.2 L USM',
    manufacturerName: 'Canon',
    minFocalLength: 85,
    maxFocalLength: 85,
    maxAperture: '1.2',
    mountType: 'Canon RF',
    dayPrice: '300000.00',
    weekendPrice: '500000.00',
    description: 'Ultimate portrait lens with incredibly shallow depth of field and beautiful bokeh.',
  },
  {
    modelName: 'FE 24mm f/1.4 GM',
    manufacturerName: 'Sony',
    minFocalLength: 24,
    maxFocalLength: 24,
    maxAperture: '1.4',
    mountType: 'Sony E',
    dayPrice: '250000.00',
    weekendPrice: '400000.00',
    description: 'Compact and lightweight wide-angle prime, perfect for landscapes and astrophotography.',
  },
  {
    modelName: 'XF 56mm f/1.2 R WR',
    manufacturerName: 'Fujifilm',
    minFocalLength: 56,
    maxFocalLength: 56,
    maxAperture: '1.2',
    mountType: 'Fujifilm X',
    dayPrice: '150000.00',
    weekendPrice: '250000.00',
    description: 'Weather-resistant portrait lens for APS-C sensors with stunning subject isolation.',
  }
];

async function seed() {
  console.log('🌱 Seeding catalog lenses...');
  
  try {
    // Kita hapus data lama dulu agar tidak duplikat jika di-seed ulang (opsional, tapi disarankan jika tidak pakai ID)
    // await db.delete(lenses); 

    await db.insert(lenses).values(seedLenses).onConflictDoNothing();
    console.log(`✔ Seeded ${seedLenses.length} lenses.`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
}

seed();