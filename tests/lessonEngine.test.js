import test from 'node:test';
import assert from 'node:assert/strict';
import { createLesson, validateLesson, validateLearningExperienceContract, getLessonProgress } from '../src/engines/lessonEngine.js';

const validLesson = {
  id: 'fractions-intro',
  subjectId: 'mathematiques',
  conceptId: 'fractions',
  title: 'Comprendre les fractions',
  objectives: ['Identifier une fraction', 'Interpréter numérateur et dénominateur'],
  explanation: 'Une fraction représente une ou plusieurs parts égales d’un tout.',
  workedExamples: [{ prompt: 'Une pizza est divisée en quatre parts égales. On en prend une.', solution: '1/4', reasoning: 'Une part sur quatre parts égales.' }],
  commonMistakes: ['Confondre numérateur et dénominateur'],
  checksForUnderstanding: [{ question: 'Que signifie le dénominateur ?', answer: 'Le nombre de parts égales du tout.' }],
  relatedConceptIds: ['numbers']
};

test('validates complete structured lessons', () => {
  assert.deepEqual(validateLesson(validLesson), { valid: true, errors: [] });
});

test('rejects lessons missing objectives, explanation or worked examples', () => {
  const result = validateLesson({ ...validLesson, objectives: [], explanation: '', workedExamples: [] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.length >= 3);
});

test('creates lessons with normalized empty optional collections', () => {
  const lesson = createLesson({ ...validLesson, commonMistakes: undefined, relatedConceptIds: undefined });
  assert.deepEqual(lesson.commonMistakes, []);
  assert.deepEqual(lesson.relatedConceptIds, []);
});

test('lesson progress requires understanding checks, not just opening a lesson', () => {
  assert.deepEqual(getLessonProgress({ checks: [{ correct: true }, { correct: false }] }), {
    status: 'evidence_recorded',
    completed: false, correct: 1, total: 2, accuracy: 0.5
  });
  assert.equal(getLessonProgress({ checks: [] }).completed, false);
});

test('empty or malformed check history remains insufficient evidence', () => {
  const result = getLessonProgress({});
  assert.equal(result.status, 'insufficient_evidence');
});


const versionedExperience = {
  schemaVersion: '2.0.0',
  id: 'fractions-experience',
  subjectId: 'mathematiques',
  conceptId: 'fractions',
  title: 'Comprendre les fractions',
  objectives: [{ id: 'obj-1', description: 'Interpréter une fraction', successCriteria: ['Identifier le tout', 'Identifier les parts égales'] }],
  contentBlocks: [
    { id: 'block-1', type: 'explanation', version: '1.0.0', content: 'Une fraction décrit des parts égales.' },
    { id: 'block-2', type: 'worked_example', version: '1.0.0', prompt: 'Une part sur quatre.', solution: '1/4', reasoning: 'Une part parmi quatre parts égales.' }
  ],
  activities: [{
    id: 'activity-1', type: 'retrieval', version: '1.0.0',
    instructions: 'Réponds sans consulter le cours.',
    prompt: 'Que représente le dénominateur ?',
    expectedResponse: 'Le nombre de parts égales.'
  }],
  feedback: {
    version: '1.0.0',
    successMessage: 'La réponse identifie correctement les parts égales.',
    misconceptionFeedback: [{ misconceptionId: 'whole-part-confusion', message: 'Distingue le tout et le nombre de parts.', nextAction: 'Reprends le schéma puis réessaie.' }]
  },
  evidencePolicy: {
    version: '1.0.0',
    completionRequiresAttempt: true,
    supportedWorkCountsAsIndependent: false
  },
  relatedConceptIds: []
};

test('validates the versioned universal learning experience contract', () => {
  assert.deepEqual(validateLearningExperienceContract(versionedExperience), { valid: true, errors: [] });
});

test('rejects versioned experiences with missing objective criteria or unversioned content blocks', () => {
  const invalid = structuredClone(versionedExperience);
  invalid.objectives[0].successCriteria = [];
  invalid.contentBlocks[0].version = '';
  const result = validateLearningExperienceContract(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('objective_success_criteria_required'));
  assert.ok(result.errors.includes('content_block_version_required:block-1'));
});

test('requires actionable misconception feedback and keeps assisted work distinct from independent evidence', () => {
  const invalid = structuredClone(versionedExperience);
  invalid.feedback.misconceptionFeedback[0].nextAction = '';
  invalid.evidencePolicy.supportedWorkCountsAsIndependent = true;
  const result = validateLearningExperienceContract(invalid);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('misconception_next_action_required:whole-part-confusion'));
  assert.ok(result.errors.includes('supported_work_cannot_count_as_independent'));
});

test('rejects unknown schema versions rather than silently interpreting them', () => {
  const result = validateLearningExperienceContract({ ...versionedExperience, schemaVersion: '9.0.0' });
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('unsupported_learning_experience_schema_version'));
});
