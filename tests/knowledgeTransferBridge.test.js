import test from 'node:test';
import assert from 'node:assert/strict';
import { createKnowledgeTransferRecord } from '../src/engines/knowledgeTransferBridge.js';

const makeEvidence = ({
  id, conceptId, context, occurredAt, retention, score = 4,
  administration = {}, priorExposure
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
      rationale: 'A different disciplinary context requires adaptation.',
      reviewedBy: 'reviewer-001'
    }
  },
  artifact: { artifactId: 'artifact-' + id, sha256: 'a'.repeat(64) },
  administration: {
    mode: 'independent', hintsUsed: 0, collaboration: 'none', assistance: [],
    ...administration
  },
  scoring: {
    rubricId: 'transfer-rubric',
    rubricVersion: '1.0.0',
    score,
    maxScore: 4,
    threshold: 3,
    criteria: [{ criterionId: 'application', score, maxScore: 4 }]
  },
  assessor: {
    assessorId: 'assessor-001',
    role: 'human',
    scoredAt: new Date(new Date(occurredAt).getTime() + 60 * 60 * 1000).toISOString()
  },
  ...(retention ? { retention } : {}),
  ...(priorExposure ? { priorExposure } : {})
});

const masteredSource = {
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
      status: 'not_seen', checkedAt: '2026-12-09T09:00:00.000Z',
      basis: 'Versioned learner task exposure history was checked.'
    }
  }),
  delayed_retention: makeEvidence({
    id: 'target-delayed', conceptId: 'game-theory', context: 'economie',
    occurredAt: '2026-12-14T09:00:00.000Z',
    priorExposure: {
      status: 'not_seen', checkedAt: '2026-12-13T09:00:00.000Z',
      basis: 'Versioned learner task exposure history was checked.'
    },
    retention: { anchorEvidenceId: 'target-applied', minimumDelayHours: 72 }
  })
};

const validInput = () => ({
  sourceConceptId: 'probability',
  targetConceptId: 'game-theory',
  sourceAcademyId: 'mathematiques',
  targetAcademyId: 'economie',
  sourceEvidence: structuredClone(masteredSource),
  targetEvidence: structuredClone(targetEvidence),
  independent: true
});

test('creates a pending review record from structured, traceable transfer evidence without mutating mastery', () => {
  const result = createKnowledgeTransferRecord(validInput());
  assert.equal(result.status, 'pending_review');
  assert.equal(result.transfer.transferred, true);
  assert.equal(result.record.reviewStatus, 'pending_review');
  assert.equal(result.masteryMutation, null);
  assert.equal(result.transfer.evidenceSummary.learnerId, 'learner-001');
});

test('rejects source and target concepts that are identical or lack identifiers', () => {
  const input = validInput();
  const same = createKnowledgeTransferRecord({
    ...input, sourceConceptId: 'same', targetConceptId: 'same'
  });
  assert.equal(same.status, 'rejected');
  assert.ok(same.errors.includes('source_target_concept_must_differ'));

  const missing = createKnowledgeTransferRecord({
    sourceEvidence: input.sourceEvidence, targetEvidence: input.targetEvidence
  });
  assert.equal(missing.status, 'rejected');
  assert.ok(missing.errors.includes('missing_concept_or_academy_identifier'));
});

test('does not create a pending review when source evidence is below its rubric threshold', () => {
  const input = validInput();
  input.sourceEvidence.concept_exam.scoring.score = 1;
  input.sourceEvidence.concept_exam.scoring.criteria[0].score = 1;
  const result = createKnowledgeTransferRecord(input);
  assert.equal(result.status, 'not_validated');
  assert.equal(result.record, null);
  assert.equal(result.masteryMutation, null);
});

test('returns isolated evidence so callers cannot mutate internal record data', () => {
  const result = createKnowledgeTransferRecord(validInput());
  result.record.sourceEvidence.concept_exam.scoring.score = 0;
  assert.equal(result.record.sourceEvidence.concept_exam.scoring.score, 4);
});

test('rejects a source concept absent from its declared academy graph', () => {
  const result = createKnowledgeTransferRecord({
    ...validInput(), sourceConceptId: 'unknown-source-concept'
  });
  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('unknown_source_concept:mathematiques:unknown-source-concept'));
  assert.equal(result.record, null);
});

test('rejects a target concept absent from its declared academy graph', () => {
  const result = createKnowledgeTransferRecord({
    ...validInput(), targetConceptId: 'unknown-target-concept'
  });
  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('unknown_target_concept:economie:unknown-target-concept'));
  assert.equal(result.record, null);
});

test('rejects a real concept assigned to the wrong academy', () => {
  const result = createKnowledgeTransferRecord({
    ...validInput(), sourceConceptId: 'game-theory', targetConceptId: 'scarcity'
  });
  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('unknown_source_concept:mathematiques:game-theory'));
  assert.equal(result.record, null);
});
