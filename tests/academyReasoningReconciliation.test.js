import test from 'node:test';
import assert from 'node:assert/strict';
import { reconcileAcademyConclusions } from '../src/engines/academyReasoningReconciliation.js';

const result = (academyId, conclusion, evidence = []) => ({
  academyId,
  status: 'completed',
  output: {
    claims: [{
      claimId: 'claim:energy',
      statement: 'The system conserves energy under the stated conditions.',
      conclusion
    }]
  },
  evidence,
  verification: { passed: true }
});

const evidence = (description, stance = 'supports') => ({
  claimId: 'claim:energy',
  stance,
  relevance: 'direct',
  probativeStrength: 'moderate',
  kind: 'calculation',
  description
});

test('marks aligned academy conclusions as convergent without inventing extra certainty', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [evidence('Independent energy balance')]),
    result('mathematiques', 'conserved', [evidence('Algebraic derivation')])
  ]);

  assert.equal(report.status, 'convergent');
  assert.equal(report.claims[0].status, 'convergent');
  assert.equal(new Set(report.claims[0].positions.map(({ conclusion }) => conclusion)).size, 1);
  assert.equal(report.claims[0].positions.length, 2);
  assert.equal(report.claims[0].selectedConclusion, 'conserved');
  assert.equal(report.claims[0].evidence.supportingAcademies, 2);
});

test('preserves divergent conclusions and never selects a winner by academy count alone', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [evidence('Energy balance')]),
    result('mathematiques', 'not-conserved', [evidence('Counterexample calculation')])
  ]);

  assert.equal(report.status, 'disputed');
  assert.equal(report.claims[0].status, 'disputed');
  assert.equal(report.claims[0].selectedConclusion, null);
  assert.equal(report.claims[0].positions.length, 2);
  assert.ok(report.claims[0].resolutionRequired);
});

test('reports probative strength separately from relevance and keeps unassessed strength explicit', () => {
  const strong = evidence('Directly relevant controlled measurement', 'supports');
  strong.probativeStrength = 'strong';
  const limited = evidence('Directly relevant but narrowly scoped observation', 'supports');
  limited.probativeStrength = 'limited';
  const unassessed = evidence('Directly relevant evidence awaiting appraisal', 'supports');
  delete unassessed.probativeStrength;

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [strong, limited]),
    result('mathematiques', 'conserved', [unassessed])
  ]);

  assert.equal(report.claims[0].evidence.items[0].relevanceStatus, 'direct');
  assert.equal(report.claims[0].evidence.items[0].probativeStrengthStatus, 'strong');
  assert.deepEqual(report.claims[0].evidence.probativeStrengthCounts, {
    strong: 1,
    moderate: 0,
    limited: 1,
    unassessed: 1
  });
  assert.ok(report.claims[0].resolutionReasons.includes('evidence_probative_strength_unassessed'));
  assert.equal(report.claims[0].status, 'insufficient_evidence');
});

test('rejects unsupported probative strength labels', () => {
  const invalid = evidence('Evidence with invalid strength');
  invalid.probativeStrength = 'certain';

  assert.throws(() => reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [invalid])
  ]), /invalid_academy_evidence:physique-chimie/);
});

test('does not count off-topic favorable evidence as support for a claim', () => {
  const unrelated = evidence('An unrelated methodological note', 'supports');
  unrelated.relevance = 'off_topic';

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [
      evidence('Direct energy balance', 'supports')
    ]),
    result('mathematiques', 'conserved', [unrelated])
  ]);

  assert.equal(report.status, 'unresolved');
  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.equal(report.claims[0].selectedConclusion, null);
  assert.equal(report.claims[0].evidence.supportingAcademies, 1);
  assert.equal(report.claims[0].evidence.offTopicEvidenceItems, 1);
  assert.ok(report.claims[0].resolutionReasons.includes('off_topic_evidence_excluded'));
});

test('does not silently treat missing relevance assessment as direct support', () => {
  const unassessed = evidence('Evidence awaiting relevance review', 'supports');
  delete unassessed.relevance;

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [
      evidence('Direct energy balance', 'supports')
    ]),
    result('mathematiques', 'conserved', [unassessed])
  ]);

  assert.equal(report.status, 'unresolved');
  assert.equal(report.claims[0].evidence.supportingAcademies, 1);
  assert.equal(report.claims[0].evidence.unassessedRelevanceItems, 1);
  assert.ok(report.claims[0].resolutionReasons.includes('evidence_relevance_unassessed'));
});

test('requires positive supporting evidence from every academy position', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [
      evidence('Relevant energy balance', 'supports')
    ]),
    result('mathematiques', 'conserved', [
      evidence('Unrelated methodological note', 'qualifies')
    ])
  ]);

  assert.equal(report.status, 'unresolved');
  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.equal(report.claims[0].selectedConclusion, null);
  assert.equal(report.claims[0].evidence.supportingAcademies, 1);
  assert.ok(report.claims[0].resolutionReasons.includes(
    'supporting_evidence_missing_for_one_or_more_positions'
  ));
});

