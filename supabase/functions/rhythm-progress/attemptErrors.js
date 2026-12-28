export function mapRhythmAttemptError(error) {
  if (!error) return null;

  if (error.message?.includes('idempotency_conflict')) {
    return {
      status: 409,
      body: { error: 'idempotency_conflict' }
    };
  }

  return {
    status: 400,
    body: { error: 'attempt_recording_failed' }
  };
}
