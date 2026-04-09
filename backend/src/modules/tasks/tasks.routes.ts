import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { query } from '../../db/pool.js';
import { requirePermission } from '../../security/authorize.js';
import { hasPermission } from '../../security/permissions.js';

const createTaskSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
  clientId: z.string().uuid().optional(),
  projectId: z.string().uuid().optional(),
  assigneeId: z.string().uuid().optional(),
  dueDate: z.string().datetime().optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium')
});

const assignSchema = z.object({ assigneeId: z.string().uuid() });

export async function tasksRoutes(app: FastifyInstance) {
  app.post('/', { preHandler: [requirePermission('tasks.create.own')] }, async (request, reply) => {
    const body = createTaskSchema.parse(request.body);
    const user = request.user!;

    if (body.assigneeId && body.assigneeId !== user.id && !hasPermission(user.role, 'tasks.assign.team') && !hasPermission(user.role, 'tasks.assign.any')) {
      return reply.code(403).send({ message: 'Sem permissão para atribuir tarefa a outro usuário' });
    }

    const rows = await query<{ id: string }>(
      `INSERT INTO tasks (title, description, client_id, project_id, assignee_id, due_date, priority, requester_id, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING id`,
      [
        body.title,
        body.description ?? null,
        body.clientId ?? null,
        body.projectId ?? null,
        body.assigneeId ?? user.id,
        body.dueDate ?? null,
        body.priority,
        user.id,
        user.id
      ]
    );

    return reply.code(201).send({ id: rows[0].id });
  });

  app.get('/', { preHandler: [requirePermission('tasks.read.own')] }, async (request) => {
    const user = request.user!;
    const assignedToMe = String((request.query as { assignedToMe?: string }).assignedToMe ?? 'true') === 'true';

    if (user.role === 'employee' || assignedToMe) {
      return query(
        `SELECT id, title, status, priority, project_id, assignee_id, due_date, created_at
         FROM tasks
         WHERE assignee_id = $1
         ORDER BY created_at DESC`,
        [user.id]
      );
    }

    if (user.role === 'project_lead') {
      return query(
        `SELECT t.id, t.title, t.status, t.priority, t.project_id, t.assignee_id, t.due_date, t.created_at
         FROM tasks t
         JOIN project_members pm ON pm.project_id = t.project_id
         WHERE pm.user_id = $1
         ORDER BY t.created_at DESC`,
        [user.id]
      );
    }

    return query(`SELECT id, title, status, priority, project_id, assignee_id, due_date, created_at FROM tasks ORDER BY created_at DESC LIMIT 500`);
  });

  app.patch('/:taskId/assign', { preHandler: [requirePermission('tasks.assign.team')] }, async (request, reply) => {
    const params = z.object({ taskId: z.string().uuid() }).parse(request.params);
    const body = assignSchema.parse(request.body);

    const updated = await query<{ id: string }>(
      `UPDATE tasks SET assignee_id = $1, updated_at = now() WHERE id = $2 RETURNING id`,
      [body.assigneeId, params.taskId]
    );

    if (!updated[0]) {
      return reply.code(404).send({ message: 'Tarefa não encontrada' });
    }

    return { id: updated[0].id };
  });
}