test('does not declare convergence when all linked evidence refutes the shared conclusion', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [
      evidence('Counter-observation A', 'refutes')
    ]),
    result('mathematiques', 'conserved', [
      evidence('Counter-calculation B', 'refutes')
    ])
  ]);

  assert.equal(report.status, 'unresolved');
  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.equal(report.claims[0].selectedConclusion, null);
  assert.equal(report.claims[0].evidence.supportingAcademies, 0);
  assert.equal(report.claims[0].evidence.refutingAcademies, 2);
  assert.ok(report.claims[0].resolutionReasons.includes('supporting_evidence_required'));
});

test('marks a claim unresolved when its positions have no linked evidence', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [])
  ]);

  assert.equal(report.status, 'unresolved');
  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.equal(report.claims[0].selectedConclusion, null);
});

test('rejects results that are not completed and independently verified', () => {
  const invalid = result('mathematiques', 'conserved', [evidence('Proof')]);
  invalid.verification.passed = false;

  assert.throws(
    () => reconcileAcademyConclusions([invalid]),
    /unverified_academy_result:mathematiques/
  );
});

test('rejects malformed or unlinked evidence instead of counting it', () => {
  const invalid = result('physique-chimie', 'conserved', [{
    claimId: 'claim:other',
    stance: 'supports',
    kind: 'calculation',
    description: 'Evidence for a different claim'
  }]);

  assert.throws(
    () => reconcileAcademyConclusions([invalid]),
    /evidence_claim_not_found:physique-chimie:claim:other/
  );
});

test('returns a stable empty report for no academy results', () => {
  assert.deepEqual(reconcileAcademyConclusions([]), {
    status: 'unresolved',
    claims: [],
    participatingAcademies: 0,
    limitations: ['no_academy_results_supplied']
  });
});

test('does not label a single academy opinion as cross-academy convergence', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [evidence('Energy balance')])
  ]);

  assert.equal(report.status, 'unresolved');
  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.equal(report.claims[0].selectedConclusion, null);
  assert.ok(report.claims[0].resolutionRequired);
});

test('exposes supporting, refuting and qualifying evidence separately', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [
      evidence('Energy balance', 'supports'),
      evidence('Measurement uncertainty', 'qualifies')
    ]),
    result('mathematiques', 'conserved', [
      evidence('Independent derivation', 'supports')
    ])
  ]);

  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.equal(report.claims[0].selectedConclusion, null);
  assert.equal(report.claims[0].evidence.supportingAcademies, 2);
  assert.equal(report.claims[0].evidence.qualifyingAcademies, 1);
  assert.equal(report.claims[0].evidence.refutingAcademies, 0);
  assert.ok(report.claims[0].resolutionReasons.includes('qualifying_evidence_present'));
});

test('does not let multiple limited supports outvote one strong refutation', () => {
  const strongRefutation = evidence('Controlled counter-measurement', 'refutes');
  strongRefutation.probativeStrength = 'strong';
  const limitedSupports = [
    evidence('Limited supporting observation A'),
    evidence('Limited supporting observation B'),
    evidence('Limited supporting observation C')
  ];
  for (const item of limitedSupports) item.probativeStrength = 'limited';

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [
      ...limitedSupports,
      strongRefutation
    ]),
    result('mathematiques', 'conserved', [
      evidence('Independent limited derivation')
    ])
  ]);

  assert.equal(report.status, 'unresolved');
  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.equal(report.claims[0].selectedConclusion, null);
  assert.equal(report.claims[0].evidence.probativeStrengthCounts.strong, 1);
  assert.equal(report.claims[0].evidence.probativeStrengthCounts.limited, 3);
  assert.equal(report.claims[0].evidence.refutingAcademies, 1);
  assert.ok(report.claims[0].resolutionReasons.includes('refuting_evidence_present'));
});

test('does not treat refuting evidence as erased by a larger number of supporting items', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [
      evidence('First calculation', 'supports'),
      evidence('Second calculation', 'supports'),
      evidence('Counter-observation', 'refutes')
    ]),
    result('mathematiques', 'conserved', [
      evidence('Independent derivation', 'supports')
    ])
  ]);

  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.equal(report.claims[0].selectedConclusion, null);
  assert.equal(report.claims[0].evidence.supportingAcademies, 2);
  assert.equal(report.claims[0].evidence.refutingAcademies, 1);
  assert.ok(report.claims[0].resolutionReasons.includes('refuting_evidence_present'));
});


test('rejects duplicate academy results instead of double-counting one discipline', () => {
  assert.throws(
    () => reconcileAcademyConclusions([
      result('physique-chimie', 'conserved', [evidence('First result')]),
      result('physique-chimie', 'conserved', [evidence('Second result')])
    ]),
    /duplicate_academy_result:physique-chimie/
  );
});

