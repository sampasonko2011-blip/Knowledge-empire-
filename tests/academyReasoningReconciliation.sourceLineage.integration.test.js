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


test('production engine scopes shared lineage to the claim it supports', () => {
  const makeAcademy = (academyId, energySourceId, motionSourceId) => ({
    academyId,
    status: 'completed',
    output: { claims: [
      { claimId: 'claim:energy', statement: 'Energy is conserved.', conclusion: 'conserved' },
      { claimId: 'claim:motion', statement: 'Velocity is constant.', conclusion: 'constant' }
    ] },
    evidence: [
      {
        claimId: 'claim:energy', stance: 'supports', relevance: 'direct',
        probativeStrength: 'moderate', kind: 'measurement',
        description: 'Energy evidence', sourceId: energySourceId,
        sourceFamilyId: 'family:shared-energy', dependsOnSourceIds: []
      },
      {
        claimId: 'claim:motion', stance: 'supports', relevance: 'direct',
        probativeStrength: 'moderate', kind: 'calculation',
        description: 'Motion evidence', sourceId: motionSourceId,
        sourceFamilyId: `family:${motionSourceId}`, dependsOnSourceIds: []
      }
    ],
    verification: { passed: true }
  });
  const report = reconcileAcademyConclusions([
    makeAcademy('physique-chimie', 'source:energy-a', 'source:motion-a'),
    makeAcademy('mathematiques', 'source:energy-b', 'source:motion-b')
  ]);
  const energy = report.claims.find(({ claimId }) => claimId === 'claim:energy');
  const motion = report.claims.find(({ claimId }) => claimId === 'claim:motion');
  assert.equal(energy.status, 'insufficient_evidence');
  assert.ok(energy.resolutionReasons.includes('independent_source_confirmation_required'));
  assert.equal(motion.status, 'convergent');
  assert.deepEqual(motion.evidence.sharedSourceFamilyIds, []);
});

test('production engine detects cyclic source dependencies without recursion failure', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', [
      evidence('Source A depends on B', 'source:a', 'family:a', ['source:b'])
    ]),
    result('mathematiques', [
      evidence('Source B depends on A', 'source:b', 'family:b', ['source:a'])
    ])
  ]);
  assert.equal(report.claims[0].evidence.hasCyclicSourceDependencies, true);
  assert.ok(report.claims[0].resolutionReasons.includes('cyclic_source_dependencies'));
  assert.equal(report.claims[0].status, 'insufficient_evidence');
});


test('production engine handles a long acyclic dependency chain iteratively', () => {
  const chainLength = 2500;
  const chainEvidence = Array.from({ length: chainLength }, (_, index) => {
    const sourceId = `source:chain:${index}`;
    const dependencyId = index + 1 < chainLength ? [`source:chain:${index + 1}`] : [];
    return evidence(
      `Chain evidence ${index}`,
      sourceId,
      `family:chain:${index}`,
      dependencyId
    );
  });
  const report = reconcileAcademyConclusions([
    result('physique-chimie', chainEvidence),
    result('mathematiques', [
      evidence('Independent control source', 'source:independent-control', 'family:independent-control', [])
    ])
  ]);
  assert.equal(report.claims[0].evidence.hasCyclicSourceDependencies, false);
  assert.equal(report.claims[0].status, 'convergent');
});


test('production engine propagates an invalidated upstream source to dependent evidence', () => {
  const dependentEvidence = evidence(
    'Final report derived from challenged upstream data',
    'source:final-report',
    'family:final-report',
    ['source:upstream-data']
  );
  dependentEvidence.sourceChallenges = [
    { sourceId: 'source:upstream-data', status: 'invalidated' }
  ];
  const report = reconcileAcademyConclusions([
    result('physique-chimie', [dependentEvidence]),
    result('mathematiques', [
      evidence('Independent replication', 'source:replication', 'family:replication', [])
    ])
  ]);
  assert.deepEqual(report.claims[0].evidence.invalidatedSourceIds, ['source:upstream-data']);
  assert.deepEqual(report.claims[0].evidence.evidenceAffectedBySourceChallenges, ['source:final-report']);
  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.ok(report.claims[0].resolutionReasons.includes('upstream_source_challenged'));
});

test('production engine does not treat a missing dependency target as resolved provenance', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', [
      evidence('Report derived from an unavailable source', 'source:report', 'family:report', ['source:missing'])
    ]),
    result('mathematiques', [
      evidence('Independent replication', 'source:replication', 'family:replication', [])
    ])
  ]);
  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.ok(report.claims[0].resolutionReasons.includes('unresolved_source_dependencies'));
});
