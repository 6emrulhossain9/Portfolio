import test from 'node:test';
import assert from 'node:assert/strict';
import { executeCommand } from './terminal.ts';
import { cloneDefaultCMSData, updateAdminPasscode, updateOwnerProfile } from './cms.ts';

test('executeCommand: help lists available commands with zero mention of admin', () => {
  const result = executeCommand('help');
  assert.equal(result.type, 'info');
  assert.ok(result.lines.some(line => line.includes('whoami')));
  assert.ok(result.lines.some(line => line.includes('resume')));
  assert.ok(!result.lines.some(line => line.toLowerCase().includes('admin')));
});

test('executeCommand: whoami dynamically reflects CMS owner changes', () => {
  const base = cloneDefaultCMSData();
  const updated = updateOwnerProfile(base, {
    name: 'Md. Emrul Hossain Updated',
    headline: 'Lead Cloud Security Architect'
  });
  const result = executeCommand('whoami', updated.adminPasscodeHash, updated);
  assert.equal(result.type, 'success');
  assert.ok(result.lines.some(line => line.includes('Md. Emrul Hossain Updated')));
  assert.ok(result.lines.some(line => line.includes('Lead Cloud Security Architect')));
});

test('executeCommand: theme switches liquid, dark, paper, and custom modes while rejecting hc', () => {
  const liquidRes = executeCommand('theme liquid');
  assert.equal(liquidRes.action, 'theme');
  assert.equal(liquidRes.payload, 'liquid');

  const darkRes = executeCommand('theme dark');
  assert.equal(darkRes.action, 'theme');
  assert.equal(darkRes.payload, 'dark');

  const paperRes = executeCommand('theme paper');
  assert.equal(paperRes.action, 'theme');
  assert.equal(paperRes.payload, 'paper');

  const customRes = executeCommand('theme custom');
  assert.equal(customRes.action, 'theme');
  assert.equal(customRes.payload, 'custom');

  // High contrast ('hc') must be completely removed
  const hcRes = executeCommand('theme hc');
  assert.equal(hcRes.type, 'error');

  const invalidRes = executeCommand('theme neon');
  assert.equal(invalidRes.type, 'error');
});

test('executeCommand: resume / cv command triggers resume navigation', () => {
  const res = executeCommand('cv');
  assert.equal(res.type, 'success');
  assert.equal(res.action, 'resume');
});

test('executeCommand: secret passcode unlocks admin and old passcode is completely invalidated after update', () => {
  const initial = cloneDefaultCMSData();

  // Typing "admin" alone gives standard command not found
  const plainAdmin = executeCommand('admin', initial.adminPasscodeHash, initial);
  assert.equal(plainAdmin.type, 'error');
  assert.equal(plainAdmin.action, undefined);

  // Typing initial secret passcode unlocks admin
  const initialPass = executeCommand('6emrulhossain9', initial.adminPasscodeHash, initial);
  assert.equal(initialPass.type, 'success');
  assert.equal(initialPass.action, 'admin');

  // After owner updates passcode in Admin Panel, old code is permanently invalidated
  const updatedState = updateAdminPasscode(initial, 'new-permanent-code-777');
  const oldPassAttempt = executeCommand('6emrulhossain9', updatedState.adminPasscodeHash, updatedState);
  assert.equal(oldPassAttempt.type, 'error');
  assert.equal(oldPassAttempt.action, undefined);

  // Only the new passcode works
  const newPassAttempt = executeCommand(
    'new-permanent-code-777',
    updatedState.adminPasscodeHash,
    updatedState
  );
  assert.equal(newPassAttempt.type, 'success');
  assert.equal(newPassAttempt.action, 'admin');
});
