import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createLearningExperienceSession,
  transitionLearningExperienceSession,
  setLearningExperiencePersistenceStatus
} from '../src/engines/learningExperienceOrchestrator.js';

const experience = {
  schemaVersion: '2.0.0',
  id: 'fractions-experience',
  subjectId: 'mathematiques',
  conceptId: 'fractions',
  title: 'Comprendre les fractions',
  objectives: [{ id: 'obj-1', description: 'Interpréter une fraction', successCriteria: ['Identifier le tout'] }],
  contentBlocks: [{ id: 'block-1', type: 'explanation', version: '1.0.0', content: 'Une fraction décrit des parts égales.' }],
  activities: [{ id: 'activity-1', type: 'retrieval', version: '1.0.0', instructions: 'Sans le cours.', prompt: 'Que représente le dénominateur ?', expectedResponse: 'Le nombre de parts.' }],
  feedback: { version: '1.0.0', successMessage: 'Correct.', misconceptionFeedback: [] },
  evidencePolicy: { version: '1.0.0', completionRequiresAttempt: true, supportedWorkCountsAsIndependent: false },
  relatedConceptIds: []
};

test('starts a valid learner session in Learn without claiming completion or persistence', () => {
  const result = createLearningExperienceSession({
    experience,
    sessionId: 'session-001',
    startedAt: '2026-12-19T10:00:00.000Z'
  });
  assert.equal(result.status, 'active');
  assert.equal(result.session.stage, 'learn');
  assert.equal(result.session.persistenceStatus, 'draft');
  assert.equal(result.session.completed, false);
  assert.deepEqual(result.session.attempts, []);
});

test('rejects an invalid or unsupported experience before creating a session', () => {
  const result = createLearningExperienceSession({
    experience: { ...experience, schemaVersion: '9.0.0' },
    sessionId: 'session-002'
  });
  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('unsupported_learning_experience_schema_version'));
  assert.equal(result.session, null);
});

test('requires an attempt before moving from Learn into feedback or Apply', () => {
  const session = createLearningExperienceSession({ experience, sessionId: 'session-003' }).session;
  const result = transitionLearningExperienceSession({
    session,
    event: 'START_APPLY',
    at: '2026-12-19T10:01:00.000Z'
  });
  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('event_not_allowed_from_current_stage'));
  assert.equal(result.session.stage, 'learn');
});

test('records an attempt and moves Practice to Feedback without treating assisted work as independent', () => {
  const session = createLearningExperienceSession({ experience, sessionId: 'session-004' }).session;
  const practice = transitionLearningExperienceSession({ session, event: 'START_PRACTICE', at: '2026-12-19T10:01:00.000Z' });
  const result = transitionLearningExperienceSession({
    session: practice.session,
    event: 'SUBMIT_ATTEMPT',
    at: '2026-12-19T10:02:00.000Z',
    payload: { response: 'Le nombre de parts égales', assistance: ['hint'], assisted: true }
  });
  assert.equal(result.status, 'accepted');
  assert.equal(result.session.stage, 'feedback');
  assert.equal(result.session.attempts.length, 1);
  assert.equal(result.session.attempts[0].independent, false);
  assert.equal(result.session.evidence.independentAttempt, false);
});

test('requires actionable feedback before moving to Apply', () => {
  const session = createLearningExperienceSession({ experience, sessionId: 'session-005' }).session;
  const practice = transitionLearningExperienceSession({ session, event: 'START_PRACTICE' });
  const attempt = transitionLearningExperienceSession({
    session: practice.session,
    event: 'SUBMIT_ATTEMPT',
    payload: { response: 'parts égales', assistance: [], assisted: false }
  });
  const result = transitionLearningExperienceSession({
    session: attempt.session,
    event: 'CONTINUE_TO_APPLY'
  });
  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('actionable_feedback_required'));
  assert.equal(result.session.stage, 'feedback');
});

test('runs Feedback to Apply to Review to Progress and preserves independent evidence boundaries', () => {
  let session = createLearningExperienceSession({ experience, sessionId: 'session-006' }).session;
  session = transitionLearningExperienceSession({ session, event: 'START_PRACTICE' }).session;
  session = transitionLearningExperienceSession({
    session, event: 'SUBMIT_ATTEMPT',
    payload: { response: 'parts égales', assistance: [], assisted: false }
  }).session;
  session = transitionLearningExperienceSession({
    session, event: 'RECORD_FEEDBACK',
    payload: { message: 'Bonne identification.', nextAction: 'Explique avec un exemple.' }
  }).session;
  session = transitionLearningExperienceSession({ session, event: 'CONTINUE_TO_APPLY' }).session;
  session = transitionLearningExperienceSession({
    session, event: 'COMPLETE_APPLY',
    payload: { artifactRef: 'local-artifact-001', independent: true }
  }).session;
  session = transitionLearningExperienceSession({
    session, event: 'COMPLETE_REVIEW',
    at: '2026-12-19T10:10:00.000Z',
    payload: { outcome: 'reviewed', nextReviewAt: '2026-12-21T10:00:00.000Z' }
  }).session;
  assert.equal(session.stage, 'progress');
  assert.equal(session.completed, true);
  assert.equal(session.evidence.independentAttempt, true);
  assert.equal(session.evidence.independentApplication, true);
  assert.equal(session.progress.nextReviewAt, '2026-12-21T10:00:00.000Z');
});

test('does not claim saved until a save operation is confirmed', () => {
  const session = createLearningExperienceSession({ experience, sessionId: 'session-007' }).session;
  const saving = setLearningExperiencePersistenceStatus(session, 'saving');
  assert.equal(saving.status, 'accepted');
  assert.equal(saving.session.persistenceStatus, 'saving');
  const failed = setLearningExperiencePersistenceStatus(saving.session, 'save_failed');
  assert.equal(failed.session.persistenceStatus, 'save_failed');
  const retrying = setLearningExperiencePersistenceStatus(failed.session, 'saving');
  const saved = setLearningExperiencePersistenceStatus(retrying.session, 'saved');
  assert.equal(saved.session.persistenceStatus, 'saved');
});

test('returns defensive copies so callers cannot mutate a prior session result', () => {
  const session = createLearningExperienceSession({ experience, sessionId: 'session-008' }).session;
  session.attempts.push({ id: 'external-mutation' });
  const next = transitionLearningExperienceSession({
    session: createLearningExperienceSession({ experience, sessionId: 'session-009' }).session,
    event: 'START_PRACTICE'
  });
  assert.deepEqual(next.session.attempts, []);
});
