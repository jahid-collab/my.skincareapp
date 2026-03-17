import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema/schema.js';
import * as authSchema from './schema/auth-schema.js';
import { eq } from 'drizzle-orm';

const fullSchema = { ...schema, ...authSchema };

async function seed() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    console.log('Skipping seed: DATABASE_URL not set (development environment)');
    return;
  }

  const sql = neon(databaseUrl);
  const db = drizzle(sql, { schema: fullSchema });

  console.log('Starting seed...');

  try {
    // Check if products already exist
    const existingProducts = await db.select().from(schema.products).limit(1);
    if (existingProducts.length > 0) {
      console.log('Products already seeded, skipping...');
      return;
    }

    // Insert products
    const productsData = [
      {
        id: 'prod_01',
        name: 'Hydrating Facial Cleanser',
        brand: 'CeraVe',
        description: 'Gentle, non-foaming cleanser that hydrates while cleansing. Contains ceramides and hyaluronic acid.',
        category: 'cleanser',
        skin_type: 'dry',
        image_url: 'https://picsum.photos/seed/skincare1/400/400',
        step_order: 1,
      },
      {
        id: 'prod_02',
        name: 'Foaming Facial Cleanser',
        brand: 'CeraVe',
        description: 'Foaming cleanser that removes excess oil without disrupting the skin\'s natural barrier.',
        category: 'cleanser',
        skin_type: 'oily',
        image_url: 'https://picsum.photos/seed/skincare2/400/400',
        step_order: 1,
      },
      {
        id: 'prod_03',
        name: 'Effaclar Micellar Water',
        brand: 'La Roche-Posay',
        description: 'Ultra-gentle micellar water that removes makeup and impurities without rinsing.',
        category: 'cleanser',
        skin_type: 'sensitive',
        image_url: 'https://picsum.photos/seed/skincare3/400/400',
        step_order: 1,
      },
      {
        id: 'prod_04',
        name: 'Witch Hazel Toner',
        brand: 'Thayers',
        description: 'Alcohol-free witch hazel toner with aloe vera. Balances skin and minimizes pores.',
        category: 'toner',
        skin_type: 'oily',
        image_url: 'https://picsum.photos/seed/skincare4/400/400',
        step_order: 2,
      },
      {
        id: 'prod_05',
        name: 'Kombucha + 11% AHA Exfoliation Power Toner',
        brand: 'Glow Recipe',
        description: 'Exfoliating toner with AHA and kombucha to brighten and smooth skin texture.',
        category: 'toner',
        skin_type: 'combination',
        image_url: 'https://picsum.photos/seed/skincare5/400/400',
        step_order: 2,
      },
      {
        id: 'prod_06',
        name: 'Niacinamide 10% + Zinc 1%',
        brand: 'The Ordinary',
        description: 'High-strength vitamin and mineral blemish formula. Reduces appearance of blemishes and congestion.',
        category: 'serum',
        skin_type: 'oily',
        image_url: 'https://picsum.photos/seed/skincare6/400/400',
        step_order: 3,
      },
      {
        id: 'prod_07',
        name: 'Hyaluronic Acid 2% + B5',
        brand: 'The Ordinary',
        description: 'Multi-depth hydration serum with hyaluronic acid and vitamin B5 for plump, dewy skin.',
        category: 'serum',
        skin_type: 'all',
        image_url: 'https://picsum.photos/seed/skincare7/400/400',
        step_order: 3,
      },
      {
        id: 'prod_08',
        name: 'C-Firma Fresh Vitamin C Serum',
        brand: 'Drunk Elephant',
        description: 'Potent vitamin C serum with 15% L-ascorbic acid to brighten and firm skin.',
        category: 'serum',
        skin_type: 'normal',
        image_url: 'https://picsum.photos/seed/skincare8/400/400',
        step_order: 3,
      },
      {
        id: 'prod_09',
        name: 'Watermelon Glow Niacinamide Dew Drops',
        brand: 'Glow Recipe',
        description: 'Lightweight serum with niacinamide and watermelon extract for a glassy, dewy finish.',
        category: 'serum',
        skin_type: 'combination',
        image_url: 'https://picsum.photos/seed/skincare9/400/400',
        step_order: 3,
      },
      {
        id: 'prod_10',
        name: 'Moisturizing Cream',
        brand: 'CeraVe',
        description: 'Rich, non-greasy moisturizer with ceramides and hyaluronic acid for 24-hour hydration.',
        category: 'moisturizer',
        skin_type: 'dry',
        image_url: 'https://picsum.photos/seed/skincare10/400/400',
        step_order: 4,
      },
      {
        id: 'prod_11',
        name: 'Tatcha The Water Cream',
        brand: 'Tatcha',
        description: 'Oil-free, anti-aging water cream that releases a burst of skin-improving Japanese nutrients.',
        category: 'moisturizer',
        skin_type: 'oily',
        image_url: 'https://picsum.photos/seed/skincare11/400/400',
        step_order: 4,
      },
      {
        id: 'prod_12',
        name: 'Lala Retro Whipped Cream',
        brand: 'Drunk Elephant',
        description: 'Moisturizer with a blend of six African oils and ceramides for deep nourishment.',
        category: 'moisturizer',
        skin_type: 'dry',
        image_url: 'https://picsum.photos/seed/skincare12/400/400',
        step_order: 4,
      },
      {
        id: 'prod_13',
        name: 'Mineral UV Filters SPF 50 with Antioxidants',
        brand: 'Paula\'s Choice',
        description: 'Lightweight mineral sunscreen with SPF 50 and antioxidants for daily protection.',
        category: 'sunscreen',
        skin_type: 'sensitive',
        image_url: 'https://picsum.photos/seed/skincare13/400/400',
        step_order: 5,
      },
      {
        id: 'prod_14',
        name: 'Anthelios Melt-In Sunscreen Milk SPF 60',
        brand: 'La Roche-Posay',
        description: 'Fast-absorbing sunscreen with SPF 60 for face and body. Water-resistant formula.',
        category: 'sunscreen',
        skin_type: 'all',
        image_url: 'https://picsum.photos/seed/skincare14/400/400',
        step_order: 5,
      },
      {
        id: 'prod_15',
        name: 'Ceramidin Eye Cream',
        brand: 'Dr. Jart+',
        description: 'Nourishing eye cream with ceramides to hydrate and strengthen the delicate eye area.',
        category: 'eye_cream',
        skin_type: 'all',
        image_url: 'https://picsum.photos/seed/skincare15/400/400',
        step_order: 4,
      },
      {
        id: 'prod_16',
        name: 'Avocado Melt Retinol Eye Sleeping Mask',
        brand: 'Glow Recipe',
        description: 'Overnight eye mask with retinol and avocado to reduce fine lines and dark circles.',
        category: 'eye_cream',
        skin_type: 'normal',
        image_url: 'https://picsum.photos/seed/skincare16/400/400',
        step_order: 4,
      },
      {
        id: 'prod_17',
        name: 'Watermelon Glow Sleeping Mask',
        brand: 'Glow Recipe',
        description: 'Overnight sleeping mask with watermelon extract and AHA to wake up with glowing skin.',
        category: 'mask',
        skin_type: 'combination',
        image_url: 'https://picsum.photos/seed/skincare17/400/400',
        step_order: 6,
      },
      {
        id: 'prod_18',
        name: 'BHA Blackhead Power Liquid',
        brand: 'COSRX',
        description: 'Exfoliating liquid with 4% betaine salicylate to unclog pores and smooth skin texture.',
        category: 'exfoliator',
        skin_type: 'oily',
        image_url: 'https://picsum.photos/seed/skincare18/400/400',
        step_order: 2,
      },
      {
        id: 'prod_19',
        name: 'Rosehip Seed Oil',
        brand: 'The Ordinary',
        description: '100% pure cold-pressed rosehip seed oil rich in omega fatty acids and vitamin A.',
        category: 'oil',
        skin_type: 'dry',
        image_url: 'https://picsum.photos/seed/skincare19/400/400',
        step_order: 5,
      },
      {
        id: 'prod_20',
        name: 'Facial Mist with Rose Water',
        brand: 'Mario Badescu',
        description: 'Refreshing facial mist with rose water, aloe vera, and herbs to hydrate and soothe.',
        category: 'mist',
        skin_type: 'all',
        image_url: 'https://picsum.photos/seed/skincare20/400/400',
        step_order: 2,
      },
    ];

    await db.insert(schema.products).values(productsData);
    console.log('✓ Inserted 20 products');

    // Check if demo user exists
    const demoUser = await db
      .select()
      .from(authSchema.user)
      .where(eq(authSchema.user.id, 'user_demo_01'));

    if (demoUser.length === 0) {
      // Insert demo user
      await db.insert(authSchema.user).values({
        id: 'user_demo_01',
        name: 'Demo User',
        email: 'demo@skincareapp.com',
        emailVerified: true,
        image: null,
        createdAt: new Date(),
      });
      console.log('✓ Inserted demo user');

      // Insert morning routine
      await db.insert(schema.routines).values({
        id: 'routine_morning_01',
        user_id: 'user_demo_01',
        name: 'Morning Glow Routine',
        time_of_day: 'morning',
      });

      // Insert morning routine steps
      await db.insert(schema.routine_steps).values([
        {
          id: 'step_morning_01',
          routine_id: 'routine_morning_01',
          product_id: 'prod_02',
          step_number: 1,
          notes: 'Massage gently for 60 seconds',
        },
        {
          id: 'step_morning_02',
          routine_id: 'routine_morning_01',
          product_id: 'prod_04',
          step_number: 2,
          notes: 'Apply with cotton pad',
        },
        {
          id: 'step_morning_03',
          routine_id: 'routine_morning_01',
          product_id: 'prod_07',
          step_number: 3,
          notes: 'Apply to damp skin',
        },
        {
          id: 'step_morning_04',
          routine_id: 'routine_morning_01',
          product_id: 'prod_10',
          step_number: 4,
          notes: 'Wait 1 minute after serum',
        },
        {
          id: 'step_morning_05',
          routine_id: 'routine_morning_01',
          product_id: 'prod_14',
          step_number: 5,
          notes: 'Last step, apply generously',
        },
      ]);
      console.log('✓ Inserted morning routine with 5 steps');

      // Insert evening routine
      await db.insert(schema.routines).values({
        id: 'routine_evening_01',
        user_id: 'user_demo_01',
        name: 'Evening Repair Routine',
        time_of_day: 'evening',
      });

      // Insert evening routine steps
      await db.insert(schema.routine_steps).values([
        {
          id: 'step_evening_01',
          routine_id: 'routine_evening_01',
          product_id: 'prod_01',
          step_number: 1,
          notes: 'Double cleanse if wearing SPF',
        },
        {
          id: 'step_evening_02',
          routine_id: 'routine_evening_01',
          product_id: 'prod_05',
          step_number: 2,
          notes: 'Use only 3x per week',
        },
        {
          id: 'step_evening_03',
          routine_id: 'routine_evening_01',
          product_id: 'prod_06',
          step_number: 3,
          notes: 'Focus on oily zones',
        },
        {
          id: 'step_evening_04',
          routine_id: 'routine_evening_01',
          product_id: 'prod_15',
          step_number: 4,
          notes: 'Tap gently around eye area',
        },
        {
          id: 'step_evening_05',
          routine_id: 'routine_evening_01',
          product_id: 'prod_12',
          step_number: 5,
          notes: 'Seal everything in',
        },
      ]);
      console.log('✓ Inserted evening routine with 5 steps');
    } else {
      console.log('Demo user already exists, skipping routine creation...');
    }

    console.log('✓ Seed completed successfully');
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed().catch(console.error);
