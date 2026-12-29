import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAssessmentPaper,
  gradeAssessment
} from '../src/engines/schoolAssessmentEngine.js';

const bank = [
  {
    id: 'q-fraction-mcq',
    subjectId: 'mathematiques',
    conceptId: 'fractions',
    type: 'single_choice',
    prompt: 'Quelle fraction représente une part sur quatre ?',
    options: [{ id: 'a', text: '1/2' }, { id: 'b', text: '1/4' }, { id: 'c', text: '4/1' }],
    answer: 'b',
    points: 4,
    explanation: 'Une part sur quatre parts égales représente 1/4.'
  },
  {
    id: 'q-fraction-short',
    subjectId: 'mathematiques',
    conceptId: 'fractions',
    type: 'short_text',
    prompt: 'Quel est le rôle du dénominateur ?',
    acceptedAnswers: ['le nombre de parts égales', 'nombre de parts égales'],
    points: 4,
    explanation: 'Il indique en combien de parts égales le tout est partagé.'
  },
  {
    id: 'q-fraction-reason',
    subjectId: 'mathematiques',
    conceptId: 'fractions',
    type: 'constructed_response',
    prompt: 'Explique pourquoi 2/4 est équivalent à 1/2.',
    rubric: [{ criterion: 'equivalence', points: 4 }, { criterion: 'reasoning', points: 4 }],
    points: 8,
    explanation: 'Deux parts parmi quatre représentent la moitié du tout.'
  },
  {
    id: 'q-fraction-multi',
    subjectId: 'mathematiques',
    conceptId: 'fractions',
    type: 'multiple_select',
    prompt: 'Sélectionne les fractions équivalentes à 1/2.',
    options: [{ id: 'a', text: '2/4' }, { id: 'b', text: '3/4' }, { id: 'c', text: '4/8' }],
    answer: ['a', 'c'],
    points: 4,
    explanation: '2/4 et 4/8 se simplifient en 1/2.'
  }
];

test('builds a paper only from questions matching the requested subject and concepts', () => {
  const result = buildAssessmentPaper({
    subjectIds: ['mathematiques'],
    conceptIds: ['fractions'],
    questionBank: bank,
    title: 'Contrôle sur les fractions'
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.paper.questions.length, 4);
  assert.equal(result.paper.totalPoints, 20);
  assert.equal(result.paper.scoreScale, '0_to_20');
  assert.ok(result.paper.questions.every((q) => q.subjectId === 'mathematiques' && q.conceptId === 'fractions'));
});

test('rejects invalid questions and does not silently accept malformed answer keys', () => {
  const result = buildAssessmentPaper({
    subjectIds: ['mathematiques'],
    conceptIds: ['fractions'],
    questionBank: [{ ...bank[0], answer: 'missing-option' }]
  });
  assert.equal(result.status, 'invalid_question_bank');
});

test('returns insufficient evidence if no question covers the requested concepts', () => {
  const result = buildAssessmentPaper({
    subjectIds: ['mathematiques'],
    conceptIds: ['equations'],
    questionBank: bank
  });
  assert.equal(result.status, 'insufficient_question_coverage');
});

test('automatically grades objective answers and returns an explained score out of twenty', () => {
  const paper = buildAssessmentPaper({
    subjectIds: ['mathematiques'],
    conceptIds: ['fractions'],
    questionBank: bank.filter((q) => q.type !== 'constructed_response')
  }).paper;
  const result = gradeAssessment({
    paper,
    responses: {
      'q-fraction-mcq': 'b',
      'q-fraction-short': 'Le nombre de parts égales',
      'q-fraction-multi': ['c', 'a']
    }
  });
  assert.equal(result.status, 'graded');
  assert.equal(result.scoreOutOf20, 20);
  assert.equal(result.maxScore, 12); // Raw points possible in this objective-only paper.
  assert.equal(result.pendingManualReview, 0);
  assert.equal(result.items.length, 3);
  assert.ok(result.items.every((item) => typeof item.explanation === 'string'));
});

test('constructed responses require rubric review and are never falsely auto-graded', () => {
  const paper = buildAssessmentPaper({
    subjectIds: ['mathematiques'],
    conceptIds: ['fractions'],
    questionBank: [bank[2]]
  }).paper;
  const result = gradeAssessment({ paper, responses: { 'q-fraction-reason': 'Parce que deux sur quatre égale la moitié.' } });
  assert.equal(result.status, 'pending_review');
  assert.equal(result.scoreOutOf20, null);
  assert.equal(result.pendingManualReview, 1);
  assert.equal(result.items[0].gradingStatus, 'pending_manual_review');
});

test('manual rubric scores are bounded by each criterion and question maximum', () => {
  const paper = buildAssessmentPaper({
    subjectIds: ['mathematiques'],
    conceptIds: ['fractions'],
    questionBank: [bank[2]]
  }).paper;
  const result = gradeAssessment({
    paper,
    responses: { 'q-fraction-reason': 'Explanation' },
    rubricScores: { 'q-fraction-reason': { equivalence: 4, reasoning: 5 } }
  });
  assert.equal(result.status, 'invalid_grading');
});

test('missing responses are recorded as unanswered rather than silently omitted', () => {
  const paper = buildAssessmentPaper({
    subjectIds: ['mathematiques'],
    conceptIds: ['fractions'],
    questionBank: [bank[0]]
  }).paper;
  const result = gradeAssessment({ paper, responses: {} });
  assert.equal(result.status, 'graded');
  assert.equal(result.scoreOutOf20, 0);
  assert.equal(result.items[0].gradingStatus, 'unanswered');
});

test('requires question coverage for every requested concept, not just one matching concept', () => {
  const result = buildAssessmentPaper({
    subjectIds: ['mathematiques'],
    conceptIds: ['fractions', 'equations'],
    questionBank: bank.filter((question) => question.conceptId === 'fractions')
  });
  assert.equal(result.status, 'insufficient_question_coverage');
  assert.deepEqual(result.missingConceptIds, ['equations']);
});

test('normalizes a valid paper with a non-twenty raw total to a score out of twenty', () => {
  const question = { ...bank[0], points: 5 };
  const paper = buildAssessmentPaper({
    subjectIds: ['mathematiques'],
    conceptIds: ['fractions'],
    questionBank: [question]
  }).paper;
  const result = gradeAssessment({ paper, responses: { 'q-fraction-mcq': 'b' } });
  assert.equal(result.status, 'graded');
  assert.equal(result.scoreOutOf20, 20);
  assert.equal(result.earnedPoints, 5);
  assert.equal(result.maxScore, 5);
});

test('rejects duplicate question identifiers within a selected paper', () => {
  const result = buildAssessmentPaper({
    subjectIds: ['mathematiques'],
    conceptIds: ['fractions'],
    questionBank: [bank[0], { ...bank[0], prompt: 'Duplicate' }]
  });
  assert.equal(result.status, 'invalid_question_bank');
  assert.ok(result.errors.some((error) => error.errors.includes('duplicate_question_id')));
});
