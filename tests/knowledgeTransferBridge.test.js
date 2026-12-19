import test from 'node:test';
import assert from 'node:assert/strict';
import { createKnowledgeTransferRecord } from '../src/engines/knowledgeTransferBridge.js';

const masteredSource = {
  concept_exam: true,
  applied_challenge: true,
  delayed_retention: true
};
const targetEvidence = { applied_challenge: true, delayed_retention: true };

test('creates a pending evidence record without mutating mastery state', () => {
  const result = createKnowledgeTransferRecord({
    sourceConceptId: 'probability',
    targetConceptId: 'game-theory',
    sourceAcademyId: 'mathematiques',
    targetAcademyId: 'economie',
    sourceEvidence: masteredSource,
    targetEvidence,
    independent: true
  });
  assert.equal(result.status, 'pending_review');
  assert.equal(result.transfer.transferred, true);
  assert.equal(result.masteryMutation, null);
});

test('rejects source and target concepts that are identical or lack identifiers', () => {
  const same = createKnowledgeTransferRecord({
    sourceConceptId: 'same',
    targetConceptId: 'same',
    sourceAcademyId: 'mathematiques',
    targetAcademyId: 'economie',
    sourceEvidence: masteredSource,
    targetEvidence,
    independent: true
  });
  assert.equal(same.status, 'rejected');
  assert.ok(same.errors.includes('source_target_concept_must_differ'));

  const missing = createKnowledgeTransferRecord({ sourceEvidence: masteredSource, targetEvidence });
  assert.equal(missing.status, 'rejected');
  assert.ok(missing.errors.includes('missing_concept_or_academy_identifier'));
});

test('does not create a pending review when evidence is incomplete', () => {
  const result = createKnowledgeTransferRecord({
    sourceConceptId: 'probability',
    targetConceptId: 'game-theory',
    sourceAcademyId: 'mathematiques',
    targetAcademyId: 'economie',
    sourceEvidence: { concept_exam: true, applied_challenge: false, delayed_retention: true },
    targetEvidence,
    independent: true
  });
  assert.equal(result.status, 'not_validated');
  assert.equal(result.transfer.transferred, false);
  assert.equal(result.masteryMutation, null);
});

test('returns isolated record data so callers cannot mutate internal evidence', () => {
  const result = createKnowledgeTransferRecord({
    sourceConceptId: 'probability',
    targetConceptId: 'game-theory',
    sourceAcademyId: 'mathematiques',
    targetAcademyId: 'economie',
    sourceEvidence: masteredSource,
    targetEvidence,
    independent: true
  });
  result.record.sourceEvidence.concept_exam = false;
  assert.equal(result.record.sourceEvidence.concept_exam, true);
});


test('rejects a source concept that is absent from its declared academy graph', () => {
  const result = createKnowledgeTransferRecord({
    sourceConceptId: 'unknown-source-concept',
    targetConceptId: 'game-theory',
    sourceAcademyId: 'mathematiques',
    targetAcademyId: 'economie',
    sourceEvidence: masteredSource,
    targetEvidence,
    independent: true
  });

  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('unknown_source_concept:mathematiques:unknown-source-concept'));
  assert.equal(result.record, null);
});

test('rejects a target concept that is absent from its declared academy graph', () => {
  const result = createKnowledgeTransferRecord({
    sourceConceptId: 'probability',
    targetConceptId: 'unknown-target-concept',
    sourceAcademyId: 'mathematiques',
    targetAcademyId: 'economie',
    sourceEvidence: masteredSource,
    targetEvidence,
    independent: true
  });

  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('unknown_target_concept:economie:unknown-target-concept'));
  assert.equal(result.record, null);
});

test('rejects a real concept when it belongs to a different academy than declared', () => {
  const result = createKnowledgeTransferRecord({
    sourceConceptId: 'game-theory',
    targetConceptId: 'probability',
    sourceAcademyId: 'mathematiques',
    targetAcademyId: 'economie',
    sourceEvidence: masteredSource,
    targetEvidence,
    independent: true
  });

  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('unknown_source_concept:mathematiques:game-theory'));
  assert.equal(result.record, null);
});
