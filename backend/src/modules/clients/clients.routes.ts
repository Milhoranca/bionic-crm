import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { query } from '../../db/pool.js';
import { requirePermission } from '../../security/authorize.js';

const createClientSchema = z.object({
  legalName: z.string().min(2),
  tradeName: z.string().optional(),
  documentNumber: z.string().optional(),
  contactName: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  notes: z.string().optional()
});

export async function clientsRoutes(app: FastifyInstance) {
  app.post('/', { preHandler: [requirePermission('clients.create.any')] }, async (request, reply) => {
    const body = createClientSchema.parse(request.body);

    const rows = await query<{ id: string }>(
      `INSERT INTO clients (legal_name, trade_name, document_number, contact_name, contact_email, contact_phone, notes, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING id`,
      [
        body.legalName,
        body.tradeName ?? null,
        body.documentNumber ?? null,
        body.contactName ?? null,
        body.contactEmail ?? null,
        body.contactPhone ?? null,
        body.notes ?? null,
        request.user?.id ?? null
      ]
    );

    return reply.code(201).send({ id: rows[0].id });
  });

  app.get('/', { preHandler: [requirePermission('clients.read.team')] }, async () => {
    return query(
      `SELECT id, legal_name, trade_name, status, contact_name, contact_email, created_at
       FROM clients
       ORDER BY created_at DESC
       LIMIT 200`
    );
  });
}
