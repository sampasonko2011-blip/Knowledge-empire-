import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAcademyArbitrationPlan } from '../src/engines/academyArbitrationPlanner.js';
import { reconcileAcademyConclusions } from '../src/engines/academyReasoningReconciliation.js';

const claim = (status, overrides = {}) => ({
  claimId: 'claim:energy',
  statement: 'Energy is conserved under stated conditions.',
  status,
  positions: [
    { academyId: 'physique-chimie', conclusion: 'conserved' },
    { academyId: 'mathematiques', conclusion: status === 'disputed' ? 'not-conserved' : 'conserved' }
  ],
  selectedConclusion: status === 'convergent' ? 'conserved' : null,
  resolutionRequired: status !== 'convergent',
  resolutionReasons: status === 'disputed' ? [] : ['refuting_evidence_present'],
  evidence: { items: [], supportingAcademies: 1, refutingAcademies: 1, qualifyingAcademies: 0 },
  ...overrides
});

test('routes disputed claims to independent review without selecting a winner', () => {
  const plan = buildAcademyArbitrationPlan({
    status: 'disputed',
    claims: [claim('disputed')],
    participatingAcademies: 2
  });

  assert.equal(plan.status, 'review_required');
  assert.equal(plan.items[0].action, 'independent_adjudication');
  assert.equal(plan.items[0].selectedConclusion, null);
  assert.ok(plan.items[0].requiredChecks.includes('compare_evidence_methods_and_assumptions'));
});

test('routes insufficient evidence to targeted evidence collection', () => {
  const plan = buildAcademyArbitrationPlan({
    status: 'unresolved',
    claims: [claim('insufficient_evidence', {
      resolutionReasons: ['evidence_missing_for_one_or_more_positions']
    })],
    participatingAcademies: 2
  });

  assert.equal(plan.items[0].action, 'collect_missing_evidence');
  assert.ok(plan.items[0].requiredChecks.includes('obtain_evidence_for_each_academy_position'));
  assert.equal(plan.items[0].selectedConclusion, null);
});

test('keeps convergent claims provisional pending domain-specific validation', () => {
  const plan = buildAcademyArbitrationPlan({
    status: 'convergent',
    claims: [claim('convergent')],
    participatingAcademies: 2
  });

  assert.equal(plan.status, 'provisional_validation');
  assert.equal(plan.items[0].action, 'external_domain_validation');
  assert.equal(plan.items[0].selectedConclusion, 'conserved');
});

test('rejects malformed reports and duplicate claim identifiers', () => {
  assert.throws(() => buildAcademyArbitrationPlan(null), /arbitration_report_must_be_object/);
  assert.throws(() => buildAcademyArbitrationPlan({
    status: 'disputed',
    claims: [claim('disputed'), claim('disputed')],
    participatingAcademies: 2
  }), /duplicate_arbitration_claim:claim:energy/);
});

test('returns an explicit no-work plan for a valid empty report', () => {
  assert.deepEqual(buildAcademyArbitrationPlan({
    status: 'unresolved',
    claims: [],
    participatingAcademies: 0
  }), {
    status: 'no_claims_to_arbitrate',
    items: [],
    limitations: ['no_claims_were_supplied']
  });
});

test('rejects convergent claims without a selected conclusion', () => {
  assert.throws(() => buildAcademyArbitrationPlan({
    status: 'convergent',
    claims: [claim('convergent', { selectedConclusion: null })],
    participatingAcademies: 2
  }), /convergent_claim_requires_selected_conclusion:claim:energy/);
});

test('rejects disputed claims that already contain a selected winner', () => {
  assert.throws(() => buildAcademyArbitrationPlan({
    status: 'disputed',
    claims: [claim('disputed', { selectedConclusion: 'conserved' })],
    participatingAcademies: 2
  }), /non_convergent_claim_must_not_select_conclusion:claim:energy/);
});

