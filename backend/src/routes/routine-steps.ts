import type { App } from '../index.js';
import type { FastifyRequest, FastifyReply } from 'fastify';
import { eq, and } from 'drizzle-orm';
import { routines, routine_steps } from '../db/schema/schema.js';
import { randomBytes } from 'crypto';

function generateId(): string {
  return randomBytes(12).toString('hex');
}

interface AddStepBody {
  product_id: string;
  step_number: number;
  notes?: string;
}

interface UpdateStepBody {
  step_number?: number;
  notes?: string;
}

export function registerRoutineStepRoutes(app: App) {
  const requireAuth = app.requireAuth();

  app.fastify.post('/api/routines/:routineId/steps', {
    schema: {
      description: 'Add a step to a routine',
      tags: ['routine-steps'],
      params: {
        type: 'object',
        required: ['routineId'],
        properties: {
          routineId: { type: 'string' },
        },
      },
      body: {
        type: 'object',
        required: ['product_id', 'step_number'],
        properties: {
          product_id: { type: 'string' },
          step_number: { type: 'number' },
          notes: { type: 'string' },
        },
      },
      response: {
        201: {
          type: 'object',
          properties: {
            step: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                routine_id: { type: 'string' },
                product_id: { type: 'string' },
                step_number: { type: 'number' },
                notes: { type: 'string' },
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
    request: FastifyRequest<{ Params: { routineId: string }; Body: AddStepBody }>,
    reply: FastifyReply
  ): Promise<{ step: any } | void> => {
    const session = await requireAuth(request, reply);
    if (!session) return;

    const { routineId } = request.params;
    const { product_id, step_number, notes } = request.body;
    app.logger.info({ userId: session.user.id, routineId, product_id }, 'Adding step to routine');

    const routine = await app.db
      .select()
      .from(routines)
      .where(and(eq(routines.id, routineId), eq(routines.user_id, session.user.id)));

    if (routine.length === 0) {
      app.logger.warn({ userId: session.user.id, routineId }, 'Routine not found');
      return reply.code(404).send({ error: 'Routine not found' });
    }

    const id = generateId();
    const newStep = await app.db
      .insert(routine_steps)
      .values({
        id,
        routine_id: routineId,
        product_id,
        step_number,
        notes: notes || null,
      })
      .returning();

    reply.code(201);
    app.logger.info({ userId: session.user.id, routineId, stepId: id }, 'Step added successfully');
    return { step: newStep[0] };
  });

  app.fastify.put('/api/routines/:routineId/steps/:stepId', {
    schema: {
      description: 'Update a step in a routine',
      tags: ['routine-steps'],
      params: {
        type: 'object',
        required: ['routineId', 'stepId'],
        properties: {
          routineId: { type: 'string' },
          stepId: { type: 'string' },
        },
      },
      body: {
        type: 'object',
        properties: {
          step_number: { type: 'number' },
          notes: { type: 'string' },
        },
      },
      response: {
        200: {
          type: 'object',
          properties: {
            step: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                routine_id: { type: 'string' },
                product_id: { type: 'string' },
                step_number: { type: 'number' },
                notes: { type: 'string' },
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
    request: FastifyRequest<{ Params: { routineId: string; stepId: string }; Body: UpdateStepBody }>,
    reply: FastifyReply
  ): Promise<{ step: any } | void> => {
    const session = await requireAuth(request, reply);
    if (!session) return;

    const { routineId, stepId } = request.params;
    const { step_number, notes } = request.body;
    app.logger.info({ userId: session.user.id, routineId, stepId }, 'Updating routine step');

    const routine = await app.db
      .select()
      .from(routines)
      .where(and(eq(routines.id, routineId), eq(routines.user_id, session.user.id)));

    if (routine.length === 0) {
      app.logger.warn({ userId: session.user.id, routineId }, 'Routine not found');
      return reply.code(404).send({ error: 'Step not found' });
    }

    const step = await app.db
      .select()
      .from(routine_steps)
      .where(eq(routine_steps.id, stepId));

    if (step.length === 0) {
      app.logger.warn({ userId: session.user.id, routineId, stepId }, 'Step not found');
      return reply.code(404).send({ error: 'Step not found' });
    }

    const updates: any = {};
    if (step_number !== undefined) updates.step_number = step_number;
    if (notes !== undefined) updates.notes = notes;

    const updated = await app.db
      .update(routine_steps)
      .set(updates)
      .where(eq(routine_steps.id, stepId))
      .returning();

    app.logger.info({ userId: session.user.id, routineId, stepId }, 'Step updated successfully');
    return { step: updated[0] };
  });

  app.fastify.delete('/api/routines/:routineId/steps/:stepId', {
    schema: {
      description: 'Remove a step from a routine',
      tags: ['routine-steps'],
      params: {
        type: 'object',
        required: ['routineId', 'stepId'],
        properties: {
          routineId: { type: 'string' },
          stepId: { type: 'string' },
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
    request: FastifyRequest<{ Params: { routineId: string; stepId: string } }>,
    reply: FastifyReply
  ): Promise<{ success: boolean } | void> => {
    const session = await requireAuth(request, reply);
    if (!session) return;

    const { routineId, stepId } = request.params;
    app.logger.info({ userId: session.user.id, routineId, stepId }, 'Deleting routine step');

    const routine = await app.db
      .select()
      .from(routines)
      .where(and(eq(routines.id, routineId), eq(routines.user_id, session.user.id)));

    if (routine.length === 0) {
      app.logger.warn({ userId: session.user.id, routineId }, 'Routine not found');
      return reply.code(404).send({ error: 'Step not found' });
    }

    const step = await app.db
      .select()
      .from(routine_steps)
      .where(eq(routine_steps.id, stepId));

    if (step.length === 0) {
      app.logger.warn({ userId: session.user.id, routineId, stepId }, 'Step not found');
      return reply.code(404).send({ error: 'Step not found' });
    }

    await app.db.delete(routine_steps).where(eq(routine_steps.id, stepId));
    app.logger.info({ userId: session.user.id, routineId, stepId }, 'Step deleted successfully');
    return { success: true };
  });
}