test('rejects a shared claim identifier when academies describe different statements', () => {
  const second = result('mathematiques', 'conserved', [evidence('Independent derivation')]);
  second.output.claims[0].statement = 'A different claim disguised with the same identifier.';

  assert.throws(
    () => reconcileAcademyConclusions([
      result('physique-chimie', 'conserved', [evidence('Energy balance')]),
      second
    ]),
    /claim_statement_mismatch:claim:energy/
  );
});

test('rejects duplicate claim identifiers inside one academy result', () => {
  const invalid = result('physique-chimie', 'conserved', [evidence('Energy balance')]);
  invalid.output.claims.push({ ...invalid.output.claims[0] });

  assert.throws(
    () => reconcileAcademyConclusions([invalid]),
    /duplicate_academy_claim:physique-chimie:claim:energy/
  );
});


test('rejects duplicate evidence entries within one academy result', () => {
  const duplicate = evidence('Same calculation repeated');
  assert.throws(
    () => reconcileAcademyConclusions([
      result('physique-chimie', 'conserved', [duplicate, { ...duplicate }])
    ]),
    /duplicate_academy_evidence:physique-chimie:claim:energy/
  );
});

test('rejects evidence entries with an invalid stance or blank provenance fields', () => {
  const invalid = result('physique-chimie', 'conserved', [
    { claimId: 'claim:energy', stance: 'maybe', kind: ' ', description: 'Evidence' }
  ]);
  assert.throws(
    () => reconcileAcademyConclusions([invalid]),
    /invalid_academy_evidence:physique-chimie/
  );
});

test('keeps an academy with no structured claims unresolved rather than inventing a claim', () => {
  const empty = result('physique-chimie', 'conserved', []);
  empty.output.claims = [];
  const report = reconcileAcademyConclusions([empty]);
  assert.equal(report.status, 'unresolved');
  assert.deepEqual(report.claims, []);
  assert.equal(report.participatingAcademies, 1);
});


test('does not treat the same evidence source reused by two academies as independent confirmation', () => {
  const first = evidence('Shared textbook calculation');
  const second = evidence('Shared textbook calculation');
  first.sourceId = 'source:shared-textbook-page-12';
  second.sourceId = 'source:shared-textbook-page-12';

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [first]),
    result('mathematiques', 'conserved', [second])
  ]);

  assert.equal(report.status, 'unresolved');
  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.equal(report.claims[0].selectedConclusion, null);
  assert.ok(report.claims[0].resolutionReasons.includes('independent_source_confirmation_required'));
});


test('does not treat distinct documents from one shared origin as independent sources', () => {
  const first = evidence('Derivative calculation from report A');
  const second = evidence('Derivative calculation from report B');
  first.sourceId = 'document:report-a';
  second.sourceId = 'document:report-b';
  first.sourceFamilyId = 'origin:single-dataset';
  second.sourceFamilyId = 'origin:single-dataset';

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [first]),
    result('mathematiques', 'conserved', [second])
  ]);

  assert.equal(report.status, 'unresolved');
  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.ok(report.claims[0].resolutionReasons.includes('independent_source_confirmation_required'));
  assert.deepEqual(report.claims[0].evidence.sharedSourceFamilyIds, ['origin:single-dataset']);
});

test('rejects blank evidence source-family identifiers', () => {
  const item = evidence('Evidence with malformed provenance');
  item.sourceFamilyId = '   ';
  assert.throws(
    () => reconcileAcademyConclusions([
      result('physique-chimie', 'conserved', [item])
    ]),
    /invalid_academy_evidence_source_family_id:physique-chimie/
  );
});


test('marks source independence as unknown when evidence has no provenance identifiers', () => {
  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [evidence('Energy balance')]),
    result('mathematiques', 'conserved', [evidence('Algebraic derivation')])
  ]);

  assert.equal(report.claims[0].status, 'convergent');
  assert.equal(report.claims[0].evidence.provenanceStatus, 'unknown');
  assert.equal(report.claims[0].evidence.unattributedEvidenceItems, 2);
  assert.ok(!report.claims[0].resolutionReasons.includes('independent_source_confirmation_required'));
  assert.ok(report.limitations.includes('source_independence_is_not_verified_without_provenance'));
});

test('marks partially supplied provenance without treating missing identifiers as independent sources', () => {
  const first = evidence('Traceable derivation');
  first.sourceId = 'document:math-derivation';
  const second = evidence('Unattributed derivation');

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [first]),
    result('mathematiques', 'conserved', [second])
  ]);

  assert.equal(report.claims[0].evidence.provenanceStatus, 'partial');
  assert.equal(report.claims[0].evidence.unattributedEvidenceItems, 1);
});


test('rejects source identifiers with surrounding whitespace instead of creating provenance aliases', () => {
  const item = evidence('Traceable evidence');
  item.sourceId = ' source:shared ';
  assert.throws(
    () => reconcileAcademyConclusions([
      result('physique-chimie', 'conserved', [item])
    ]),
    /invalid_academy_evidence_source_id:physique-chimie/
  );
});

