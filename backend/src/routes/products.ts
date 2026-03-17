import type { App } from '../index.js';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { eq, or } from 'drizzle-orm';
import { products } from '../db/schema/schema.js';

const SEED_PRODUCTS = [
  { id: 'prod_1', name: 'Gentle Foaming Cleanser', brand: 'CeraVe', description: 'A gentle foaming cleanser that removes excess oil without disrupting the skin barrier.', category: 'Cleanser', skin_type: 'oily', image_url: 'https://picsum.photos/seed/cleanser1/400/400', step_order: 1 },
  { id: 'prod_2', name: 'Hydrating Facial Cleanser', brand: 'CeraVe', description: 'Cream-to-foam cleanser that hydrates while cleansing, ideal for dry skin.', category: 'Cleanser', skin_type: 'dry', image_url: 'https://picsum.photos/seed/cleanser2/400/400', step_order: 1 },
  { id: 'prod_3', name: 'Micellar Cleansing Water', brand: 'Bioderma', description: 'Gentle micellar water that removes makeup and impurities without rinsing.', category: 'Cleanser', skin_type: 'sensitive', image_url: 'https://picsum.photos/seed/cleanser3/400/400', step_order: 1 },
  { id: 'prod_4', name: 'Balancing Toner', brand: 'Paula\'s Choice', description: 'Alcohol-free toner that balances skin pH and minimizes pores.', category: 'Toner', skin_type: 'combination', image_url: 'https://picsum.photos/seed/toner1/400/400', step_order: 2 },
  { id: 'prod_5', name: 'Hydrating Toner', brand: 'Klairs', description: 'Deeply hydrating toner with hyaluronic acid for plump, dewy skin.', category: 'Toner', skin_type: 'dry', image_url: 'https://picsum.photos/seed/toner2/400/400', step_order: 2 },
  { id: 'prod_6', name: 'Calming Toner', brand: 'Pyunkang Yul', description: 'Soothing toner with astragalus extract to calm irritated sensitive skin.', category: 'Toner', skin_type: 'sensitive', image_url: 'https://picsum.photos/seed/toner3/400/400', step_order: 2 },
  { id: 'prod_7', name: 'Vitamin C Brightening Serum', brand: 'TruSkin', description: 'Potent vitamin C serum that brightens skin tone and reduces dark spots.', category: 'Serum', skin_type: 'all', image_url: 'https://picsum.photos/seed/serum1/400/400', step_order: 3 },
  { id: 'prod_8', name: 'Hyaluronic Acid Serum', brand: 'The Ordinary', description: 'Pure hyaluronic acid serum that delivers intense hydration to all skin types.', category: 'Serum', skin_type: 'dry', image_url: 'https://picsum.photos/seed/serum2/400/400', step_order: 3 },
  { id: 'prod_9', name: 'Niacinamide 10% + Zinc 1%', brand: 'The Ordinary', description: 'High-strength niacinamide serum that reduces blemishes and controls sebum.', category: 'Serum', skin_type: 'oily', image_url: 'https://picsum.photos/seed/serum3/400/400', step_order: 3 },
  { id: 'prod_10', name: 'Retinol 0.5% Serum', brand: 'Paula\'s Choice', description: 'Smoothing retinol serum that reduces fine lines and improves skin texture.', category: 'Serum', skin_type: 'combination', image_url: 'https://picsum.photos/seed/serum4/400/400', step_order: 3 },
  { id: 'prod_11', name: 'Oil-Free Moisturizer', brand: 'Neutrogena', description: 'Lightweight oil-free moisturizer that hydrates without clogging pores.', category: 'Moisturizer', skin_type: 'oily', image_url: 'https://picsum.photos/seed/moisturizer1/400/400', step_order: 4 },
  { id: 'prod_12', name: 'Rich Barrier Cream', brand: 'La Roche-Posay', description: 'Rich moisturizing cream that restores and strengthens the skin barrier.', category: 'Moisturizer', skin_type: 'dry', image_url: 'https://picsum.photos/seed/moisturizer2/400/400', step_order: 4 },
  { id: 'prod_13', name: 'Daily Moisturizing Lotion', brand: 'CeraVe', description: 'Lightweight daily lotion with ceramides and hyaluronic acid for all skin types.', category: 'Moisturizer', skin_type: 'all', image_url: 'https://picsum.photos/seed/moisturizer3/400/400', step_order: 4 },
  { id: 'prod_14', name: 'Cicaplast Baume B5', brand: 'La Roche-Posay', description: 'Multi-purpose soothing balm that repairs and soothes sensitive, irritated skin.', category: 'Moisturizer', skin_type: 'sensitive', image_url: 'https://picsum.photos/seed/moisturizer4/400/400', step_order: 4 },
  { id: 'prod_15', name: 'Ultra Light SPF 50 Sunscreen', brand: 'EltaMD', description: 'Lightweight broad-spectrum SPF 50 sunscreen suitable for daily use.', category: 'Sunscreen', skin_type: 'all', image_url: 'https://picsum.photos/seed/sunscreen1/400/400', step_order: 5 },
  { id: 'prod_16', name: 'Invisible Fluid SPF 50+', brand: 'La Roche-Posay', description: 'Ultra-light fluid sunscreen with SPF 50+ that leaves no white cast.', category: 'Sunscreen', skin_type: 'oily', image_url: 'https://picsum.photos/seed/sunscreen2/400/400', step_order: 5 },
  { id: 'prod_17', name: 'Brightening Eye Cream', brand: 'Kiehl\'s', description: 'Brightening eye cream that reduces dark circles and puffiness.', category: 'Eye Cream', skin_type: 'all', image_url: 'https://picsum.photos/seed/eyecream1/400/400', step_order: 4 },
  { id: 'prod_18', name: 'Retinol Eye Cream', brand: 'RoC', description: 'Anti-aging retinol eye cream that smooths fine lines around the eyes.', category: 'Eye Cream', skin_type: 'combination', image_url: 'https://picsum.photos/seed/eyecream2/400/400', step_order: 4 },
  { id: 'prod_19', name: 'AHA 30% + BHA 2% Peeling Solution', brand: 'The Ordinary', description: 'Exfoliating peel with AHA and BHA acids for smoother, clearer skin.', category: 'Exfoliator', skin_type: 'oily', image_url: 'https://picsum.photos/seed/exfoliator1/400/400', step_order: 2 },
  { id: 'prod_20', name: 'Gentle Exfoliating Toner', brand: 'Pixi', description: 'Gentle glycolic acid toner that exfoliates and brightens without irritation.', category: 'Exfoliator', skin_type: 'sensitive', image_url: 'https://picsum.photos/seed/exfoliator2/400/400', step_order: 2 },
];

