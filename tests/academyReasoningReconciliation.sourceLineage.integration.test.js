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

test('production engine detects unresolved dependencies at the end of a transitive chain', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', [
      evidence('Report depends on an intermediate source', 'source:report', 'family:report', ['source:intermediate']),
      evidence('Intermediate source depends on a missing archive', 'source:intermediate', 'family:intermediate', ['source:missing-archive'])
    ]),
    result('mathematiques', [
      evidence('Independent replication', 'source:replication', 'family:replication', [])
    ])
  ]);
  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.deepEqual(report.claims[0].evidence.unresolvedSourceDependencyIds, ['source:missing-archive']);
  assert.ok(report.claims[0].resolutionReasons.includes('unresolved_source_dependencies'));
});

test('production engine does not resolve a dependency using evidence from a different claim', () => {
  const makeAcademy = (academyId, energySourceId, motionEvidence) => ({
    academyId,
    status: 'completed',
    output: { claims: [
      { claimId: 'claim:energy', statement: 'Energy is conserved.', conclusion: 'conserved' },
      { claimId: 'claim:motion', statement: 'Velocity is constant.', conclusion: 'constant' }
    ] },
    evidence: [
      evidence('Energy report with claim-local dependency', energySourceId, `family:${energySourceId}`, ['source:motion-only']),
      motionEvidence
    ],
    verification: { passed: true }
  });
  const report = reconcileAcademyConclusions([
    makeAcademy(
      'physique-chimie',
      'source:energy-a',
      { ...evidence('Motion-only source', 'source:motion-only', 'family:motion-only', []), claimId: 'claim:motion' }
    ),
    makeAcademy(
      'mathematiques',
      'source:energy-b',
      { ...evidence('Independent motion source', 'source:motion-independent', 'family:motion-independent', []), claimId: 'claim:motion' }
    )
  ]);
  const energy = report.claims.find(({ claimId }) => claimId === 'claim:energy');
  assert.equal(energy.status, 'insufficient_evidence');
  assert.deepEqual(energy.evidence.unresolvedSourceDependencyIds, ['source:motion-only']);
  assert.ok(energy.resolutionReasons.includes('unresolved_source_dependencies'));
});

test('production engine does not mistake a converging acyclic dependency graph for a cycle', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', [
      evidence('Root depends on left and right', 'source:root', 'family:root', ['source:left', 'source:right']),
      evidence('Left also depends on right', 'source:left', 'family:left', ['source:right']),
      evidence('Right is terminal', 'source:right', 'family:right', [])
    ]),
    result('mathematiques', [
      evidence('Independent control source', 'source:control', 'family:control', [])
    ])
  ]);
  assert.equal(report.claims[0].evidence.hasCyclicSourceDependencies, false);
  assert.equal(report.claims[0].status, 'convergent');
});

test('production engine rejects a self-referencing source dependency at input validation', () => {
  assert.throws(
    () => reconcileAcademyConclusions([
      result('physique-chimie', [
        evidence('Source refers to itself as an upstream dependency', 'source:self', 'family:self', ['source:self'])
      ]),
      result('mathematiques', [
        evidence('Independent control source', 'source:control-self-loop', 'family:control-self-loop', [])
      ])
    ]),
    { name: 'TypeError', message: 'invalid_academy_evidence_dependencies:physique-chimie' }
  );
});

test('production engine propagates an invalidated source through multiple dependency levels', () => {
  const finalReport = evidence(
    'Final report depends on intermediate analysis',
    'source:final',
    'family:final',
    ['source:intermediate']
  );
  finalReport.sourceChallenges = [{ sourceId: 'source:root', status: 'invalidated' }];
  const report = reconcileAcademyConclusions([
    result('physique-chimie', [
      finalReport,
      evidence('Intermediate analysis depends on root data', 'source:intermediate', 'family:intermediate', ['source:root'])
    ]),
    result('mathematiques', [
      evidence('Independent replication', 'source:replication-chain', 'family:replication-chain', [])
    ])
  ]);
  assert.deepEqual(report.claims[0].evidence.evidenceAffectedBySourceChallenges, [
    'source:final',
    'source:intermediate'
  ]);
  assert.deepEqual(report.claims[0].evidence.invalidatedSourceIds, ['source:root']);
  assert.equal(report.claims[0].status, 'insufficient_evidence');
});

