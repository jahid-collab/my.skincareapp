import type { App } from '../index.js';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { eq, and } from 'drizzle-orm';
import { routines, routine_steps, products } from '../db/schema/schema.js';
import { randomBytes } from 'crypto';

function generateId(): string {
  return randomBytes(12).toString('hex');
}

interface CreateRoutineBody {
  name: string;
  time_of_day: string;
}

interface UpdateRoutineBody {
  name?: string;
  time_of_day?: string;
}

export function registerRoutineRoutes(app: App) {
  const requireAuth = app.requireAuth();

  app.fastify.get('/api/routines', {
    schema: {
      description: "List authenticated user's routines",
      tags: ['routines'],
      response: {
        200: {
          type: 'object',
          properties: {
            routines: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  name: { type: 'string' },
                  time_of_day: { type: 'string' },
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
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<{ routines: any[] } | void> => {
    const session = await requireAuth(request, reply);
    if (!session) return;

    app.logger.info({ userId: session.user.id }, 'Fetching user routines');

    const userRoutines = await app.db
      .select({
        id: routines.id,
        name: routines.name,
        time_of_day: routines.time_of_day,
        created_at: routines.created_at,
      })
      .from(routines)
      .where(eq(routines.user_id, session.user.id));

    app.logger.info({ userId: session.user.id, count: userRoutines.length }, 'Routines fetched successfully');
    return { routines: userRoutines };
  });

  app.fastify.post('/api/routines', {
    schema: {
      description: 'Create a new routine for authenticated user',
      tags: ['routines'],
      body: {
        type: 'object',
        required: ['name', 'time_of_day'],
        properties: {
          name: { type: 'string' },
          time_of_day: { type: 'string', enum: ['morning', 'evening', 'both'] },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            routine: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                user_id: { type: 'string' },
                name: { type: 'string' },
                time_of_day: { type: 'string' },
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
    request: FastifyRequest<{ Body: CreateRoutineBody }>,
    reply: FastifyReply
  ): Promise<{ routine: any } | void> => {
    const session = await requireAuth(request, reply);
    if (!session) return;

    const { name, time_of_day } = request.body;
    app.logger.info({ userId: session.user.id, name, time_of_day }, 'Creating routine');

    const id = generateId();
    const newRoutine = await app.db
      .insert(routines)
      .values({
        id,
        user_id: session.user.id,
        name,
        time_of_day,
      })
      .returning();

    reply.code(201);
    app.logger.info({ userId: session.user.id, routineId: id }, 'Routine created successfully');
    return { routine: newRoutine[0] };
  });

  app.fastify.get('/api/routines/:id', {
    schema: {
      description: 'Get a single routine with steps and product details',
      tags: ['routines'],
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
            routine: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                time_of_day: { type: 'string' },
                created_at: { type: 'string', format: 'date-time' },
                steps: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      id: { type: 'string' },
                      step_number: { type: 'number' },
                      notes: { type: 'string' },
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
                        },
                      },
                    },
                  },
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
        403: {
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
  ): Promise<{ routine: any } | void> => {
    const session = await requireAuth(request, reply);
    if (!session) return;

    const { id } = request.params;
    app.logger.info({ userId: session.user.id, routineId: id }, 'Fetching routine');

    // Check if routine exists
    const allRoutines = await app.db
      .select()
      .from(routines)
      .where(eq(routines.id, id));

    if (allRoutines.length === 0) {
      app.logger.warn({ userId: session.user.id, routineId: id }, 'Routine not found');
      return reply.code(404).send({ error: 'Routine not found' });
    }

    // Check ownership
    const routine = allRoutines[0];
    if (routine.user_id !== session.user.id) {
      app.logger.warn({ userId: session.user.id, routineId: id, ownerId: routine.user_id }, 'Routine access forbidden');
      return reply.code(403).send({ error: 'Routine not found' });
    }

    const stepsRaw = await app.db
      .select({
        id: routine_steps.id,
        step_number: routine_steps.step_number,
        notes: routine_steps.notes,
        product_id: products.id,
        product_name: products.name,
        product_brand: products.brand,
        product_description: products.description,
        product_category: products.category,
        product_skin_type: products.skin_type,
        product_image_url: products.image_url,
      })
      .from(routine_steps)
      .leftJoin(products, eq(routine_steps.product_id, products.id))
      .where(eq(routine_steps.routine_id, id))
      .orderBy(routine_steps.step_number);

    const steps = stepsRaw.map(step => ({
      id: step.id,
      step_number: step.step_number,
      notes: step.notes,
      product: step.product_id ? {
        id: step.product_id,
        name: step.product_name,
        brand: step.product_brand,
        description: step.product_description,
        category: step.product_category,
        skin_type: step.product_skin_type,
        image_url: step.product_image_url,
      } : null,
    }));

    app.logger.info({ userId: session.user.id, routineId: id, stepCount: steps.length }, 'Routine fetched successfully');
    return {
      routine: {
        id: routine.id,
        name: routine.name,
        time_of_day: routine.time_of_day,
        created_at: routine.created_at,
        steps,
      },
    };
  });

  app.fastify.put('/api/routines/:id', {
    schema: {
      description: 'Update a routine',
      tags: ['routines'],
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
          name: { type: 'string' },
          time_of_day: { type: 'string', enum: ['morning', 'evening', 'both'] },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            routine: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                user_id: { type: 'string' },
                name: { type: 'string' },
                time_of_day: { type: 'string' },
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
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateRoutineBody }>,
    reply: FastifyReply
  ): Promise<{ routine: any } | void> => {
    const session = await requireAuth(request, reply);
    if (!session) return;

    const { id } = request.params;
    const { name, time_of_day } = request.body;
    app.logger.info({ userId: session.user.id, routineId: id }, 'Updating routine');

    const routine = await app.db
      .select()
      .from(routines)
      .where(and(eq(routines.id, id), eq(routines.user_id, session.user.id)));

    if (routine.length === 0) {
      app.logger.warn({ userId: session.user.id, routineId: id }, 'Routine not found');
      return reply.code(404).send({ error: 'Routine not found' });
    }

    const updates: any = {};
    if (name !== undefined) updates.name = name;
    if (time_of_day !== undefined) updates.time_of_day = time_of_day;

    const updated = await app.db
      .update(routines)
      .set(updates)
      .where(eq(routines.id, id))
      .returning();

    app.logger.info({ userId: session.user.id, routineId: id }, 'Routine updated successfully');
    return { routine: updated[0] };
  });

  app.fastify.delete('/api/routines/:id', {
    schema: {
      description: 'Delete a routine and all its steps',
      tags: ['routines'],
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
    app.logger.info({ userId: session.user.id, routineId: id }, 'Deleting routine');

    const routine = await app.db
      .select()
      .from(routines)
      .where(and(eq(routines.id, id), eq(routines.user_id, session.user.id)));

    if (routine.length === 0) {
      app.logger.warn({ userId: session.user.id, routineId: id }, 'Routine not found');
      return reply.code(404).send({ error: 'Routine not found' });
    }

    await app.db.delete(routines).where(eq(routines.id, id));
    app.logger.info({ userId: session.user.id, routineId: id }, 'Routine deleted successfully');
    return { success: true };
  });
}