test('rejects source-family identifiers with surrounding whitespace', () => {
  const item = evidence('Traceable evidence');
  item.sourceFamilyId = ' origin:shared ';
  assert.throws(
    () => reconcileAcademyConclusions([
      result('physique-chimie', 'conserved', [item])
    ]),
    /invalid_academy_evidence_source_family_id:physique-chimie/
  );
});


test('rejects academy identifiers with surrounding whitespace instead of creating duplicate identities', () => {
  assert.throws(
    () => reconcileAcademyConclusions([
      result('physique-chimie ', 'conserved', [evidence('Energy balance')])
    ]),
    /academy_result_identity_required/
  );
});

test('rejects claim identifiers with surrounding whitespace', () => {
  const invalid = result('physique-chimie', 'conserved', [evidence('Energy balance')]);
  invalid.output.claims[0].claimId = ' claim:energy';
  invalid.evidence[0].claimId = ' claim:energy';
  assert.throws(
    () => reconcileAcademyConclusions([invalid]),
    /invalid_academy_claim:physique-chimie/
  );
});


test('rejects evidence claim references with surrounding whitespace', () => {
  const invalid = result('physique-chimie', 'conserved', [evidence('Energy balance')]);
  invalid.evidence[0].claimId = ' claim:energy ';
  assert.throws(
    () => reconcileAcademyConclusions([invalid]),
    /invalid_academy_evidence:physique-chimie/
  );
});


test('rejects blank or noncanonical evidence method metadata', () => {
  const invalid = result('physique-chimie', 'conserved', [evidence('Energy balance')]);
  invalid.evidence[0].kind = ' calculation ';
  assert.throws(
    () => reconcileAcademyConclusions([invalid]),
    /invalid_academy_evidence:physique-chimie/
  );
});

test('rejects evidence descriptions with surrounding whitespace rather than treating formatting as evidence quality', () => {
  const invalid = result('physique-chimie', 'conserved', [evidence(' Energy balance ')]);
  assert.throws(
    () => reconcileAcademyConclusions([invalid]),
    /invalid_academy_evidence:physique-chimie/
  );
});


test('keeps same-method evidence distinct when it has distinct declared source identities', () => {
  const first = evidence('Measured energy balance');
  first.sourceId = 'source:lab-a';
  first.sourceFamilyId = 'family:lab-a';
  const second = evidence('Measured energy balance');
  second.sourceId = 'source:lab-b';
  second.sourceFamilyId = 'family:lab-b';
  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [first, second]),
    result('mathematiques', 'conserved', [evidence('Independent derivation')])
  ]);
  assert.equal(report.claims[0].evidence.items.length, 3);
  assert.equal(report.claims[0].evidence.distinctSourceIds, 2);
});

test('rejects one declared source identity mapped to conflicting source families', () => {
  const first = evidence('Primary dataset measurement');
  first.sourceId = 'source:dataset-17';
  first.sourceFamilyId = 'family:dataset-origin-a';
  const second = evidence('Same source cited by another academy');
  second.sourceId = 'source:dataset-17';
  second.sourceFamilyId = 'family:dataset-origin-b';

  assert.throws(
    () => reconcileAcademyConclusions([
      result('physique-chimie', 'conserved', [first]),
      result('mathematiques', 'conserved', [second])
    ]),
    /source_family_identity_mismatch:source:dataset-17/
  );
});

test('marks source identity without source-family ancestry as partial provenance', () => {
  const identifiedDocument = evidence('Measured energy balance');
  identifiedDocument.sourceId = 'source:lab-report-42';

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [identifiedDocument]),
    result('mathematiques', 'conserved', [evidence('Independent algebraic derivation')])
  ]);

  assert.equal(report.claims[0].evidence.provenanceStatus, 'partial');
  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.ok(report.claims[0].resolutionReasons.includes('source_dependency_disclosure_incomplete'));
  assert.ok(report.limitations.includes('source_independence_is_not_verified_without_provenance'));
  assert.ok(report.limitations.includes('source_dependency_disclosure_is_incomplete'));
});

test('does not treat a source family without a source identity as complete provenance', () => {
  const familyOnly = evidence('Published methodological lineage');
  familyOnly.sourceFamilyId = 'family:university-lab';

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [familyOnly]),
    result('mathematiques', 'conserved', [evidence('Independent algebraic derivation')])
  ]);

  assert.equal(report.claims[0].evidence.provenanceStatus, 'partial');
  assert.equal(report.claims[0].status, 'convergent');
  assert.ok(report.limitations.includes('source_independence_is_not_verified_without_provenance'));
});