test('rejects a report-level status that contradicts its claim statuses', () => {
  assert.throws(() => buildAcademyArbitrationPlan({
    status: 'convergent',
    claims: [claim('disputed')],
    participatingAcademies: 2
  }), /arbitration_report_status_mismatch/);
});

test('rejects unknown report-level statuses', () => {
  assert.throws(() => buildAcademyArbitrationPlan({
    status: 'approved',
    claims: [claim('convergent')],
    participatingAcademies: 2
  }), /invalid_arbitration_report_status/);
});

test('rejects empty reports that claim convergence or dispute', () => {
  assert.throws(() => buildAcademyArbitrationPlan({
    status: 'convergent',
    claims: [],
    participatingAcademies: 2
  }), /empty_arbitration_report_must_be_unresolved/);
  assert.throws(() => buildAcademyArbitrationPlan({
    status: 'disputed',
    claims: [],
    participatingAcademies: 2
  }), /empty_arbitration_report_must_be_unresolved/);
});

test('rejects invalid participating academy counts', () => {
  assert.throws(() => buildAcademyArbitrationPlan({
    status: 'unresolved',
    claims: [],
    participatingAcademies: -1
  }), /invalid_participating_academies_count/);
});

test('routes conflicting source validity challenges to independent source adjudication', () => {
  const plan = buildAcademyArbitrationPlan({
    status: 'unresolved',
    claims: [claim('insufficient_evidence', {
      resolutionReasons: ['conflicting_source_challenge_statuses']
    })],
    participatingAcademies: 2
  });

  assert.equal(plan.status, 'review_required');
  assert.equal(plan.items[0].action, 'independent_source_adjudication');
  assert.equal(plan.items[0].selectedConclusion, null);
  assert.ok(plan.items[0].requiredChecks.includes('identify_conflicting_source_validity_assessments'));
  assert.ok(plan.items[0].requiredChecks.includes('compare_challenge_provenance_and_methods'));
  assert.ok(plan.items[0].requiredChecks.includes('reassess_dependent_evidence_after_adjudication'));
});

test('preserves missing-evidence work when source validity also needs independent adjudication', () => {
  const plan = buildAcademyArbitrationPlan({
    status: 'unresolved',
    claims: [claim('insufficient_evidence', {
      resolutionReasons: [
        'conflicting_source_challenge_statuses',
        'evidence_missing_for_one_or_more_positions'
      ]
    })],
    participatingAcademies: 2
  });

  assert.equal(plan.items[0].action, 'independent_source_adjudication');
  assert.ok(plan.items[0].requiredChecks.includes('identify_conflicting_source_validity_assessments'));
  assert.ok(plan.items[0].requiredChecks.includes('obtain_evidence_for_each_academy_position'));
  assert.ok(plan.items[0].requiredChecks.includes('identify_missing_measurements_or_sources'));
  assert.ok(plan.items[0].requiredChecks.includes('reassess_after_evidence_collection'));
});

test('deduplicates repeated source-conflict reasons without dropping evidence checks', () => {
  const plan = buildAcademyArbitrationPlan({
    status: 'unresolved',
    claims: [claim('insufficient_evidence', {
      resolutionReasons: [
        'conflicting_source_challenge_statuses',
        'conflicting_source_challenge_statuses',
        'evidence_missing_for_one_or_more_positions'
      ]
    })],
    participatingAcademies: 2
  });

  const checks = plan.items[0].requiredChecks;
  assert.equal(plan.items[0].action, 'independent_source_adjudication');
  assert.equal(new Set(checks).size, checks.length);
  assert.ok(checks.includes('identify_conflicting_source_validity_assessments'));
  assert.ok(checks.includes('obtain_evidence_for_each_academy_position'));
});

