import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword } from '../src/lib/password.js';

test('hash de senha e verificação funcionam', () => {
  const hash = hashPassword('Bionic@123');
  assert.equal(verifyPassword('Bionic@123', hash), true);
  assert.equal(verifyPassword('outra-senha', hash), false);
});
