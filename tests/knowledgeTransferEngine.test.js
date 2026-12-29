import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateTransferEvidence } from '../src/engines/knowledgeTransferEngine.js';

const makeEvidence = ({
  id,
  conceptId,
  context,
  occurredAt,
  score = 4,
  threshold = 3,
  administration = {},
  task = {},
  priorExposure,
  retention,
  artifact = {}
}) => ({
  evidenceId: id,
  learnerId: 'learner-001',
  conceptId,
  occurredAt,
  task: {
    taskId: 'task-' + id,
    version: '1.0.0',
    discipline: context,
    context,
    noveltyAssessment: {
      changedDimensions: ['discipline', 'representation'],
      rationale: 'The receiving task changes the disciplinary setting and requires adaptation.',
      reviewedBy: 'reviewer-001'
    },
    ...task
  },
  artifact: {
    artifactId: 'artifact-' + id,
    sha256: 'a'.repeat(64),
    ...artifact
  },
  administration: {
    mode: 'independent',
    hintsUsed: 0,
    collaboration: 'none',
    assistance: [],
    ...administration
  },
  scoring: {
    rubricId: 'transfer-rubric',
    rubricVersion: '1.0.0',
    score,
    maxScore: 4,
    threshold,
    criteria: [{ criterionId: 'principle-application', score, maxScore: 4 }]
  },
  assessor: {
    assessorId: 'assessor-001',
    role: 'human',
    scoredAt: new Date(new Date(occurredAt).getTime() + 60 * 60 * 1000).toISOString()
  },
  ...(priorExposure ? { priorExposure } : {}),
  ...(retention ? { retention } : {})
});

const createEvidenceBundle = () => {
  const sourceEvidence = {
    concept_exam: makeEvidence({
      id: 'source-exam', conceptId: 'probability', context: 'mathematiques',
      occurredAt: '2026-12-01T09:00:00.000Z'
    }),
    applied_challenge: makeEvidence({
      id: 'source-applied', conceptId: 'probability', context: 'mathematiques',
      occurredAt: '2026-12-02T09:00:00.000Z'
    }),
    delayed_retention: makeEvidence({
      id: 'source-delayed', conceptId: 'probability', context: 'mathematiques',
      occurredAt: '2026-12-06T09:00:00.000Z',
      retention: { anchorEvidenceId: 'source-applied', minimumDelayHours: 72 }
    })
  };

  const targetEvidence = {
    applied_challenge: makeEvidence({
      id: 'target-applied', conceptId: 'game-theory', context: 'economie',
      occurredAt: '2026-12-10T09:00:00.000Z',
      priorExposure: {
        status: 'not_seen',
        checkedAt: '2026-12-09T09:00:00.000Z',
        basis: 'Versioned learner task-exposure history was checked.'
      }
    }),
    delayed_retention: makeEvidence({
      id: 'target-delayed', conceptId: 'game-theory', context: 'economie',
      occurredAt: '2026-12-14T09:00:00.000Z',
      priorExposure: {
        status: 'not_seen',
        checkedAt: '2026-12-13T09:00:00.000Z',
        basis: 'Versioned learner task-exposure history was checked.'
      },
      retention: { anchorEvidenceId: 'target-applied', minimumDelayHours: 72 }
    })
  };

  return { sourceEvidence, targetEvidence };
};

const evaluate = (overrides = {}) => {
  const bundle = createEvidenceBundle();
  return evaluateTransferEvidence({
    ...bundle,
    sourceConceptId: 'probability',
    targetConceptId: 'game-theory',
    sourceContext: 'mathematiques',
    targetContext: 'economie',
    independent: true,
    ...overrides
  });
};

test('validates transfer only from complete, traceable source and target evidence', () => {
  const result = evaluate();
  assert.equal(result.transferred, true);
  assert.deepEqual(result.missing, []);
  assert.deepEqual(result.errors, []);
  assert.equal(result.status, 'validated_transfer');
  assert.equal(result.evidenceSummary.sourceEvidenceCount, 3);
  assert.equal(result.evidenceSummary.targetEvidenceCount, 2);
});

test('rejects legacy boolean flags as insufficient evidence provenance', () => {
  const result = evaluate({
    sourceEvidence: {
      concept_exam: true,
      applied_challenge: true,
      delayed_retention: true
    },
    targetEvidence: {
      applied_challenge: true,
      delayed_retention: true
    }
  });
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('invalid_source_evidence:concept_exam'));
  assert.ok(result.errors.includes('invalid_target_evidence:applied_challenge'));
});

