import test from 'node:test';
import assert from 'node:assert/strict';
import { validateRhythmRequest } from '../supabase/functions/rhythm-progress/validation.js';

test('accepts only the three supported actions', () => {
  assert.deepEqual(validateRhythmRequest({ action: 'progress' }), { valid: true });
  assert.deepEqual(validateRhythmRequest({ action: 'assistance', challenge_id: 'steady-pulse' }), { valid: true });
  assert.deepEqual(validateRhythmRequest({
    action: 'attempt',
    idempotency_key: '550e8400-e29b-41d4-a716-446655440000',
    challenge_id: 'steady-pulse',
    selected_steps: [0, 4, 8, 12]
  }), { valid: true });
  assert.equal(validateRhythmRequest({ action: 'admin' }).valid, false);
});

test('rejects unknown challenges and malformed assistance payloads', () => {
  assert.equal(validateRhythmRequest({ action: 'assistance', challenge_id: 'unknown' }).valid, false);
  assert.equal(validateRhythmRequest({ action: 'assistance' }).valid, false);
  assert.equal(validateRhythmRequest({ action: 'assistance', challenge_id: 'steady-pulse', user_id: 'attacker' }).valid, false);
});

test('rejects malformed attempt identifiers and step arrays', () => {
  const base = {
    action: 'attempt',
    idempotency_key: '550e8400-e29b-41d4-a716-446655440000',
    challenge_id: 'steady-pulse',
    selected_steps: [0, 4, 8, 12]
  };
  for (const patch of [
    { idempotency_key: 'not-a-uuid' },
    { challenge_id: 'unknown' },
    { selected_steps: null },
    { selected_steps: [0, 0] },
    { selected_steps: [-1] },
    { selected_steps: [16] },
    { selected_steps: [null] },
    { selected_steps: Array.from({ length: 17 }, (_, index) => index % 16) },
    { user_id: 'attacker' },
    { assisted: false },
    { evidenceSource: 'server' }
  ]) {
    assert.equal(validateRhythmRequest({ ...base, ...patch }).valid, false, JSON.stringify(patch));
  }
});

import { mapRhythmAttemptError } from '../supabase/functions/rhythm-progress/errors.js';

test('maps idempotency payload conflicts to HTTP 409', () => {
  assert.deepEqual(mapRhythmAttemptError({ message: 'idempotency_conflict' }), {
    status: 409,
    body: { error: 'idempotency_conflict' }
  });
});

test('does not expose database error details for other attempt failures', () => {
  assert.deepEqual(mapRhythmAttemptError({ message: 'internal database detail', code: 'XX000' }), {
    status: 400,
    body: { error: 'attempt_recording_failed' }
  });
});

import { getRhythmCorsHeaders } from '../supabase/functions/rhythm-progress/cors.js';

test('CORS allows only explicitly configured frontend origins', () => {
  const allowed = getRhythmCorsHeaders('https://academy.example', 'https://academy.example,https://preview.example');
  assert.equal(allowed['Access-Control-Allow-Origin'], 'https://academy.example');

  const denied = getRhythmCorsHeaders('https://untrusted.example', 'https://academy.example,https://preview.example');
  assert.equal(Object.hasOwn(denied, 'Access-Control-Allow-Origin'), false);
});

test('CORS does not reflect arbitrary origins when the allowlist is unset', () => {
  const headers = getRhythmCorsHeaders('https://untrusted.example', '');
  assert.equal(Object.hasOwn(headers, 'Access-Control-Allow-Origin'), false);
});

test('CORS responses always vary by Origin, including denied origins', () => {
  const allowed = getRhythmCorsHeaders('https://academy.example', 'https://academy.example');
  const denied = getRhythmCorsHeaders('https://untrusted.example', 'https://academy.example');
  assert.equal(allowed.Vary, 'Origin');
  assert.equal(denied.Vary, 'Origin');
});
