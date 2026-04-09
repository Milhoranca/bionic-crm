import test from 'node:test';
import assert from 'node:assert/strict';
import { hasPermission } from '../src/security/permissions.js';
import { requirePermission } from '../src/security/authorize.js';

test('admin possui permissão financeira global', () => {
  assert.equal(hasPermission('admin', 'finance.read.any'), true);
});

test('colaborador não possui acesso financeiro global', () => {
  assert.equal(hasPermission('employee', 'finance.read.any'), false);
});

test('guard bloqueia acesso sem usuário autenticado', async () => {
  const guard = requirePermission('tasks.read.own');
  let status: number | null = null;
  await guard({ user: undefined } as any, {
    code: (v: number) => {
      status = v;
      return { send: () => null };
    }
  } as any);

  assert.equal(status, 401);
});

test('financeiro não possui permissão para assign de tarefas', () => {
  assert.equal(hasPermission('finance', 'tasks.assign.team'), false);
});
