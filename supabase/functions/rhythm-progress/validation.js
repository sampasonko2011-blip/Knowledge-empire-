const CHALLENGES = new Set([
  'steady-pulse',
  'offbeat-builder',
  'syncopation-shift',
]);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function hasOnlyKeys(value, allowed) {
  return Object.keys(value).every((key) => allowed.has(key));
}

export function validateRhythmRequest(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { valid: false };
  }

  if (body.action === 'progress') {
    return hasOnlyKeys(body, new Set(['action']))
      ? { valid: true }
      : { valid: false };
  }

  if (body.action === 'assistance') {
    const valid = hasOnlyKeys(body, new Set(['action', 'challenge_id']))
      && typeof body.challenge_id === 'string'
      && CHALLENGES.has(body.challenge_id);
    return { valid };
  }

  if (body.action === 'attempt') {
    const steps = body.selected_steps;
    const valid = hasOnlyKeys(body, new Set([
      'action',
      'idempotency_key',
      'challenge_id',
      'selected_steps',
    ]))
      && typeof body.idempotency_key === 'string'
      && UUID.test(body.idempotency_key)
      && typeof body.challenge_id === 'string'
      && CHALLENGES.has(body.challenge_id)
      && Array.isArray(steps)
      && steps.length <= 16
      && steps.every((step) => Number.isInteger(step) && step >= 0 && step < 16)
      && new Set(steps).size === steps.length;
    return { valid };
  }

  return { valid: false };
}