test('keeps independent arbitration plans isolated across multiple claims', () => {
  const plan = buildAcademyArbitrationPlan({
    status: 'unresolved',
    claims: [
      claim('insufficient_evidence', {
        claimId: 'claim:energy',
        resolutionReasons: ['conflicting_source_challenge_statuses']
      }),
      claim('insufficient_evidence', {
        claimId: 'claim:momentum',
        resolutionReasons: ['evidence_missing_for_one_or_more_positions']
      })
    ],
    participatingAcademies: 2
  });

  assert.equal(plan.status, 'review_required');
  assert.equal(plan.items[0].action, 'independent_source_adjudication');
  assert.equal(plan.items[1].action, 'collect_missing_evidence');
  assert.ok(plan.items[0].requiredChecks.includes('identify_conflicting_source_validity_assessments'));
  assert.ok(!plan.items[1].requiredChecks.includes('identify_conflicting_source_validity_assessments'));
});

test('preserves source-validity adjudication checks when academy conclusions are also disputed', () => {
  const plan = buildAcademyArbitrationPlan({
    status: 'disputed',
    claims: [claim('disputed', {
      resolutionReasons: ['conflicting_source_challenge_statuses']
    })],
    participatingAcademies: 2
  });

  const checks = plan.items[0].requiredChecks;
  assert.equal(plan.items[0].action, 'independent_adjudication');
  assert.equal(plan.items[0].selectedConclusion, null);
  assert.ok(checks.includes('compare_evidence_methods_and_assumptions'));
  assert.ok(checks.includes('identify_conflicting_source_validity_assessments'));
  assert.ok(checks.includes('compare_challenge_provenance_and_methods'));
  assert.ok(checks.includes('reassess_dependent_evidence_after_adjudication'));
});


test('integrates conflicting source challenges from reconciliation into disputed arbitration', () => {
  const firstChallenge = {
    claimId: 'claim:energy',
    stance: 'qualifies',
    relevance: 'direct',
    probativeStrength: 'moderate',
    kind: 'audit',
    description: 'First academy contests the shared primary source',
    sourceId: 'source:audit-a',
    sourceFamilyId: 'family:audit-a',
    sourceChallenges: [{ sourceId: 'source:shared-primary', status: 'contested' }]
  };
  const secondChallenge = {
    claimId: 'claim:energy',
    stance: 'refutes',
    relevance: 'direct',
    probativeStrength: 'moderate',
    kind: 'audit',
    description: 'Second academy invalidates the shared primary source',
    sourceId: 'source:audit-b',
    sourceFamilyId: 'family:audit-b',
    sourceChallenges: [{ sourceId: 'source:shared-primary', status: 'invalidated' }]
  };

  const report = reconcileAcademyConclusions([
    {
      academyId: 'physique-chimie',
      status: 'completed',
      output: { claims: [{
        claimId: 'claim:energy',
        statement: 'Energy is conserved under stated conditions.',
        conclusion: 'conserved'
      }] },
      evidence: [firstChallenge],
      verification: { passed: true }
    },
    {
      academyId: 'mathematiques',
      status: 'completed',
      output: { claims: [{
        claimId: 'claim:energy',
        statement: 'Energy is conserved under stated conditions.',
        conclusion: 'not-conserved'
      }] },
      evidence: [secondChallenge],
      verification: { passed: true }
    }
  ]);

  assert.equal(report.status, 'disputed');
  assert.equal(report.claims[0].status, 'disputed');
  assert.ok(report.claims[0].resolutionReasons.includes('conflicting_source_challenge_statuses'));

  const plan = buildAcademyArbitrationPlan(report);
  const checks = plan.items[0].requiredChecks;
  assert.equal(plan.items[0].action, 'independent_adjudication');
  assert.equal(plan.items[0].selectedConclusion, null);
  assert.ok(checks.includes('compare_evidence_methods_and_assumptions'));
  assert.ok(checks.includes('identify_conflicting_source_validity_assessments'));
  assert.ok(checks.includes('compare_challenge_provenance_and_methods'));
  assert.ok(checks.includes('reassess_dependent_evidence_after_adjudication'));
});
