import test from 'node:test';
import assert from 'node:assert/strict';
import { getLearningStagePresentation } from '../src/engines/learningExperiencePresentation.js';

test('maps each learning stage to clear learner-facing guidance and its allowed next event', () => {
  const expected = {
    learn: ['Découvrir la notion', 'START_PRACTICE'],
    practice: ['Mettre ses acquis à l’épreuve', 'SUBMIT_ATTEMPT'],
    feedback: ['Comprendre le retour', 'RECORD_FEEDBACK'],
    apply: ['Appliquer dans une situation', 'COMPLETE_APPLY'],
    review: ['Faire le point', 'COMPLETE_REVIEW'],
    progress: ['Progression enregistrée', null]
  };

  for (const [stage, [title, nextEvent]] of Object.entries(expected)) {
    const result = getLearningStagePresentation({ stage, status: stage === 'progress' ? 'completed' : 'active' });
    assert.equal(result.status, 'success');
    assert.equal(result.presentation.title, title);
    assert.equal(result.presentation.nextEvent, nextEvent);
  }
});

test('rejects unknown or malformed stages instead of inventing a fallback action', () => {
  for (const session of [null, {}, { stage: 'mastered', status: 'active' }]) {
    const result = getLearningStagePresentation(session);
    assert.equal(result.status, 'rejected');
    assert.equal(result.presentation, null);
    assert.ok(result.errors.length > 0);
  }
});

test('does not offer an action after a completed session', () => {
  const result = getLearningStagePresentation({ stage: 'progress', status: 'completed' });
  assert.equal(result.status, 'success');
  assert.equal(result.presentation.nextEvent, null);
  assert.equal(result.presentation.completed, true);
});

test('rejects an active session incorrectly marked as progress', () => {
  const result = getLearningStagePresentation({ stage: 'progress', status: 'active' });
  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('completed_session_required_for_progress_stage'));
});
