import test from 'node:test';
import assert from 'node:assert/strict';
import { adjudicateTransferEvidence } from '../src/engines/transferAdjudicationEngine.js';

const makeRating = ({
  assessorId,
  scores = { conceptual_reasoning: 4, application: 3 },
  role = 'assessor',
  conflictOfInterest = false,
  trainingStatus = 'qualified',
  blind = true,
  submittedAt = '2026-12-19T12:00:00.000Z'
} = {}) => ({
  ratingId: 'rating-' + assessorId,
  assessorId,
  role,
  qualificationIds: ['subject-matter', 'rubric-calibration'],
  trainingStatus,
  conflictOfInterest,
  scoredWithoutSeeingOtherRating: blind,
  submittedAt,
  evidenceId: 'evidence-001',
  taskId: 'task-001',
  taskVersion: '2.0.0',
  artifactId: 'artifact-001',
  artifactSha256: 'a'.repeat(64),
  rubricId: 'transfer-rubric',
  rubricVersion: '1.2.0',
  criteria: Object.entries(scores).map(([criterionId, score]) => ({
    criterionId,
    score,
    maxScore: criterionId === 'conceptual_reasoning' ? 4 : 4,
    rationale: 'Observed evidence is linked to the criterion.',
    evidenceRefs: ['artifact-001#section-1']
  }))
});

const policy = {
  policyId: 'transfer-adjudication',
  policyVersion: '1.0.0',
  evidenceId: 'evidence-001',
  taskId: 'task-001',
  taskVersion: '2.0.0',
  artifactId: 'artifact-001',
  artifactSha256: 'a'.repeat(64),
  rubricId: 'transfer-rubric',
  rubricVersion: '1.2.0',
  criterionRules: {
    conceptual_reasoning: { maxScore: 4, maxDisagreement: 1 },
    application: { maxScore: 4, maxDisagreement: 1 }
  },
  agreementResolution: 'mean',
  adjudicationResolution: 'third_assessor_decision'
};

const evaluate = (overrides = {}) => adjudicateTransferEvidence({
  ratings: [
    makeRating({ assessorId: 'assessor-A' }),
    makeRating({ assessorId: 'assessor-B', scores: { conceptual_reasoning: 3, application: 4 } })
  ],
  policy,
  ...overrides
});

test('produces a score-ready result from two qualified independent ratings in agreement', () => {
  const result = evaluate();
  assert.equal(result.status, 'scored_by_agreement');
  assert.equal(result.finalScore.total, 7);
  assert.equal(result.finalScore.maxScore, 8);
  assert.equal(result.finalScore.method, 'mean_of_independent_ratings');
  assert.equal(result.finalScore.certifiesMastery, false);
});

test('keeps both original ratings and rationales in the result', () => {
  const result = evaluate();
  assert.equal(result.originalRatings.length, 2);
  assert.equal(result.originalRatings[0].assessorId, 'assessor-A');
  assert.equal(result.originalRatings[1].assessorId, 'assessor-B');
});

test('routes a material criterion disagreement to a third assessor without producing a score', () => {
  const ratings = [
    makeRating({ assessorId: 'assessor-A', scores: { conceptual_reasoning: 4, application: 4 } }),
    makeRating({ assessorId: 'assessor-B', scores: { conceptual_reasoning: 1, application: 4 } })
  ];
  const result = evaluate({ ratings });
  assert.equal(result.status, 'pending_adjudication');
  assert.equal(result.finalScore, null);
  assert.ok(result.disagreements.some(item => item.criterionId === 'conceptual_reasoning'));
});

test('uses a qualified, disinterested third assessor decision to resolve a material disagreement', () => {
  const ratings = [
    makeRating({ assessorId: 'assessor-A', scores: { conceptual_reasoning: 4, application: 4 } }),
    makeRating({ assessorId: 'assessor-B', scores: { conceptual_reasoning: 1, application: 4 } })
  ];
  const adjudicatorRating = makeRating({
    assessorId: 'assessor-C',
    role: 'adjudicator',
    scores: { conceptual_reasoning: 3, application: 4 },
    submittedAt: '2026-12-19T12:10:00.000Z'
  });
  const result = evaluate({ ratings, adjudicatorRating });
  assert.equal(result.status, 'adjudicated');
  assert.equal(result.finalScore.total, 7);
  assert.equal(result.finalScore.method, 'third_assessor_decision');
  assert.equal(result.finalScore.certifiesMastery, false);
});

test('does not allow one person to submit both initial ratings', () => {
  const ratings = [
    makeRating({ assessorId: 'same-person' }),
    makeRating({ assessorId: 'same-person' })
  ];
  const result = evaluate({ ratings });
  assert.equal(result.status, 'rejected_invalid_ratings');
  assert.ok(result.errors.includes('assessor_identity_not_independent'));
});

test('requires exactly two initial ratings', () => {
  const result = evaluate({ ratings: [makeRating({ assessorId: 'only-one' })] });
  assert.equal(result.status, 'rejected_invalid_ratings');
  assert.ok(result.errors.includes('exactly_two_initial_ratings_required'));
});

test('rejects an initial rating submitted after the other rating was disclosed', () => {
  const ratings = [
    makeRating({ assessorId: 'assessor-A' }),
    makeRating({ assessorId: 'assessor-B', blind: false })
  ];
  const result = evaluate({ ratings });
  assert.equal(result.status, 'rejected_invalid_ratings');
  assert.ok(result.errors.includes('independent_scoring_attestation_missing'));
});

test('rejects an assessor who is not qualified for the rubric', () => {
  const ratings = [
    makeRating({ assessorId: 'assessor-A', trainingStatus: 'unqualified' }),
    makeRating({ assessorId: 'assessor-B' })
  ];
  const result = evaluate({ ratings });
  assert.equal(result.status, 'rejected_invalid_ratings');
  assert.ok(result.errors.includes('assessor_not_qualified'));
});

