import test from 'node:test';
import assert from 'node:assert/strict';
import { reconcileAcademyConclusions } from '../src/engines/academyReasoningReconciliation.js';

const result = (academyId, evidence) => ({
  academyId,
  status: 'completed',
  output: {
    claims: [{
      claimId: 'claim:energy',
      statement: 'The system conserves energy under the stated conditions.',
      conclusion: 'conserved'
    }]
  },
  evidence,
  verification: { passed: true }
});

const evidence = (description) => ({
  claimId: 'claim:energy',
  stance: 'supports',
  relevance: 'direct',
  probativeStrength: 'moderate',
  kind: 'calculation',
  description
});

test('RED: detects a primary source used directly by one academy and indirectly by another', () => {
  const direct = evidence('Primary dataset measured directly');
  direct.sourceId = 'source:primary-dataset';
  direct.sourceFamilyId = 'family:primary-dataset';
  direct.dependsOnSourceIds = [];

  const review = evidence('Review report derived from the primary dataset');
  review.sourceId = 'source:review-report';
  review.sourceFamilyId = 'family:review-report';
  review.dependsOnSourceIds = ['source:primary-dataset'];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', [direct]),
    result('mathematiques', [review])
  ]);

  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.deepEqual(
    report.claims[0].evidence.sharedDependencySourceIds,
    ['source:primary-dataset']
  );
  assert.ok(report.claims[0].resolutionReasons.includes('independent_source_confirmation_required'));
});