test('reports source identity and ancestry completeness as separate provenance dimensions', () => {
  const identifiedDocument = evidence('Measured energy balance');
  identifiedDocument.sourceId = 'source:lab-report-42';
  const familyOnly = evidence('Published methodological lineage');
  familyOnly.sourceFamilyId = 'family:university-lab';

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [identifiedDocument]),
    result('mathematiques', 'conserved', [familyOnly])
  ]);

  assert.deepEqual(report.claims[0].evidence.provenanceCompleteness, {
    sourceIdentity: false,
    sourceAncestry: false,
    complete: false
  });
});

test('reports evidence provenance completeness per item without upgrading evidence quality', () => {
  const identified = evidence('Measured energy balance');
  identified.sourceId = 'source:lab-report-42';
  identified.sourceFamilyId = 'family:university-lab';
  identified.dependsOnSourceIds = [];
  const unknown = evidence('Unattributed independent derivation');

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [identified]),
    result('mathematiques', 'conserved', [unknown])
  ]);

  assert.deepEqual(
    report.claims[0].evidence.items.map((item) => item.provenanceStatus),
    ['complete', 'unknown']
  );
  assert.equal(report.claims[0].evidence.provenanceStatus, 'partial');
  assert.equal(report.claims[0].status, 'convergent');
  assert.ok(report.limitations.includes('source_independence_is_not_verified_without_provenance'));
});

test('blocks independent confirmation when different documents share one source family', () => {
  const first = evidence('Energy measurement from report A');
  first.sourceId = 'source:report-a';
  first.sourceFamilyId = 'family:single-lab-dataset';
  const second = evidence('Energy measurement from report B');
  second.sourceId = 'source:report-b';
  second.sourceFamilyId = 'family:single-lab-dataset';

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [first]),
    result('mathematiques', 'conserved', [second])
  ]);

  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.deepEqual(report.claims[0].evidence.sharedSourceFamilyIds, ['family:single-lab-dataset']);
  assert.ok(report.claims[0].resolutionReasons.includes('independent_source_confirmation_required'));
});

test('blocks independent confirmation when distinct documents depend on the same transitive primary source', () => {
  const first = evidence('Independent-looking report A');
  first.sourceId = 'source:report-a';
  first.sourceFamilyId = 'family:report-a';
  first.dependsOnSourceIds = ['source:primary-dataset'];

  const second = evidence('Independent-looking report B');
  second.sourceId = 'source:report-b';
  second.sourceFamilyId = 'family:report-b';
  second.dependsOnSourceIds = ['source:primary-dataset'];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [first]),
    result('mathematiques', 'conserved', [second])
  ]);

  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.deepEqual(
    report.claims[0].evidence.sharedDependencySourceIds,
    ['source:primary-dataset']
  );
  assert.ok(report.claims[0].resolutionReasons.includes('independent_source_confirmation_required'));
});

test('scopes shared source-family dependence to the claim it actually supports', () => {
  const first = result('physique-chimie', 'conserved', [
    { ...evidence('Energy measurement A'), sourceId: 'source:energy-a', sourceFamilyId: 'family:shared-energy' },
    { ...evidence('Motion derivation A'), claimId: 'claim:motion', sourceId: 'source:motion-a', sourceFamilyId: 'family:motion-a', dependsOnSourceIds: [] }
  ]);
  first.output.claims.push({
    claimId: 'claim:motion',
    statement: 'The object maintains constant velocity under the stated conditions.',
    conclusion: 'constant'
  });

  const second = result('mathematiques', 'conserved', [
    { ...evidence('Energy measurement B'), sourceId: 'source:energy-b', sourceFamilyId: 'family:shared-energy' },
    { ...evidence('Motion derivation B'), claimId: 'claim:motion', sourceId: 'source:motion-b', sourceFamilyId: 'family:motion-b', dependsOnSourceIds: [] }
  ]);
  second.output.claims.push({
    claimId: 'claim:motion',
    statement: 'The object maintains constant velocity under the stated conditions.',
    conclusion: 'constant'
  });

  const report = reconcileAcademyConclusions([first, second]);
  const energy = report.claims.find(({ claimId }) => claimId === 'claim:energy');
  const motion = report.claims.find(({ claimId }) => claimId === 'claim:motion');

  assert.equal(energy.status, 'insufficient_evidence');
  assert.deepEqual(energy.evidence.sharedSourceFamilyIds, ['family:shared-energy']);
  assert.equal(motion.status, 'convergent');
  assert.deepEqual(motion.evidence.sharedSourceFamilyIds, []);
});

test('does not mutate caller-owned upstream dependency arrays', () => {
  const dependencies = ['source:primary-study'];
  const item = evidence('Review with upstream dependency');
  item.sourceId = 'source:review-a';
  item.sourceFamilyId = 'family:review-a';
  item.dependsOnSourceIds = dependencies;

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [item])
  ]);

  assert.deepEqual(dependencies, ['source:primary-study']);
  assert.deepEqual(report.claims[0].evidence.items[0].dependsOnSourceIds, ['source:primary-study']);
  assert.notEqual(report.claims[0].evidence.items[0].dependsOnSourceIds, dependencies);
});