test('rejects an assessor with a declared conflict of interest', () => {
  const ratings = [
    makeRating({ assessorId: 'assessor-A', conflictOfInterest: true }),
    makeRating({ assessorId: 'assessor-B' })
  ];
  const result = evaluate({ ratings });
  assert.equal(result.status, 'rejected_invalid_ratings');
  assert.ok(result.errors.includes('assessor_conflict_of_interest'));
});

test('rejects ratings linked to different evidence, artifacts, tasks or rubric versions', () => {
  const ratings = [
    makeRating({ assessorId: 'assessor-A' }),
    { ...makeRating({ assessorId: 'assessor-B' }), evidenceId: 'different-evidence' }
  ];
  const result = evaluate({ ratings });
  assert.equal(result.status, 'rejected_invalid_ratings');
  assert.ok(result.errors.includes('rating_evidence_identity_mismatch'));
});

test('rejects duplicate criterion identifiers and missing evidence-linked rationales', () => {
  const ratings = [
    makeRating({ assessorId: 'assessor-A' }),
    makeRating({ assessorId: 'assessor-B' })
  ];
  ratings[0].criteria.push({ ...ratings[0].criteria[0] });
  ratings[1].criteria[0].evidenceRefs = [];
  const result = evaluate({ ratings });
  assert.equal(result.status, 'rejected_invalid_ratings');
  assert.ok(result.errors.includes('duplicate_criterion_id'));
  assert.ok(result.errors.includes('criterion_rationale_or_evidence_missing'));
});

test('requires a third assessor to be distinct from both initial assessors', () => {
  const ratings = [
    makeRating({ assessorId: 'assessor-A', scores: { conceptual_reasoning: 4, application: 4 } }),
    makeRating({ assessorId: 'assessor-B', scores: { conceptual_reasoning: 1, application: 4 } })
  ];
  const adjudicatorRating = makeRating({
    assessorId: 'assessor-A',
    role: 'adjudicator',
    scores: { conceptual_reasoning: 3, application: 4 }
  });
  const result = evaluate({ ratings, adjudicatorRating });
  assert.equal(result.status, 'rejected_invalid_ratings');
  assert.ok(result.errors.includes('adjudicator_must_be_independent'));
});

test('does not accept a third rating when no adjudication was required', () => {
  const result = evaluate({
    adjudicatorRating: makeRating({ assessorId: 'assessor-C', role: 'adjudicator' })
  });
  assert.equal(result.status, 'rejected_invalid_ratings');
  assert.ok(result.errors.includes('unexpected_adjudicator_rating'));
});

test('rejects a third assessor with a conflict of interest', () => {
  const ratings = [
    makeRating({ assessorId: 'assessor-A', scores: { conceptual_reasoning: 4, application: 4 } }),
    makeRating({ assessorId: 'assessor-B', scores: { conceptual_reasoning: 1, application: 4 } })
  ];
  const adjudicatorRating = makeRating({
    assessorId: 'assessor-C',
    role: 'adjudicator',
    conflictOfInterest: true,
    scores: { conceptual_reasoning: 3, application: 4 }
  });
  const result = evaluate({ ratings, adjudicatorRating });
  assert.equal(result.status, 'rejected_invalid_ratings');
  assert.ok(result.errors.includes('assessor_conflict_of_interest'));
});

test('rejects scores outside the versioned rubric criterion range', () => {
  const ratings = [
    makeRating({ assessorId: 'assessor-A' }),
    makeRating({ assessorId: 'assessor-B', scores: { conceptual_reasoning: 5, application: 3 } })
  ];
  const result = evaluate({ ratings });
  assert.equal(result.status, 'rejected_invalid_ratings');
  assert.ok(result.errors.includes('criterion_score_out_of_range'));
});

test('rejects a policy with missing or negative disagreement rules', () => {
  const invalidPolicy = {
    ...policy,
    criterionRules: { ...policy.criterionRules, application: { maxScore: 4, maxDisagreement: -1 } }
  };
  const result = evaluate({ policy: invalidPolicy });
  assert.equal(result.status, 'rejected_invalid_policy');
  assert.ok(result.errors.includes('invalid_criterion_disagreement_rule'));
});


test('rejects duplicate rating identifiers even when assessor identities differ', () => {
  const ratings = [
    makeRating({ assessorId: 'assessor-A' }),
    { ...makeRating({ assessorId: 'assessor-B', scores: { conceptual_reasoning: 3, application: 4 } }), ratingId: 'rating-assessor-A' }
  ];
  const result = evaluate({ ratings });
  assert.equal(result.status, 'rejected_invalid_ratings');
  assert.ok(result.errors.includes('rating_identity_not_unique'));
});

test('requires the third assessor decision to occur after both independent initial ratings', () => {
  const ratings = [
    makeRating({ assessorId: 'assessor-A', scores: { conceptual_reasoning: 4, application: 4 }, submittedAt: '2026-12-19T12:00:00.000Z' }),
    makeRating({ assessorId: 'assessor-B', scores: { conceptual_reasoning: 1, application: 4 }, submittedAt: '2026-12-19T12:05:00.000Z' })
  ];
  const adjudicatorRating = makeRating({
    assessorId: 'assessor-C',
    role: 'adjudicator',
    scores: { conceptual_reasoning: 3, application: 4 },
    submittedAt: '2026-12-19T11:59:00.000Z'
  });
  const result = evaluate({ ratings, adjudicatorRating });
  assert.equal(result.status, 'rejected_invalid_ratings');
  assert.ok(result.errors.includes('adjudicator_timestamp_must_follow_initial_ratings'));
});
