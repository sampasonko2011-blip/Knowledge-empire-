import test from 'node:test';
import assert from 'node:assert/strict';
import { mapRhythmAssistanceError } from '../supabase/functions/rhythm-progress/assistanceErrors.js';

test('maps assistance permission errors without exposing database details', () => {
  assert.deepEqual(
    mapRhythmAssistanceError({ message: 'permission denied for relation rhythm_assistance_marks', code: '42501' }),
    { status: 403, body: { error: 'assistance_forbidden' } }
  );
});

test('maps unexpected assistance RPC failures to a generic server error', () => {
  assert.deepEqual(
    mapRhythmAssistanceError({ message: 'internal database detail', code: 'XX000' }),
    { status: 500, body: { error: 'assistance_mark_failed' } }
  );
});