test('validates upstream dependency declarations before reconciliation', () => {
  const invalid = evidence('Review with malformed dependency');
  invalid.dependsOnSourceIds = ['source:primary-study', 'source:primary-study'];

  assert.throws(() => reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [invalid])
  ]), /invalid_academy_evidence_dependencies/);
});

test('reports unknown dependency disclosure separately from proven dependence', () => {
  const first = evidence('Evidence with no dependency declaration');
  first.sourceId = 'source:document-a';
  first.sourceFamilyId = 'family:document-a';
  const second = evidence('Evidence with no dependency declaration');
  second.sourceId = 'source:document-b';
  second.sourceFamilyId = 'family:document-b';

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [first]),
    result('mathematiques', 'conserved', [second])
  ]);

  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.equal(report.claims[0].evidence.unknownDependencyDisclosureItems, 2);
  assert.ok(report.claims[0].resolutionReasons.includes('source_dependency_disclosure_incomplete'));
  assert.ok(report.limitations.includes('source_dependency_disclosure_is_incomplete'));
  assert.ok(report.claims[0].evidence.items.every((item) => item.dependencyDisclosureStatus === 'unknown'));
});

test('flags unknown dependency disclosure when source identity exists but family ancestry is missing', () => {
  const partiallyTraced = evidence('Evidence with a known source but missing family ancestry');
  partiallyTraced.sourceId = 'source:partially-traced';
  const independent = evidence('Independent derivation');

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [partiallyTraced]),
    result('mathematiques', 'conserved', [independent])
  ]);

  assert.equal(report.claims[0].evidence.items[0].provenanceStatus, 'partial');
  assert.equal(report.claims[0].evidence.items[0].dependencyDisclosureStatus, 'unknown');
  assert.equal(report.claims[0].evidence.unknownDependencyDisclosureItems, 2);
  assert.ok(report.claims[0].resolutionReasons.includes('source_dependency_disclosure_incomplete'));
  assert.ok(report.limitations.includes('source_dependency_disclosure_is_incomplete'));
});

test('keeps an explicit empty dependency declaration declared when source-family ancestry is partial', () => {
  const partial = evidence('Identified source with explicit empty dependency disclosure');
  partial.sourceId = 'source:partial-explicit-empty';
  partial.dependsOnSourceIds = [];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [partial]),
    result('mathematiques', 'conserved', [evidence('Independent derivation')])
  ]);

  assert.equal(report.claims[0].evidence.items[0].provenanceStatus, 'partial');
  assert.equal(report.claims[0].evidence.items[0].dependencyDisclosureStatus, 'declared');
  assert.equal(report.claims[0].evidence.unknownDependencyDisclosureItems, 1);
  assert.ok(!report.claims[0].resolutionReasons.includes('source_dependency_disclosure_incomplete'));
});

test('does not infer a source dependency disclosure obligation from family ancestry alone', () => {
  const familyOnly = evidence('Evidence with family ancestry but no source identity');
  familyOnly.sourceFamilyId = 'family:ancestry-only';

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [familyOnly]),
    result('mathematiques', 'conserved', [evidence('Independent derivation')])
  ]);

  assert.equal(report.claims[0].evidence.items[0].provenanceStatus, 'partial');
  assert.equal(report.claims[0].evidence.items[0].dependencyDisclosureStatus, 'unknown');
  assert.ok(!report.claims[0].resolutionReasons.includes('source_dependency_disclosure_incomplete'));
  assert.ok(report.limitations.includes('source_independence_is_not_verified_without_provenance'));
});

test('marks an explicitly empty dependency declaration as declared rather than unknown', () => {
  const first = evidence('Evidence with explicit dependency disclosure');
  first.sourceId = 'source:document-a';
  first.sourceFamilyId = 'family:document-a';
  first.dependsOnSourceIds = [];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [first]),
    result('mathematiques', 'conserved', [evidence('Independent derivation')])
  ]);

  assert.equal(report.claims[0].evidence.items[0].dependencyDisclosureStatus, 'declared');
  assert.equal(report.claims[0].evidence.unknownDependencyDisclosureItems, 1);
});

test('flags a declared dependency whose source is absent from the evidence graph', () => {
  const dependent = evidence('Evidence with a declared dependency that cannot be resolved');
  dependent.sourceId = 'source:dependent';
  dependent.dependsOnSourceIds = ['source:missing'];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [dependent]),
    result('mathematiques', 'conserved', [evidence('Independent derivation')])
  ]);

  assert.deepEqual(report.claims[0].evidence.unresolvedSourceDependencyIds, ['source:missing']);
  assert.ok(report.claims[0].resolutionReasons.includes('unresolved_source_dependencies'));
  assert.ok(!report.claims[0].resolutionReasons.includes('source_dependency_disclosure_incomplete'));
});