test('production engine keeps contested upstream sources distinct from invalidated sources', () => {
  const dependent = evidence(
    'Report depends on a contested source',
    'source:dependent-contested',
    'family:dependent-contested',
    ['source:upstream-contested']
  );
  dependent.sourceChallenges = [{ sourceId: 'source:upstream-contested', status: 'contested' }];
  const report = reconcileAcademyConclusions([
    result('physique-chimie', [dependent]),
    result('mathematiques', [
      evidence('Independent replication', 'source:replication-contested', 'family:replication-contested', [])
    ])
  ]);
  assert.deepEqual(report.claims[0].evidence.contestedSourceIds, ['source:upstream-contested']);
  assert.deepEqual(report.claims[0].evidence.invalidatedSourceIds, []);
  assert.deepEqual(report.claims[0].evidence.evidenceAffectedBySourceChallenges, ['source:dependent-contested']);
  assert.equal(report.claims[0].status, 'insufficient_evidence');
});

test('production engine exposes conflicting challenge statuses for the same upstream source', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', [
      {
        ...evidence('Physics report challenges upstream source', 'source:physics-conflict', 'family:physics-conflict', []),
        sourceChallenges: [{ sourceId: 'source:shared-upstream', status: 'contested' }]
      }
    ]),
    result('mathematiques', [
      {
        ...evidence('Math report invalidates the same upstream source', 'source:math-conflict', 'family:math-conflict', []),
        sourceChallenges: [{ sourceId: 'source:shared-upstream', status: 'invalidated' }]
      }
    ])
  ]);
  assert.deepEqual(report.claims[0].evidence.conflictingSourceChallengeIds, ['source:shared-upstream']);
  assert.deepEqual(report.claims[0].evidence.contestedSourceIds, ['source:shared-upstream']);
  assert.deepEqual(report.claims[0].evidence.invalidatedSourceIds, ['source:shared-upstream']);
  assert.ok(report.claims[0].resolutionReasons.includes('conflicting_source_challenge_statuses'));
  assert.equal(report.claims[0].status, 'insufficient_evidence');
});


test('production engine marks the shared source itself as conflicted and propagates uncertainty to dependents', () => {
  const sharedContested = {
    ...evidence('Shared upstream source reported as contested', 'source:shared-upstream', 'family:shared-upstream', []),
    sourceChallenges: [{ sourceId: 'source:shared-upstream', status: 'contested' }]
  };
  const sharedInvalidated = {
    ...evidence('Same upstream source reported as invalidated', 'source:shared-upstream', 'family:shared-upstream', []),
    sourceChallenges: [{ sourceId: 'source:shared-upstream', status: 'invalidated' }]
  };
  const downstream = evidence(
    'Downstream report depends on the disputed upstream source',
    'source:downstream',
    'family:downstream',
    ['source:shared-upstream']
  );
  const report = reconcileAcademyConclusions([
    result('physique-chimie', [sharedContested, downstream]),
    result('mathematiques', [sharedInvalidated])
  ]);
  const sharedItem = report.claims[0].evidence.items.find(({ sourceId }) => sourceId === 'source:shared-upstream');
  const downstreamItem = report.claims[0].evidence.items.find(({ sourceId }) => sourceId === 'source:downstream');
  assert.equal(sharedItem.sourceValidity, 'conflicting_challenge_statuses');
  assert.equal(downstreamItem.sourceValidity, 'affected_by_challenge');
  assert.deepEqual(report.claims[0].evidence.conflictingSourceChallengeIds, ['source:shared-upstream']);
  assert.equal(report.claims[0].status, 'insufficient_evidence');
});
