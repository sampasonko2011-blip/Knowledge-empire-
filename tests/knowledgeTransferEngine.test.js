import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateTransferEvidence } from '../src/engines/knowledgeTransferEngine.js';

test('does not award transfer when source concept is not mastered', () => {
  const result = evaluateTransferEvidence({
    sourceEvidence: { concept_exam: true, applied_challenge: true, delayed_retention: false },
    targetEvidence: { applied_challenge: true, delayed_retention: true },
    targetContext: 'economics',
    independent: true
  });
  assert.equal(result.transferred, false);
  assert.ok(result.missing.includes('source_mastery'));
});

test('requires a genuinely different target context and independent application', () => {
  const result = evaluateTransferEvidence({
    sourceEvidence: { concept_exam: true, applied_challenge: true, delayed_retention: true },
    targetEvidence: { applied_challenge: true, delayed_retention: true },
    sourceContext: 'mathematics',
    targetContext: 'mathematics',
    independent: false
  });
  assert.equal(result.transferred, false);
  assert.ok(result.missing.includes('different_context'));
  assert.ok(result.missing.includes('independent_application'));
});

test('validates transfer only after source mastery and target evidence', () => {
  const result = evaluateTransferEvidence({
    sourceEvidence: { concept_exam: true, applied_challenge: true, delayed_retention: true },
    targetEvidence: { applied_challenge: true, delayed_retention: true },
    sourceContext: 'mathematics',
    targetContext: 'economics',
    independent: true
  });
  assert.equal(result.transferred, true);
  assert.deepEqual(result.missing, []);
  assert.equal(result.status, 'validated_transfer');
});

test('rejects malformed evidence without throwing', () => {
  const result = evaluateTransferEvidence({ sourceEvidence: null, targetEvidence: 'invalid' });
  assert.equal(result.transferred, false);
  assert.ok(result.errors.length > 0);
});
