import Fastify from 'fastify';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import { ZodError } from 'zod';
import { env } from './config/env.js';
import { pool } from './db/pool.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { dashboardRoutes } from './modules/dashboard/dashboard.routes.js';
import { clientsRoutes } from './modules/clients/clients.routes.js';
import { projectsRoutes } from './modules/projects/projects.routes.js';
import { tasksRoutes } from './modules/tasks/tasks.routes.js';
import { financeRoutes } from './modules/finance/finance.routes.js';

const app = Fastify({ logger: true });

await app.register(helmet);
await app.register(cors, { origin: false });
await app.register(jwt, { secret: env.JWT_SECRET });

app.decorate('authenticate', async function authenticate(request, reply) {
  try {
    const payload = await request.jwtVerify<{ sub: string; role: any; teamIds?: string[] }>();
    request.user = {
      id: payload.sub,
      role: payload.role,
      teamIds: payload.teamIds ?? []
    };
  } catch {
    reply.code(401).send({ message: 'Token inválido' });
  }
});

app.setErrorHandler((error, request, reply) => {
  if (error instanceof ZodError) {
    return reply.code(400).send({ message: 'Payload inválido', issues: error.flatten() });
  }

  request.log.error(error);
  return reply.code(500).send({ message: 'Erro interno' });
});

app.get('/health', async () => {
  try {
    await pool.query('SELECT 1');
    return { status: 'ok', db: 'up' };
  } catch {
    return { status: 'degraded', db: 'down' };
  }
});

app.register(authRoutes, { prefix: '/auth' });

app.register(async (instance) => {
  instance.addHook('onRequest', async (request, reply) => {
    await instance.authenticate(request, reply);
  });

  instance.register(dashboardRoutes, { prefix: '/dashboard' });
  instance.register(clientsRoutes, { prefix: '/clients' });
  instance.register(projectsRoutes, { prefix: '/projects' });
  instance.register(tasksRoutes, { prefix: '/tasks' });
  instance.register(financeRoutes, { prefix: '/finance' });
}, { prefix: '/api' });

const shutdown = async () => {
  await app.close();
  await pool.end();
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

app.listen({ host: '0.0.0.0', port: env.PORT })
  .then(() => app.log.info(`API online em http://0.0.0.0:${env.PORT}`))
  .catch((err) => {
    app.log.error(err);
    process.exit(1);
  });
