const INVALID_ATTEMPT_CODES = new Set(['22023']);
const IDEMPOTENCY_CONFLICT = 'idempotency_conflict';

export function mapRhythmAttemptError(error) {
  if (!error) return null;

  if (error.message?.includes(IDEMPOTENCY_CONFLICT)) {
    return {
      status: 409,
      body: { error: IDEMPOTENCY_CONFLICT }
    };
  }

  if (INVALID_ATTEMPT_CODES.has(error.code)) {
    return {
      status: 400,
      body: { error: 'invalid_attempt_payload' }
    };
  }

  return {
    status: 500,
    body: { error: 'attempt_recording_failed' }
  };
}
