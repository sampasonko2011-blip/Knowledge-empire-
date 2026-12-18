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


test('independent primary sources remain independent across academies', () => {
  const physics = evidence('Independent experimental measurement');
  physics.sourceId = 'source:physics-measurement';
  physics.sourceFamilyId = 'family:physics-measurement';
  physics.dependsOnSourceIds = [];

  const mathematics = evidence('Independent mathematical derivation');
  mathematics.sourceId = 'source:math-derivation';
  mathematics.sourceFamilyId = 'family:math-derivation';
  mathematics.dependsOnSourceIds = [];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', [physics]),
    result('mathematiques', [mathematics])
  ]);

  assert.equal(report.claims[0].status, 'convergent');
  assert.deepEqual(report.claims[0].evidence.sharedDependencySourceIds, []);
});

test('detects a shared source through a multi-hop dependency chain', () => {
  const direct = evidence('Primary dataset');
  direct.sourceId = 'source:primary';
  direct.sourceFamilyId = 'family:primary';
  direct.dependsOnSourceIds = [];

  const intermediate = evidence('Intermediate synthesis');
  intermediate.sourceId = 'source:intermediate';
  intermediate.sourceFamilyId = 'family:intermediate';
  intermediate.dependsOnSourceIds = ['source:primary'];

  const review = evidence('Final review');
  review.sourceId = 'source:review';
  review.sourceFamilyId = 'family:review';
  review.dependsOnSourceIds = ['source:intermediate'];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', [direct]),
    result('mathematiques', [review, intermediate])
  ]);

  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.deepEqual(
    report.claims[0].evidence.sharedDependencySourceIds,
    ['source:primary']
  );
});
