import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { query } from '../../db/pool.js';
import { verifyPassword } from '../../lib/password.js';
import type { RoleCode } from '../../security/permissions.js';

type UserRow = {
  id: string;
  email: string;
  password_hash: string;
  role: RoleCode;
  team_ids: string[] | null;
};

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export async function authRoutes(app: FastifyInstance) {
  app.post('/login', async (request, reply) => {
    const { email, password } = loginSchema.parse(request.body);

    const rows = await query<UserRow>(
      `
      SELECT
        u.id,
        u.email,
        u.password_hash,
        (
          SELECT r.code::text
          FROM user_roles ur
          JOIN roles r ON r.id = ur.role_id
          WHERE ur.user_id = u.id
          ORDER BY CASE r.code
            WHEN 'admin' THEN 1
            WHEN 'finance' THEN 2
            WHEN 'manager' THEN 3
            WHEN 'project_lead' THEN 4
            ELSE 5
          END
          LIMIT 1
        ) as role,
        ARRAY_REMOVE(ARRAY_AGG(DISTINCT ut.team_id::text), NULL) as team_ids
      FROM users u
      LEFT JOIN user_teams ut ON ut.user_id = u.id
      WHERE lower(u.email) = lower($1) AND u.is_active = true
      GROUP BY u.id
      LIMIT 1
      `,
      [email]
    );

    const user = rows[0];

    if (!user || !verifyPassword(password, user.password_hash)) {
      return reply.code(401).send({ message: 'Credenciais inválidas' });
    }

    const role = user.role ?? 'employee';
    const teamIds = user.team_ids ?? [];

    const token = await reply.jwtSign(
      { sub: user.id, role, teamIds },
      { expiresIn: process.env.JWT_EXPIRES_IN ?? "15m" }
    );

    return { accessToken: token, user: { id: user.id, email: user.email, role, teamIds } };
  });
}
