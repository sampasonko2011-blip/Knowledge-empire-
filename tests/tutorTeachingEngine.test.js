import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTutorTeachingPlan } from '../src/engines/tutorTeachingEngine.js';

const lesson = {
  id: 'fractions',
  subjectId: 'mathematiques',
  conceptId: 'fractions',
  title: 'Comprendre les fractions',
  explanation: 'Une fraction représente une ou plusieurs parts égales d’un tout.',
  objectives: ['Identifier le numérateur et le dénominateur.'],
  workedExamples: [{ prompt: 'Une pizza est partagée en quatre parts égales et deux sont prises.', solution: '2/4 = 1/2.', reasoning: 'Le dénominateur indique le nombre de parts égales ; le numérateur compte les parts prises.' }],
  checksForUnderstanding: [{ prompt: 'Que signifie le dénominateur ?', expectedResponse: 'Le nombre de parts égales du tout.' }],
  commonMistakes: ['Inverser numérateur et dénominateur.'],
  cognitiveTags: ['reasoning', 'visual_perception']
};

test('builds a grounded multi-level explanation and visual storyboard from authored lesson content', () => {
  const plan = buildTutorTeachingPlan({ lesson });
  assert.equal(plan.status, 'ready');
  assert.ok(plan.explanations.intuitive.length > 20);
  assert.ok(plan.explanations.stepByStep.includes(lesson.workedExamples[0].reasoning));
  assert.equal(plan.visual.type, 'concept_diagram');
  assert.equal(plan.storyboard.frames.length, 4);
  assert.equal(plan.simulation.status, 'not_available');
  assert.equal(plan.masteryDecision, 'not_assessed');
});

test('adapts explanation strategy only from repeated independent cognitive evidence', () => {
  const observations = ['s1','s2','s3'].map((sessionId, i) => ({
    dimension: 'working_memory', score: 2 + i * 0.2, support: 'independent', sessionId
  }));
  const plan = buildTutorTeachingPlan({ lesson, observations });
  assert.ok(plan.adaptations.includes('chunked_explanation'));
  assert.equal(plan.personalization.confidence, 'moderate');
});

test('does not infer a learner weakness from sparse or assisted observations', () => {
  const observations = [{ dimension: 'working_memory', score: 1, support: 'assisted', sessionId: 's1' }];
  const plan = buildTutorTeachingPlan({ lesson, observations });
  assert.deepEqual(plan.adaptations, ['standard_explanation']);
  assert.equal(plan.personalization.status, 'insufficient_evidence');
});

test('uses authored simulation data when available and never fabricates a video asset', () => {
  const withSimulation = { ...lesson, simulation: { kind: 'fraction_model', variables: ['whole', 'parts', 'selected'] } };
  const plan = buildTutorTeachingPlan({ lesson: withSimulation });
  assert.equal(plan.simulation.status, 'available');
  assert.deepEqual(plan.simulation.variables, ['whole', 'parts', 'selected']);
  assert.equal(plan.storyboard.mediaType, 'sequence');
  assert.equal(plan.videoAsset, null);
});

test('returns a safe empty plan for invalid or missing lesson content', () => {
  const plan = buildTutorTeachingPlan({});
  assert.equal(plan.status, 'unavailable');
  assert.equal(plan.masteryDecision, 'not_assessed');
});
