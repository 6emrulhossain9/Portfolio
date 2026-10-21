import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateContactForm,
  ClientRateLimiter,
  hashPasscode,
  verifyPasscode,
  sanitizeUrl
} from './validation.ts';

test('validateContactForm: passes valid submission', () => {
  const result = validateContactForm({
    name: 'Alice Security Lead',
    email: 'alice@clouddefense.org',
    intent: 'Internship / Junior role',
    message: 'Hello Emrul, we were impressed by your Terraform baseline lab and want to discuss an internship.'
  });

  assert.equal(result.isValid, true);
  assert.equal(result.sanitizedData?.name, 'Alice Security Lead');
});

test('validateContactForm: catches honeypot bot trap', () => {
  const result = validateContactForm({
    name: 'Spam Bot',
    email: 'bot@spam.com',
    intent: 'Other',
    message: 'Spam text message here for testing',
    honeypot: 'http://spam-link.ru'
  });

  assert.equal(result.isValid, false);
  assert.ok(result.errors.honeypot);
});

test('validateContactForm: validates email format and message length', () => {
  const result = validateContactForm({
    name: 'B',
    email: 'bad-email-format',
    intent: 'InvalidIntent',
    message: 'Too short'
  });

  assert.equal(result.isValid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.intent);
  assert.ok(result.errors.message);
});

test('ClientRateLimiter: enforces cooldown window', () => {
  const limiter = new ClientRateLimiter(2);
  assert.equal(limiter.canSubmit(), true);

  limiter.recordSubmission();
  assert.equal(limiter.canSubmit(), false);
  assert.ok(limiter.getRemainingSeconds() <= 2);
});

test('hashPasscode and verifyPasscode: hashes with salted SHA-256 and verifies in constant time', () => {
  const hash1 = hashPasscode('my-new-secret-2026');
  assert.ok(hash1.startsWith('sha256:'));
  assert.equal(verifyPasscode('my-new-secret-2026', hash1), true);
  assert.equal(verifyPasscode('6emrulhossain9', hash1), false);
});

test('sanitizeUrl: blocks dangerous XSS schemes and preserves valid URLs', () => {
  assert.equal(sanitizeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>', true), '');
  assert.equal(sanitizeUrl('https://github.com/6emrulhossain9'), 'https://github.com/6emrulhossain9');
  assert.equal(sanitizeUrl('data:application/pdf;base64,JVBERi0=', true), 'data:application/pdf;base64,JVBERi0=');
});
