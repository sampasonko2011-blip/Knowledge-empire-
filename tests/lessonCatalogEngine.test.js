import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLessonCatalog, getLessonForConcept } from '../src/engines/lessonCatalogEngine.js';

const graph = { nodes: [
  { id: 'quantitative-intelligence/mathematics/algebra', type: 'concept', prerequisiteIds: [] },
  { id: 'natural-sciences/physics/mechanics', type: 'concept', prerequisiteIds: ['quantitative-intelligence/mathematics/algebra'] }
] };
const lessons = [
  {
    id: 'algebra-foundations', subjectId: 'mathematiques',
    conceptId: 'quantitative-intelligence/mathematics/algebra',
    title: 'Algebra: variables and expressions',
    explanation: 'A variable represents a quantity whose value may be unknown or changing.',
    objectives: ['Distinguish variables, constants and coefficients', 'Translate a verbal relationship into an expression'],
    workedExamples: [{ prompt: 'Three more than twice x', solution: '2x + 3', reasoning: 'Twice x is 2x; three more adds 3.' }],
    checksForUnderstanding: [{ prompt: 'Write five less than y', answer: 'y - 5' }],
    commonMistakes: ['Confusing 2x with x + 2'],
    relatedConceptIds: []
  },
  {
    id: 'mechanics-motion-models', subjectId: 'physique-chimie',
    conceptId: 'natural-sciences/physics/mechanics',
    title: 'Mechanics: describing motion',
    explanation: 'Mechanics models motion and interactions using measurable quantities and stated assumptions.',
    objectives: ['Distinguish position, displacement and elapsed time', 'Interpret a simple constant-velocity model'],
    workedExamples: [{ prompt: 'A point moves from x=2 m to x=8 m', solution: 'Displacement = 6 m', reasoning: 'Final position minus initial position.' }],
    checksForUnderstanding: [{ prompt: 'What is displacement?', answer: 'Change in position' }],
    commonMistakes: ['Confusing distance with displacement'],
    relatedConceptIds: ['quantitative-intelligence/mathematics/algebra']
  }
];

test('validates authored lessons against graph concepts and prerequisites', () => {
  assert.deepEqual(validateLessonCatalog(lessons, graph), { valid: true, errors: [] });
});

test('rejects unknown concepts, duplicate lessons and missing prerequisite lessons', () => {
  const invalid = [...lessons, { ...lessons[1], id: 'duplicate-mechanics' }, { ...lessons[0], id: 'unknown', conceptId: 'missing/concept' }];
  const result = validateLessonCatalog(invalid, graph);
  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('duplicate_lesson_for_concept:natural-sciences/physics/mechanics'));
  assert.ok(result.errors.includes('unknown_lesson_concept:missing/concept'));
});

test('returns a defensive copy and null for unknown concept', () => {
  const lesson = getLessonForConcept(lessons, 'quantitative-intelligence/mathematics/algebra');
  lesson.objectives.push('mutated');
  assert.equal(lessons[0].objectives.length, 2);
  assert.equal(getLessonForConcept(lessons, 'missing'), null);
});
