import type { FastifyInstance } from 'fastify';
import { query } from '../../db/pool.js';
import { requirePermission } from '../../security/authorize.js';

export async function financeRoutes(app: FastifyInstance) {
  app.get('/summary', { preHandler: [requirePermission('finance.read.team')] }, async (request) => {
    const role = request.user!.role;

    if (role === 'employee' || role === 'project_lead') {
      return { entries: [] };
    }

    if (role === 'manager') {
      return query(
        `SELECT entry_type, status, amount, competence_date, due_date, project_id, client_id
         FROM financial_entries
         ORDER BY competence_date DESC
         LIMIT 200`
      );
    }

    return query(
      `SELECT id, entry_type, status, amount, competence_date, due_date, project_id, client_id, category_id, cost_center_id
       FROM financial_entries
       ORDER BY competence_date DESC
       LIMIT 500`
    );
  });
}
