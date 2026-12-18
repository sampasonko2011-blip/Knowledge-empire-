import test from 'node:test';
import assert from 'node:assert/strict';
import { reconcileAcademyConclusions } from '../src/engines/academyReasoningReconciliation.js';

const result = (academyId, evidence) => ({
  academyId,
  status: 'completed',
  output: { claims: [{
    claimId: 'claim:energy',
    statement: 'The system conserves energy under the stated conditions.',
    conclusion: 'conserved'
  }] },
  evidence,
  verification: { passed: true }
});

const evidence = (description, sourceId, sourceFamilyId, dependsOnSourceIds) => ({
  claimId: 'claim:energy',
  stance: 'supports',
  relevance: 'direct',
  probativeStrength: 'moderate',
  kind: 'calculation',
  description,
  ...(sourceId ? { sourceId } : {}),
  ...(sourceFamilyId ? { sourceFamilyId } : {}),
  ...(dependsOnSourceIds !== undefined ? { dependsOnSourceIds } : {})
});

test('production engine detects a primary source used directly and indirectly', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', [
      evidence('Primary measurement', 'source:primary', 'family:primary', [])
    ]),
    result('mathematiques', [
      evidence('Review derived from primary measurement', 'source:review', 'family:review', ['source:primary'])
    ])
  ]);
  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.deepEqual(report.claims[0].evidence.sharedDependencySourceIds, ['source:primary']);
  assert.ok(report.claims[0].resolutionReasons.includes('independent_source_confirmation_required'));
});

test('production engine does not certify independence when dependency disclosure is missing', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', [
      evidence('Experimental measurement', 'source:physics', 'family:physics')
    ]),
    result('mathematiques', [
      evidence('Mathematical review', 'source:math', 'family:math')
    ])
  ]);
  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.equal(report.claims[0].evidence.unknownDependencyDisclosureItems, 2);
  assert.ok(report.claims[0].resolutionReasons.includes('source_dependency_disclosure_incomplete'));
});