test('retains a source challenge even when no downstream evidence is known', () => {
  const challenge = evidence('Audit challenges a source with no known dependents', 'qualifies');
  challenge.sourceId = 'source:audit-report';
  challenge.sourceFamilyId = 'family:audit';
  challenge.sourceChallenges = [{ sourceId: 'source:unmapped-primary', status: 'contested' }];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [challenge]),
    result('mathematiques', 'conserved', [evidence('Independent derivation')])
  ]);

  assert.deepEqual(report.claims[0].evidence.contestedSourceIds, ['source:unmapped-primary']);
  assert.deepEqual(report.claims[0].evidence.evidenceAffectedBySourceChallenges, []);
  assert.ok(report.claims[0].resolutionReasons.includes('upstream_source_challenged'));
});

test('preserves conflicting source challenge declarations instead of selecting one as authoritative', () => {
  const contested = evidence('First academy contests the primary source', 'qualifies');
  contested.sourceId = 'source:audit-a';
  contested.sourceFamilyId = 'family:audit-a';
  contested.sourceChallenges = [{ sourceId: 'source:shared-primary', status: 'contested' }];
  const invalidated = evidence('Second academy invalidates the primary source provenance', 'refutes');
  invalidated.sourceId = 'source:audit-b';
  invalidated.sourceFamilyId = 'family:audit-b';
  invalidated.sourceChallenges = [{ sourceId: 'source:shared-primary', status: 'invalidated' }];

  const primary = evidence('Primary source under conflicting audit', 'supports');
  primary.sourceId = 'source:shared-primary';
  primary.sourceFamilyId = 'family:primary';

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [contested, primary]),
    result('mathematiques', 'conserved', [invalidated])
  ]);

  assert.equal(
    report.claims[0].evidence.items.find((item) => item.sourceId === 'source:shared-primary').sourceValidity,
    'conflicting_challenge_statuses'
  );
  assert.deepEqual(report.claims[0].evidence.contestedSourceIds, ['source:shared-primary']);
  assert.deepEqual(report.claims[0].evidence.invalidatedSourceIds, ['source:shared-primary']);
  assert.deepEqual(report.claims[0].evidence.conflictingSourceChallengeIds, ['source:shared-primary']);
  assert.ok(report.claims[0].resolutionReasons.includes('upstream_source_challenged'));
  assert.ok(report.claims[0].resolutionReasons.includes('conflicting_source_challenge_statuses'));
});

test('reports conflicting contested and invalidated declarations for the same source', () => {
  const first = evidence('Audit A contests the source', 'qualifies');
  first.sourceId = 'source:audit-a';
  first.sourceFamilyId = 'family:audit-a';
  first.sourceChallenges = [{ sourceId: 'source:shared-primary', status: 'contested' }];
  const second = evidence('Audit B invalidates the source', 'refutes');
  second.sourceId = 'source:audit-b';
  second.sourceFamilyId = 'family:audit-b';
  second.sourceChallenges = [{ sourceId: 'source:shared-primary', status: 'invalidated' }];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [first]),
    result('mathematiques', 'conserved', [second])
  ]);

  assert.deepEqual(report.claims[0].evidence.conflictingSourceChallengeIds, ['source:shared-primary']);
  assert.ok(report.claims[0].resolutionReasons.includes('conflicting_source_challenge_statuses'));
  assert.deepEqual(report.claims[0].evidence.contestedSourceIds, ['source:shared-primary']);
  assert.deepEqual(report.claims[0].evidence.invalidatedSourceIds, ['source:shared-primary']);
  assert.deepEqual(report.claims[0].evidence.conflictingSourceChallengeIds, ['source:shared-primary']);
});

test('flags evidence that depends on a source reported as contested without declaring it false', () => {
  const downstream = evidence('Review based on primary source');
  downstream.sourceId = 'source:review-a';
  downstream.sourceFamilyId = 'family:review-a';
  downstream.dependsOnSourceIds = ['source:primary-study'];
  const challenge = evidence('Independent audit identifies a limitation in the primary study', 'qualifies');
  challenge.sourceId = 'source:audit-report';
  challenge.sourceFamilyId = 'family:independent-audit';
  challenge.sourceChallenges = [{ sourceId: 'source:primary-study', status: 'contested' }];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [downstream, challenge]),
    result('mathematiques', 'conserved', [evidence('Independent algebraic derivation')])
  ]);

  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.deepEqual(report.claims[0].evidence.contestedSourceIds, ['source:primary-study']);
  assert.deepEqual(report.claims[0].evidence.evidenceAffectedBySourceChallenges, ['source:review-a']);
  assert.ok(report.claims[0].resolutionReasons.includes('upstream_source_challenged'));
  assert.equal(report.claims[0].evidence.items.find((item) => item.sourceId === 'source:review-a').sourceValidity, 'affected_by_challenge');
});

