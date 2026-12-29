import test from 'node:test';
import assert from 'node:assert/strict';
import { sendRhythmMagicLink } from '../src/utils/rhythmAuth.js';

test('sends a trimmed email and preserves the app callback path', async () => {
  let received;
  const auth = {
    signInWithOtp: async value => {
      received = value;
      return { error: null };
    }
  };
  const result = await sendRhythmMagicLink({
    auth,
    email: '  learner@example.test ',
    location: { origin: 'https://example.test', pathname: '/Knowledge-empire-/' }
  });
  assert.deepEqual(result, { error: null });
  assert.deepEqual(received, {
    email: 'learner@example.test',
    options: { emailRedirectTo: 'https://example.test/Knowledge-empire-/' }
  });
});

test('propagates authentication provider errors without hiding them', async () => {
  const providerError = new Error('provider unavailable');
  await assert.rejects(
    sendRhythmMagicLink({
      auth: { signInWithOtp: async () => { throw providerError; } },
      email: 'learner@example.test',
      location: { origin: 'https://example.test', pathname: '/' }
    }),
    error => error === providerError
  );
});

test('does not send a magic link for an empty email', async () => {
  let called = false;
  await assert.rejects(
    sendRhythmMagicLink({
      auth: { signInWithOtp: async () => { called = true; return { error: null }; } },
      email: '   ',
      location: { origin: 'https://example.test', pathname: '/' }
    }),
    /Email is required/
  );
  assert.equal(called, false);
});
