import test from 'node:test';
import assert from 'node:assert/strict';
import { mapRhythmAttemptError } from '../supabase/functions/rhythm-progress/attemptErrors.js';

test('maps an idempotency payload conflict to HTTP 409', () => {
  assert.deepEqual(
    mapRhythmAttemptError({ message: 'idempotency_conflict', code: '23505' }),
    { status: 409, body: { error: 'idempotency_conflict' } }
  );
});

test('does not expose database details for other RPC failures', () => {
  assert.deepEqual(
    mapRhythmAttemptError({ message: 'permission denied for relation rhythm_attempts', code: '42501' }),
    { status: 500, body: { error: 'attempt_recording_failed' } }
  );
});

test('returns a success status when the RPC has no error', () => {
  assert.deepEqual(mapRhythmAttemptError(null), null);
});

test('does not classify unrelated unique constraint violations as idempotency conflicts', () => {
  assert.deepEqual(
    mapRhythmAttemptError({ message: 'duplicate key violates another unique constraint', code: '23505' }),
    { status: 500, body: { error: 'attempt_recording_failed' } }
  );
});

test('maps unexpected RPC failures to HTTP 500 instead of blaming the request', () => {
  assert.deepEqual(
    mapRhythmAttemptError({ message: 'database connection dropped', code: '08006' }),
    { status: 500, body: { error: 'attempt_recording_failed' } }
  );
});

test('maps invalid database arguments to HTTP 400', () => {
  assert.deepEqual(
    mapRhythmAttemptError({ message: 'invalid_steps', code: '22023' }),
    { status: 400, body: { error: 'invalid_attempt_payload' } }
  );
});
