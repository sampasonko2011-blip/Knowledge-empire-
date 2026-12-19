import test from 'node:test';
import assert from 'node:assert/strict';
import { reconcileAcademyConclusions } from '../src/engines/academyReasoningReconciliation.js';

const result = (academyId, evidence) => ({
  academyId,
  status: 'completed',
  output: {
    claims: [{
      claimId: 'claim:dependency-contract',
      statement: 'Declared source dependencies require an identified declaring source.',
      conclusion: 'valid'
    }]
  },
  evidence: [evidence],
  verification: { passed: true }
});

const evidence = (overrides = {}) => ({
  claimId: 'claim:dependency-contract',
  stance: 'supports',
  relevance: 'direct',
  probativeStrength: 'moderate',
  kind: 'calculation',
  description: 'Dependency contract evidence',
  ...overrides
});

test('rejects non-empty source dependencies when the declaring source identity is missing', () => {
  const invalid = evidence({
    dependsOnSourceIds: ['source:primary-study']
  });

  assert.throws(
    () => reconcileAcademyConclusions([
      result('physique-chimie', invalid)
    ]),
    /invalid_academy_evidence_dependencies:physique-chimie/
  );
});

test('preserves an explicitly empty dependency declaration when source identity is absent', () => {
  const item = evidence({ dependsOnSourceIds: [] });

  const report = reconcileAcademyConclusions([
    result('physique-chimie', item)
  ]);

  assert.equal(
    report.claims[0].evidence.items[0].dependencyDisclosureStatus,
    'declared'
  );
});
