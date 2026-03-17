import type { App } from '../index.js';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { eq, or } from 'drizzle-orm';
import { products } from '../db/schema/schema.js';
import { gateway } from '@specific-dev/framework';
import { generateText, Output } from 'ai';
import { z } from 'zod';

const SEED_PRODUCTS = [
  { id: 'prod-001', name: 'Gentle Foaming Cleanser', brand: 'CeraVe', description: 'A gentle foaming cleanser with ceramides and hyaluronic acid that removes excess oil without disrupting the skin barrier.', category: 'cleanser', skin_type: 'oily', image_url: 'https://picsum.photos/seed/cleanser1/400/400', step_order: 1 },
  { id: 'prod-002', name: 'Hydrating Facial Cleanser', brand: 'CeraVe', description: 'Non-foaming cleanser that hydrates and cleanses without stripping moisture. Perfect for dry and sensitive skin.', category: 'cleanser', skin_type: 'dry', image_url: 'https://picsum.photos/seed/cleanser2/400/400', step_order: 1 },
  { id: 'prod-003', name: 'Daily Brightening Toner', brand: 'Paula\'s Choice', description: 'Alcohol-free toner with niacinamide and vitamin C to brighten skin tone and minimize pores.', category: 'toner', skin_type: 'all', image_url: 'https://picsum.photos/seed/toner1/400/400', step_order: 2 },
  { id: 'prod-004', name: 'Balancing Toner', brand: 'Klairs', description: 'Soothing toner with hyaluronic acid and centella asiatica to calm redness and balance skin pH.', category: 'toner', skin_type: 'sensitive', image_url: 'https://picsum.photos/seed/toner2/400/400', step_order: 2 },
  { id: 'prod-005', name: 'Hyaluronic Acid Serum', brand: 'The Ordinary', description: 'Lightweight serum with multiple molecular weights of hyaluronic acid for deep and surface hydration.', category: 'serum', skin_type: 'dry', image_url: 'https://picsum.photos/seed/serum1/400/400', step_order: 3 },
  { id: 'prod-006', name: 'Vitamin C 15% Serum', brand: 'SkinCeuticals', description: 'Potent antioxidant serum with 15% pure vitamin C to brighten skin, reduce dark spots, and protect against environmental damage.', category: 'serum', skin_type: 'all', image_url: 'https://picsum.photos/seed/serum2/400/400', step_order: 3 },
  { id: 'prod-007', name: 'Retinol 0.5% Serum', brand: 'The Ordinary', description: 'Anti-aging retinol serum that reduces fine lines, wrinkles, and improves skin texture and tone.', category: 'serum', skin_type: 'normal', image_url: 'https://picsum.photos/seed/serum3/400/400', step_order: 3 },
  { id: 'prod-008', name: 'Niacinamide 10% + Zinc 1%', brand: 'The Ordinary', description: 'High-strength niacinamide serum that reduces blemishes, controls sebum, and minimizes pore appearance.', category: 'serum', skin_type: 'oily', image_url: 'https://picsum.photos/seed/serum4/400/400', step_order: 3 },
  { id: 'prod-009', name: 'Moisturizing Cream', brand: 'CeraVe', description: 'Rich moisturizing cream with ceramides and hyaluronic acid that restores the skin barrier and provides 24-hour hydration.', category: 'moisturizer', skin_type: 'dry', image_url: 'https://picsum.photos/seed/moisturizer1/400/400', step_order: 4 },
  { id: 'prod-010', name: 'Oil-Free Moisturizer', brand: 'Neutrogena', description: 'Lightweight, oil-free moisturizer that hydrates without clogging pores. Contains hyaluronic acid.', category: 'moisturizer', skin_type: 'oily', image_url: 'https://picsum.photos/seed/moisturizer2/400/400', step_order: 4 },
  { id: 'prod-011', name: 'Ultra Facial Cream', brand: 'Kiehl\'s', description: 'Iconic daily moisturizer with squalane and glacial glycoprotein that provides intense 24-hour hydration for all skin types.', category: 'moisturizer', skin_type: 'all', image_url: 'https://picsum.photos/seed/moisturizer3/400/400', step_order: 4 },
  { id: 'prod-012', name: 'Mineral Sunscreen SPF 50', brand: 'EltaMD', description: 'Broad-spectrum mineral sunscreen with zinc oxide. Lightweight, non-greasy formula suitable for sensitive and acne-prone skin.', category: 'sunscreen', skin_type: 'sensitive', image_url: 'https://picsum.photos/seed/sunscreen1/400/400', step_order: 5 },
  { id: 'prod-013', name: 'UV Clear SPF 46', brand: 'EltaMD', description: 'Oil-free sunscreen with niacinamide that calms and protects sensitive, acne-prone skin. Lightweight and non-comedogenic.', category: 'sunscreen', skin_type: 'oily', image_url: 'https://picsum.photos/seed/sunscreen2/400/400', step_order: 5 },
  { id: 'prod-014', name: 'AHA 30% + BHA 2% Peeling Solution', brand: 'The Ordinary', description: 'Exfoliating peel with alpha and beta hydroxy acids to resurface skin, reduce dark spots, and improve texture.', category: 'exfoliant', skin_type: 'normal', image_url: 'https://picsum.photos/seed/exfoliant1/400/400', step_order: 3 },
  { id: 'prod-015', name: 'Lactic Acid 10% + HA', brand: 'The Ordinary', description: 'Gentle exfoliating serum with lactic acid and hyaluronic acid. Brightens and smooths skin while maintaining hydration.', category: 'exfoliant', skin_type: 'dry', image_url: 'https://picsum.photos/seed/exfoliant2/400/400', step_order: 3 },
  { id: 'prod-016', name: 'Cica Calming Cream', brand: 'Dr. Jart+', description: 'Centella asiatica-infused cream that soothes redness, irritation, and inflammation. Perfect for reactive and sensitive skin.', category: 'moisturizer', skin_type: 'sensitive', image_url: 'https://picsum.photos/seed/cica1/400/400', step_order: 4 },
  { id: 'prod-017', name: 'Snail Mucin 96% Power Repairing Essence', brand: 'COSRX', description: 'Hydrating essence with 96% snail secretion filtrate that repairs damaged skin, fades scars, and boosts moisture.', category: 'serum', skin_type: 'all', image_url: 'https://picsum.photos/seed/essence1/400/400', step_order: 3 },
  { id: 'prod-018', name: 'Salicylic Acid Cleanser', brand: 'Paula\'s Choice', description: 'BHA-infused cleanser that unclogs pores, removes excess oil, and prevents breakouts for acne-prone skin.', category: 'cleanser', skin_type: 'oily', image_url: 'https://picsum.photos/seed/cleanser3/400/400', step_order: 1 },
  { id: 'prod-019', name: 'Peptide Complex Serum', brand: 'The Inkey List', description: 'Anti-aging peptide serum that firms skin, reduces wrinkles, and improves elasticity for a youthful appearance.', category: 'serum', skin_type: 'normal', image_url: 'https://picsum.photos/seed/serum5/400/400', step_order: 3 },
  { id: 'prod-020', name: 'Rose Hip Seed Oil', brand: 'Trilogy', description: 'Cold-pressed rosehip oil rich in vitamin A and essential fatty acids. Reduces scars, brightens skin, and deeply nourishes.', category: 'oil', skin_type: 'dry', image_url: 'https://picsum.photos/seed/oil1/400/400', step_order: 4 },
];

