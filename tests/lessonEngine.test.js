import test from 'node:test';
import assert from 'node:assert/strict';
import { createLesson, validateLesson, getLessonProgress } from '../src/engines/lessonEngine.js';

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
