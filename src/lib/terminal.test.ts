import test from 'node:test';
import assert from 'node:assert/strict';
import { executeCommand } from './terminal.ts';

test('executeCommand: help lists available commands with zero mention of admin', () => {
  const result = executeCommand('help');
  assert.equal(result.type, 'info');
  assert.ok(result.lines.some(line => line.includes('whoami')));
  assert.ok(!result.lines.some(line => line.toLowerCase().includes('admin')));
});

test('executeCommand: whoami returns Md. Emrul Hossain (@6emrulhossain9) details', () => {
  const result = executeCommand('whoami');
  assert.equal(result.type, 'success');
  assert.ok(result.lines.some(line => line.includes('Md. Emrul Hossain')));
  assert.ok(result.lines.some(line => line.includes('6emrulhossain9')));
});

test('executeCommand: theme switches dark, paper, and hc modes', () => {
  const darkRes = executeCommand('theme dark');
  assert.equal(darkRes.action, 'theme');
  assert.equal(darkRes.payload, 'dark');

  const paperRes = executeCommand('theme paper');
  assert.equal(paperRes.action, 'theme');
  assert.equal(paperRes.payload, 'paper');

  const invalidRes = executeCommand('theme neon');
  assert.equal(invalidRes.type, 'error');
});

test('executeCommand: sudo hire-me triggers hire action', () => {
  const res = executeCommand('sudo hire-me');
  assert.equal(res.type, 'success');
  assert.equal(res.action, 'hire');
});

test('executeCommand: secret passcode silently unlocks admin without exposing admin command to public', () => {
  // Typing "admin" alone gives standard command not found
  const plainAdmin = executeCommand('admin');
  assert.equal(plainAdmin.type, 'error');
  assert.equal(plainAdmin.action, undefined);

  // Typing the secret passcode directly unlocks admin
  const directPass = executeCommand('6emrulhossain9');
  assert.equal(directPass.type, 'success');
  assert.equal(directPass.action, 'admin');

  // Typing custom passcode directly unlocks admin
  const customPass = executeCommand('my-secret-key', 'my-secret-key');
  assert.equal(customPass.type, 'success');
  assert.equal(customPass.action, 'admin');
});

test('executeCommand: unknown command returns helpful error', () => {
  const res = executeCommand('foobar');
  assert.equal(res.type, 'error');
  assert.ok(res.lines[0].includes('Command not found'));
});
