import test from 'node:test';
import assert from 'node:assert/strict';
import { fractionsExperience } from '../src/components/LearnerExperience.js';
import {
  createLearningExperienceSession,
  transitionLearningExperienceSession
} from '../src/engines/learningExperienceOrchestrator.js';

const move = (session, event, payload = {}) =>
  transitionLearningExperienceSession({ session, event, payload });

test('fractions fixture satisfies the existing learning experience contract', () => {
  const created = createLearningExperienceSession({
    experience: fractionsExperience,
    sessionId: 'fractions-flow-test'
  });
  assert.equal(created.status, 'active');
  assert.equal(created.session.stage, 'learn');
});

test('hint-assisted practice never becomes independent attempt evidence', () => {
  const created = createLearningExperienceSession({
    experience: fractionsExperience,
    sessionId: 'fractions-assisted-test'
  });
  const practice = move(created.session, 'START_PRACTICE');
  const submitted = move(practice.session, 'SUBMIT_ATTEMPT', {
    response: 'Le tout est partagé en cinq parts égales.',
    assistance: ['hint'],
    assisted: true
  });
  assert.equal(submitted.status, 'accepted');
  assert.equal(submitted.session.attempts[0].assisted, true);
  assert.equal(submitted.session.attempts[0].independent, false);
  assert.equal(submitted.session.evidence.independentAttempt, false);
});

test('the full learner journey requires feedback and records assisted application honestly', () => {
  const created = createLearningExperienceSession({
    experience: fractionsExperience,
    sessionId: 'fractions-full-flow-test'
  });
  const practice = move(created.session, 'START_PRACTICE');
  const attempt = move(practice.session, 'SUBMIT_ATTEMPT', {
    response: 'Le tout est partagé en cinq parts égales.'
  });
  const noFeedback = move(attempt.session, 'CONTINUE_TO_APPLY');
  assert.equal(noFeedback.status, 'rejected');
  assert.equal(noFeedback.errors[0], 'actionable_feedback_required');

  const recorded = move(attempt.session, 'RECORD_FEEDBACK', {
    message: fractionsExperience.feedback.successMessage,
    nextAction: 'Expliquer la différence entre numérateur et dénominateur.'
  });
  const apply = move(recorded.session, 'CONTINUE_TO_APPLY');
  const application = move(apply.session, 'COMPLETE_APPLY', {
    artifactRef: 'Le 8 représente les parts égales et le 3 les parts prises.',
    independent: false
  });
  const review = move(application.session, 'COMPLETE_REVIEW', {
    outcome: 'J’ai distingué le nombre total de parts du nombre de parts prises.'
  });

  assert.equal(review.status, 'accepted');
  assert.equal(review.session.stage, 'progress');
  assert.equal(review.session.completed, true);
  assert.equal(review.session.evidence.independentAttempt, true);
  assert.equal(review.session.evidence.independentApplication, false);
});

test('feedback remains instructional and does not claim that a free-text answer was graded', () => {
  assert.match(fractionsExperience.feedback.successMessage, /compare|vérifie|critère/i);
  assert.doesNotMatch(fractionsExperience.feedback.successMessage, /bonne réponse|réponse correcte|maîtrisé/i);
});