test('rejects evidence that belongs to a different learner', () => {
  const bundle = createEvidenceBundle();
  bundle.targetEvidence.applied_challenge.learnerId = 'learner-999';
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('evidence_learner_mismatch'));
});

test('rejects source or target evidence linked to the wrong canonical concept', () => {
  const bundle = createEvidenceBundle();
  bundle.sourceEvidence.applied_challenge.conceptId = 'fractions';
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('source_evidence_concept_mismatch'));
});

test('rejects evidence without a content hash and versioned task/rubric provenance', () => {
  const bundle = createEvidenceBundle();
  delete bundle.targetEvidence.applied_challenge.artifact.sha256;
  delete bundle.targetEvidence.applied_challenge.task.version;
  delete bundle.targetEvidence.applied_challenge.scoring.rubricVersion;
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('invalid_target_evidence:applied_challenge'));
});

test('rejects target work completed with hints or collaboration when independence is claimed', () => {
  const bundle = createEvidenceBundle();
  bundle.targetEvidence.applied_challenge.administration.hintsUsed = 1;
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('target_evidence_not_independent'));
});

test('rejects target evidence when novelty or prior-exposure review is unknown', () => {
  const bundle = createEvidenceBundle();
  bundle.targetEvidence.applied_challenge.priorExposure.status = 'unknown';
  bundle.targetEvidence.applied_challenge.task.noveltyAssessment.changedDimensions = [];
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('target_task_novelty_not_established'));
});

test('rejects a target score below its versioned rubric threshold', () => {
  const bundle = createEvidenceBundle();
  bundle.targetEvidence.applied_challenge.scoring.score = 1;
  bundle.targetEvidence.applied_challenge.scoring.criteria[0].score = 1;
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('target_evidence_below_threshold'));
});

test('requires delayed retention to satisfy the interval declared by its evidence policy', () => {
  const bundle = createEvidenceBundle();
  bundle.targetEvidence.delayed_retention.occurredAt = '2026-12-11T09:00:00.000Z';
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('target_delayed_retention_interval_not_met'));
});

test('does not infer transfer when source mastery evidence is incomplete', () => {
  const bundle = createEvidenceBundle();
  bundle.sourceEvidence.concept_exam.scoring.score = 1;
  bundle.sourceEvidence.concept_exam.scoring.criteria[0].score = 1;
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.missing.includes('source_mastery'));
});

test('requires target transfer to occur after the source mastery evidence', () => {
  const bundle = createEvidenceBundle();
  bundle.targetEvidence.applied_challenge.occurredAt = '2026-12-04T09:00:00.000Z';
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('target_precedes_source_mastery'));
});


test('rejects criterion scores that do not reconcile with the reported total', () => {
  const bundle = createEvidenceBundle();
  bundle.targetEvidence.applied_challenge.scoring.criteria[0].score = 2;
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('target_evidence_score_reconciliation_failed'));
});

test('rejects duplicate criterion identifiers within a scoring rubric', () => {
  const bundle = createEvidenceBundle();
  bundle.targetEvidence.applied_challenge.scoring.criteria.push({
    criterionId: 'principle-application',
    score: 4,
    maxScore: 4
  });
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('target_evidence_duplicate_criterion_id'));
});

test('rejects duplicate evidence identifiers across the transfer evidence bundle', () => {
  const bundle = createEvidenceBundle();
  bundle.targetEvidence.delayed_retention.evidenceId =
    bundle.targetEvidence.applied_challenge.evidenceId;
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('duplicate_evidence_id'));
});

test('rejects duplicate artifact identifiers across the transfer evidence bundle', () => {
  const bundle = createEvidenceBundle();
  bundle.targetEvidence.delayed_retention.artifact.artifactId =
    bundle.targetEvidence.applied_challenge.artifact.artifactId;
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('duplicate_artifact_id'));
});


test('rejects reused task identifiers across source and target evidence', () => {
  const bundle = createEvidenceBundle();
  bundle.targetEvidence.applied_challenge.task.taskId =
    bundle.sourceEvidence.applied_challenge.task.taskId;
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('duplicate_task_id'));
});

test('rejects source mastery evidence whose exam/application/retention sequence is out of order', () => {
  const bundle = createEvidenceBundle();
  bundle.sourceEvidence.concept_exam.occurredAt = '2026-12-08T09:00:00.000Z';
  const result = evaluate(bundle);
  assert.equal(result.transferred, false);
  assert.ok(result.errors.includes('source_evidence_chronology_invalid'));
});
