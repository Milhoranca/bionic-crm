import type { FastifyInstance } from 'fastify';
import { query } from '../../db/pool.js';
import { canReadFinancial } from '../../security/authorize.js';

export async function dashboardRoutes(app: FastifyInstance) {
  app.get('/', async (request) => {
    const user = request.user!;

    const tasks = user.role === 'employee'
      ? await query<{ count: string }>('SELECT COUNT(*)::text AS count FROM tasks WHERE assignee_id = $1 AND status <> $2', [user.id, 'done'])
      : await query<{ count: string }>('SELECT COUNT(*)::text AS count FROM tasks WHERE status <> $1', ['done']);

    const projects = await query<{ count: string }>(
      user.role === 'project_lead'
        ? `SELECT COUNT(DISTINCT p.id)::text AS count
           FROM projects p
           JOIN project_members pm ON pm.project_id = p.id
           WHERE pm.user_id = $1 AND p.status = 'in_progress'`
        : `SELECT COUNT(*)::text AS count FROM projects WHERE status = 'in_progress'`,
      user.role === 'project_lead' ? [user.id] : []
    );

    let financial = null;
    if (canReadFinancial(user.role)) {
      const finRows = await query<{ income: string; expense: string }>(
        `SELECT
           COALESCE(SUM(CASE WHEN entry_type = 'income' THEN amount ELSE 0 END),0)::text AS income,
           COALESCE(SUM(CASE WHEN entry_type = 'expense' THEN amount ELSE 0 END),0)::text AS expense
         FROM financial_entries
         WHERE date_trunc('month', competence_date) = date_trunc('month', now())`
      );
      financial = finRows[0] ?? { income: '0', expense: '0' };
    }

    return {
      profile: user.role,
      kpis: {
        pendingTasks: Number(tasks[0]?.count ?? 0),
        activeProjects: Number(projects[0]?.count ?? 0),
        monthlyIncome: financial ? Number(financial.income) : null,
        monthlyExpense: financial ? Number(financial.expense) : null
      }
    };
  });
}
