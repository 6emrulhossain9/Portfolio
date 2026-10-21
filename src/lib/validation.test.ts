import test from 'node:test';
import assert from 'node:assert/strict';
import { validateContactForm, ClientRateLimiter } from './validation.ts';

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
