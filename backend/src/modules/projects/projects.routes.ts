import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { query } from '../../db/pool.js';
import { requirePermission } from '../../security/authorize.js';

const createProjectSchema = z.object({
  clientId: z.string().uuid(),
  name: z.string().min(2),
  description: z.string().optional(),
  dueDate: z.string().date().optional(),
  teamId: z.string().uuid().optional()
});

export async function projectsRoutes(app: FastifyInstance) {
  app.post('/', { preHandler: [requirePermission('projects.create.any')] }, async (request, reply) => {
    const body = createProjectSchema.parse(request.body);
    const rows = await query<{ id: string }>(
      `INSERT INTO projects (client_id, name, description, due_date, team_id, created_by)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id`,
      [body.clientId, body.name, body.description ?? null, body.dueDate ?? null, body.teamId ?? null, request.user?.id ?? null]
    );

    return reply.code(201).send({ id: rows[0].id });
  });

  app.get('/', { preHandler: [requirePermission('projects.read.project')] }, async (request) => {
    const role = request.user!.role;

    if (role === 'project_lead' || role === 'employee') {
      return query(
        `SELECT p.id, p.client_id, p.name, p.status, p.due_date, p.created_at
         FROM projects p
         JOIN project_members pm ON pm.project_id = p.id
         WHERE pm.user_id = $1
         ORDER BY p.created_at DESC`,
        [request.user!.id]
      );
    }

    return query(`SELECT id, client_id, name, status, due_date, created_at FROM projects ORDER BY created_at DESC`);
  });
}
