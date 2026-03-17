import type { App } from '../index.js';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { eq, and, desc } from 'drizzle-orm';
import { skin_logs } from '../db/schema/schema.js';
import { randomBytes } from 'crypto';

function generateId(): string {
  return randomBytes(12).toString('hex');
}

interface CreateSkinLogBody {
  date: string;
  skin_condition: string;
  notes?: string;
  completed_morning?: boolean;
  completed_evening?: boolean;
}

interface UpdateSkinLogBody {
  date?: string;
  skin_condition?: string;
  notes?: string;
  completed_morning?: boolean;
  completed_evening?: boolean;
}

export function registerSkinLogRoutes(app: App) {
  const requireAuth = app.requireAuth();

  app.fastify.get('/api/skin-logs', {
    schema: {
      description: "List authenticated user's skin logs",
      tags: ['skin-logs'],
      querystring: {
        type: 'object',
        properties: {
          limit: { type: 'number', default: 30, description: 'Max results (max 100)' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            logs: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  user_id: { type: 'string' },
                  date: { type: 'string' },
                  skin_condition: { type: 'string' },
                  notes: { type: 'string' },
                  completed_morning: { type: 'boolean' },
                  completed_evening: { type: 'boolean' },
                  created_at: { type: 'string', format: 'date-time' },
                },
              },
            },
          },
        },
        401: {
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, async (
    request: FastifyRequest<{ Querystring: { limit?: number } }>,
    reply: FastifyReply
  ): Promise<{ logs: any[] } | void> => {
    const session = await requireAuth(request, reply);
    if (!session) return;

    const limit = Math.min(request.query.limit || 30, 100);
    app.logger.info({ userId: session.user.id, limit }, 'Fetching skin logs');

    const logs = await app.db
      .select()
      .from(skin_logs)
      .where(eq(skin_logs.user_id, session.user.id))
      .orderBy(desc(skin_logs.date))
      .limit(limit);

    app.logger.info({ userId: session.user.id, count: logs.length }, 'Skin logs fetched successfully');
    return { logs };
  });

  app.fastify.post('/api/skin-logs', {
    schema: {
      description: 'Create a new skin log for authenticated user',
      tags: ['skin-logs'],
      body: {
        type: 'object',
        required: ['date', 'skin_condition'],
        properties: {
          date: { type: 'string', format: 'date' },
          skin_condition: { type: 'string', enum: ['great', 'good', 'okay', 'bad', 'terrible'] },
          notes: { type: 'string' },
          completed_morning: { type: 'boolean' },
          completed_evening: { type: 'boolean' },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            log: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                user_id: { type: 'string' },
                date: { type: 'string' },
                skin_condition: { type: 'string' },
                notes: { type: 'string' },
                completed_morning: { type: 'boolean' },
                completed_evening: { type: 'boolean' },
                created_at: { type: 'string', format: 'date-time' },
              },
            },
          },
        },
        401: {
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, async (
    request: FastifyRequest<{ Body: CreateSkinLogBody }>,
    reply: FastifyReply
  ): Promise<{ log: any } | void> => {
    const session = await requireAuth(request, reply);
    if (!session) return;

    const { date, skin_condition, notes, completed_morning, completed_evening } = request.body;
    app.logger.info({ userId: session.user.id, date, skin_condition }, 'Creating skin log');

    const id = generateId();
    const newLog = await app.db
      .insert(skin_logs)
      .values({
        id,
        user_id: session.user.id,
        date,
        skin_condition,
        notes: notes || null,
        completed_morning: completed_morning || false,
        completed_evening: completed_evening || false,
      })
      .returning();

    reply.code(201);
    app.logger.info({ userId: session.user.id, logId: id }, 'Skin log created successfully');
    return { log: newLog[0] };
  });

  app.fastify.put('/api/skin-logs/:id', {
    schema: {
      description: 'Update a skin log',
      tags: ['skin-logs'],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
        },
      },
      body: {
        type: 'object',
        properties: {
          date: { type: 'string', format: 'date' },
          skin_condition: { type: 'string', enum: ['great', 'good', 'okay', 'bad', 'terrible'] },
          notes: { type: 'string' },
          completed_morning: { type: 'boolean' },
          completed_evening: { type: 'boolean' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            log: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                user_id: { type: 'string' },
                date: { type: 'string' },
                skin_condition: { type: 'string' },
                notes: { type: 'string' },
                completed_morning: { type: 'boolean' },
                completed_evening: { type: 'boolean' },
                created_at: { type: 'string', format: 'date-time' },
              },
            },
          },
        },
        401: {
          type: 'object',
          properties: {
            error: { type: 'string' },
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
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateSkinLogBody }>,
    reply: FastifyReply
  ): Promise<{ log: any } | void> => {
    const session = await requireAuth(request, reply);
    if (!session) return;

    const { id } = request.params;
    const { date, skin_condition, notes, completed_morning, completed_evening } = request.body;
    app.logger.info({ userId: session.user.id, logId: id }, 'Updating skin log');

    const log = await app.db
      .select()
      .from(skin_logs)
      .where(and(eq(skin_logs.id, id), eq(skin_logs.user_id, session.user.id)));

    if (log.length === 0) {
      app.logger.warn({ userId: session.user.id, logId: id }, 'Log not found');
      return reply.code(404).send({ error: 'Log not found' });
    }

    const updates: any = {};
    if (date !== undefined) updates.date = date;
    if (skin_condition !== undefined) updates.skin_condition = skin_condition;
    if (notes !== undefined) updates.notes = notes;
    if (completed_morning !== undefined) updates.completed_morning = completed_morning;
    if (completed_evening !== undefined) updates.completed_evening = completed_evening;

    const updated = await app.db
      .update(skin_logs)
      .set(updates)
      .where(eq(skin_logs.id, id))
      .returning();

    app.logger.info({ userId: session.user.id, logId: id }, 'Skin log updated successfully');
    return { log: updated[0] };
  });

  app.fastify.delete('/api/skin-logs/:id', {
    schema: {
      description: 'Delete a skin log',
      tags: ['skin-logs'],
      params: {
        type: 'object',
        required: ['id'],
        properties: {
          id: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
          },
        },
        401: {
          type: 'object',
          properties: {
            error: { type: 'string' },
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
  ): Promise<{ success: boolean } | void> => {
    const session = await requireAuth(request, reply);
    if (!session) return;

    const { id } = request.params;
    app.logger.info({ userId: session.user.id, logId: id }, 'Deleting skin log');

    const log = await app.db
      .select()
      .from(skin_logs)
      .where(and(eq(skin_logs.id, id), eq(skin_logs.user_id, session.user.id)));

    if (log.length === 0) {
      app.logger.warn({ userId: session.user.id, logId: id }, 'Log not found');
      return reply.code(404).send({ error: 'Log not found' });
    }

    await app.db.delete(skin_logs).where(eq(skin_logs.id, id));
    app.logger.info({ userId: session.user.id, logId: id }, 'Skin log deleted successfully');
    return { success: true };
  });
}