test('propagates invalidated upstream source status through multiple dependency levels without calling downstream evidence false', () => {
  const levelA = evidence('Review A depends on review B');
  levelA.sourceId = 'source:review-a';
  levelA.sourceFamilyId = 'family:review-a';
  levelA.dependsOnSourceIds = ['source:review-b'];
  const levelB = evidence('Review B depends on primary study');
  levelB.sourceId = 'source:review-b';
  levelB.sourceFamilyId = 'family:review-b';
  levelB.dependsOnSourceIds = ['source:primary-study'];
  const challenge = evidence('Audit invalidates the primary dataset provenance', 'qualifies');
  challenge.sourceId = 'source:audit-report';
  challenge.sourceFamilyId = 'family:independent-audit';
  challenge.sourceChallenges = [{ sourceId: 'source:primary-study', status: 'invalidated' }];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [levelA, levelB, challenge]),
    result('mathematiques', 'conserved', [evidence('Independent algebraic derivation')])
  ]);

  assert.deepEqual(report.claims[0].evidence.invalidatedSourceIds, ['source:primary-study']);
  assert.deepEqual(report.claims[0].evidence.evidenceAffectedBySourceChallenges, ['source:review-a', 'source:review-b']);
  assert.equal(report.claims[0].evidence.items.find((item) => item.sourceId === 'source:review-a').sourceValidity, 'affected_by_challenge');
  assert.equal(report.claims[0].evidence.items.find((item) => item.sourceId === 'source:review-b').sourceValidity, 'affected_by_challenge');
});

test('rejects malformed source challenge declarations', () => {
  const invalid = evidence('Malformed source challenge');
  invalid.sourceChallenges = [{ sourceId: 'source:primary-study', status: 'maybe' }];
  assert.throws(() => reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [invalid])
  ]), /invalid_academy_evidence_source_challenges/);
});

test('detects a shared transitive upstream source through an intermediate source', () => {
  const first = evidence('Review A cites source B, which cites source C');
  first.sourceId = 'source:review-a';
  first.sourceFamilyId = 'family:review-a';
  first.dependsOnSourceIds = ['source:review-b'];
  const bridge = evidence('Review B cites primary source C');
  bridge.sourceId = 'source:review-b';
  bridge.sourceFamilyId = 'family:review-b';
  bridge.dependsOnSourceIds = ['source:primary-c'];
  const second = evidence('Review D cites primary source C');
  second.sourceId = 'source:review-d';
  second.sourceFamilyId = 'family:review-d';
  second.dependsOnSourceIds = ['source:primary-c'];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [first, bridge]),
    result('mathematiques', 'conserved', [second])
  ]);

  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.deepEqual(report.claims[0].evidence.sharedDependencySourceIds, ['source:primary-c']);
});

test('detects cycles in declared source dependency graphs', () => {
  const first = evidence('Source A depends on source B');
  first.sourceId = 'source:a';
  first.sourceFamilyId = 'family:a';
  first.dependsOnSourceIds = ['source:b'];
  const second = evidence('Source B depends on source A');
  second.sourceId = 'source:b';
  second.sourceFamilyId = 'family:b';
  second.dependsOnSourceIds = ['source:a'];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [first, second]),
    result('mathematiques', 'conserved', [evidence('Independent derivation')])
  ]);

  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.equal(report.claims[0].evidence.hasCyclicSourceDependencies, true);
  assert.ok(report.claims[0].resolutionReasons.includes('cyclic_source_dependencies'));
});

test('detects indirect dependence when distinct evidence documents cite the same upstream source', () => {
  const first = evidence('Review A reanalyses the primary study');
  first.sourceId = 'source:review-a';
  first.sourceFamilyId = 'family:review-a';
  first.dependsOnSourceIds = ['source:primary-study'];

  const second = evidence('Review B reanalyses the primary study');
  second.sourceId = 'source:review-b';
  second.sourceFamilyId = 'family:review-b';
  second.dependsOnSourceIds = ['source:primary-study'];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [first]),
    result('mathematiques', 'conserved', [second])
  ]);

  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.deepEqual(report.claims[0].evidence.sharedDependencySourceIds, ['source:primary-study']);
  assert.ok(report.claims[0].resolutionReasons.includes('independent_source_confirmation_required'));
});


test('detects a primary source used directly by one academy and indirectly by another', () => {
  const direct = evidence('Primary dataset measured directly');
  direct.sourceId = 'source:primary-dataset';
  direct.sourceFamilyId = 'family:primary-dataset';
  direct.dependsOnSourceIds = [];

  const review = evidence('Review report derived from the primary dataset');
  review.sourceId = 'source:review-report';
  review.sourceFamilyId = 'family:review-report';
  review.dependsOnSourceIds = ['source:primary-dataset'];

  const report = reconcileAcademyConclusions([
    result('physique-chimie', 'conserved', [direct]),
    result('mathematiques', 'conserved', [review])
  ]);

  assert.equal(report.claims[0].status, 'insufficient_evidence');
  assert.deepEqual(
    report.claims[0].evidence.sharedDependencySourceIds,
    ['source:primary-dataset']
  );
  assert.ok(report.claims[0].resolutionReasons.includes('independent_source_confirmation_required'));
});