export function registerProductRoutes(app: App) {
  app.fastify.get('/api/products', {
    schema: {
      description: 'List all products with optional filtering',
      tags: ['products'],
      querystring: {
        type: 'object',
        properties: {
          category: { type: 'string', description: 'Filter by category' },
          skin_type: { type: 'string', description: 'Filter by skin type' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            products: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  name: { type: 'string' },
                  brand: { type: 'string' },
                  description: { type: 'string' },
                  category: { type: 'string' },
                  skin_type: { type: 'string' },
                  image_url: { type: 'string' },
                  step_order: { type: 'integer' },
                  created_at: { type: 'string', format: 'date-time' },
                },
              },
            },
          },
        },
        500: {
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, async (
    request: FastifyRequest<{ Querystring: { category?: string; skin_type?: string } }>,
    reply: FastifyReply
  ): Promise<{ products: any[] } | void> => {
    const { category, skin_type } = request.query;
    app.logger.info({ category, skin_type }, 'Fetching products');

    try {
      // Check product count
      const productCount = await app.db
        .select({ count: eq(products.id, '') })
        .from(products);

      const existingCount = (await app.db.select().from(products)).length;
      app.logger.info({ existingCount }, 'Checking product count');

      if (existingCount < 20) {
        app.logger.info({ existingCount }, 'Seeding products');
        // Delete all existing products
        await app.db.delete(products);

        // Insert all seed products using upsert
        await app.db
          .insert(products)
          .values(SEED_PRODUCTS)
          .onConflictDoNothing();

        app.logger.info({ count: 20 }, 'Products seeded successfully');
      }

      // Build query with filters
      const conditions = [];
      if (category) {
        conditions.push(eq(products.category, category));
      }
      if (skin_type) {
        conditions.push(or(
          eq(products.skin_type, skin_type),
          eq(products.skin_type, 'all')
        ));
      }

      let query: any = app.db.select().from(products);
      if (conditions.length > 0) {
        if (conditions.length === 1) {
          query = query.where(conditions[0]);
        } else {
          query = query.where(or(...conditions));
        }
      }

      const result = await query;
      app.logger.info({ count: result.length }, 'Products fetched successfully');
      return { products: result };
    } catch (error) {
      app.logger.error({ err: error }, 'Failed to fetch products');
      return reply.code(500).send({ error: 'Failed to fetch products' });
    }
  });

  app.fastify.get('/api/products/:id', {
    schema: {
      description: 'Get a single product by ID',
      tags: ['products'],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string', description: 'Product ID' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            product: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                brand: { type: 'string' },
                description: { type: 'string' },
                category: { type: 'string' },
                skin_type: { type: 'string' },
                image_url: { type: 'string' },
                step_order: { type: 'integer' },
                created_at: { type: 'string', format: 'date-time' },
              },
            },
          },
        },
        404: {
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply
  ): Promise<{ product: any } | void> => {
    const { id } = request.params;
    app.logger.info({ id }, 'Fetching product');

    const result = await app.db
      .select()
      .from(products)
      .where(eq(products.id, id));

    if (result.length === 0) {
      app.logger.warn({ id }, 'Product not found');
      return reply.code(404).send({ error: 'Product not found' });
    }

    app.logger.info({ id }, 'Product fetched successfully');
    return { product: result[0] };
  });
}
