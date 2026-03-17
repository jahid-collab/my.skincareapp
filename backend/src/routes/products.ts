import type { App } from '../index.js';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { eq, or } from 'drizzle-orm';
import { products } from '../db/schema/schema.js';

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
      },
    },
  }, async (
    request: FastifyRequest<{ Querystring: { category?: string; skin_type?: string } }>,
    reply: FastifyReply
  ): Promise<{ products: any[] }> => {
    const { category, skin_type } = request.query;
    app.logger.info({ category, skin_type }, 'Fetching products');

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