const searchResultSchema = z.object({
  ai_summary: z.string(),
  ranked_products: z.array(z.object({
    id: z.string(),
    relevance_reason: z.string(),
  })),
});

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

  app.fastify.post('/api/products/search', {
    schema: {
      description: 'AI-powered product search',
      tags: ['products'],
      body: {
        type: 'object',
        required: ['query'],
        properties: {
          query: { type: 'string', description: 'Natural language search query' },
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
                  relevance_reason: { type: 'string' },
                },
              },
            },
            ai_summary: { type: 'string' },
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
    request: FastifyRequest<{ Body: { query: string } }>,
    reply: FastifyReply
  ): Promise<{ products: any[]; ai_summary: string } | void> => {
    const { query } = request.body;
    app.logger.info({ query }, 'Searching products with AI');

    try {
      // Fetch all products
      const allProducts = await app.db.select().from(products);

      if (allProducts.length === 0) {
        app.logger.warn({}, 'No products available for search');
        return { products: [], ai_summary: 'No products available.' };
      }

      // Format products for AI
      const productsJson = JSON.stringify(
        allProducts.map(p => ({
          id: p.id,
          name: p.name,
          brand: p.brand,
          description: p.description,
          category: p.category,
          skin_type: p.skin_type,
        })),
        null,
        2
      );

      // Use AI to find relevant products
      const { output } = await generateText({
        model: gateway('openai/gpt-5-mini'),
        output: Output.object({
          schema: searchResultSchema,
        }),
        prompt: `You are a skincare product assistant. You ONLY recommend skincare products (cleansers, toners, serums, moisturizers, sunscreens, eye creams, masks, exfoliators, face oils, mists, etc.).

User's search query: "${query}"

Available skincare products database:
${productsJson}

STRICT RULES:
1. If the query is NOT about skincare (e.g., "makeup", "food", "clothes", "hair"), return empty products array and set ai_summary to: "I can only help with skincare products. Try searching for something like 'moisturizer for dry skin' or 'gentle cleanser'."
2. ONLY return products that exist in the database above. Do NOT invent products.
3. Return up to 10 most relevant products ranked by relevance.
4. The ai_summary must be ONE short friendly sentence describing what was found, NOT an explanation of your reasoning. Examples: "Here are the best cleansers for sensitive skin." or "Perfect hydrating serums for dry skin."
5. Keep relevance_reason short (max 10 words) and user-friendly. Examples: "Gentle formula perfect for sensitive skin." or "Brightening vitamin C serum."

SKINCARE CONCEPTS:
- "brightening" → vitamin C serums, niacinamide products
- "hydrating" → hyaluronic acid, moisturizers
- "anti-aging" → retinol, peptide serums
- "sensitive skin" → gentle cleansers, soothing ingredients, centella asiatica
- "redness" → calming products like cica creams
- "oily skin" → oil-control, niacinamide, salicylic acid
- "dry skin" → rich moisturizers, hyaluronic acid
- "acne" → salicylic acid, BHA, gentle cleansers

Return ONLY valid JSON with no additional text.`,
      });

      // Merge AI results with full product data
      const productMap = new Map(allProducts.map(p => [p.id, p]));
      const resultProducts = output.ranked_products
        .map(aiResult => {
          const fullProduct = productMap.get(aiResult.id);
          if (!fullProduct) return null;
          return {
            ...fullProduct,
            relevance_reason: aiResult.relevance_reason,
          };
        })
        .filter((p): p is any => p !== null);

      app.logger.info({ query, resultCount: resultProducts.length }, 'AI search completed');
      return {
        products: resultProducts,
        ai_summary: output.ai_summary,
      };
    } catch (error) {
      app.logger.error({ err: error, query }, 'AI search failed');
      return reply.code(500).send({ error: 'Failed to search products' });
    }
  });
}
