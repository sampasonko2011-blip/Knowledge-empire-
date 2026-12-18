import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAdaptiveLearningPath } from '../src/engines/adaptiveLearningPathEngine.js';

const graph = { nodes: [
  { id: 'math/foundations', type: 'concept', title: 'Math foundations', evidenceStatus: 'lesson_authored', prerequisiteIds: [] },
  { id: 'math/vectors', type: 'concept', title: 'Vectors', evidenceStatus: 'lesson_authored', prerequisiteIds: ['math/foundations'] },
  { id: 'physics/kinematics', type: 'concept', title: 'Kinematics', evidenceStatus: 'lesson_authored', prerequisiteIds: ['math/vectors'] },
  { id: 'biology/cells', type: 'concept', title: 'Cells', evidenceStatus: 'lesson_authored', prerequisiteIds: [] }
] };
const units = graph.nodes.map((node) => ({
  id: node.id + '-unit', conceptId: node.id,
  prerequisiteConceptIds: node.prerequisiteIds,
  cognitiveTags: ['quantitative_reasoning'],
  estimatedMinutes: 20
}));
const evidence = {
  'math/foundations': { mastered: true, independent: true, delayedRetention: true, score: 0.94 },
  'biology/cells': { mastered: true, independent: true, delayedRetention: true, score: 0.9 }
};

test('builds a prerequisite-safe path and prioritizes a high-value cognitive bottleneck', () => {
  const result = buildAdaptiveLearningPath({
    graph, learningUnits: units, masteryEvidence: evidence,
    cognitiveProfile: { bottlenecks: [{ skill: 'quantitative_reasoning', priority: 0.95 }] },
    goals: ['physics/kinematics']
  });
  assert.equal(result.status, 'available');
  assert.deepEqual(result.path.map((item) => item.conceptId), ['math/vectors', 'physics/kinematics']);
  assert.equal(result.path[0].priorityReasons.includes('cognitive_bottleneck:quantitative_reasoning'), true);
});

test('does not bypass missing prerequisite evidence or missing prerequisite lessons', () => {
  const result = buildAdaptiveLearningPath({
    graph, learningUnits: units.filter((unit) => unit.conceptId !== 'math/vectors'),
    masteryEvidence: evidence, goals: ['physics/kinematics']
  });
  assert.equal(result.status, 'blocked');
  assert.ok(result.blockers.some((item) => item.code === 'missing_learning_unit'));
});

test('rejects invalid cognitive metrics and malformed evidence instead of treating unknown as zero', () => {
  const result = buildAdaptiveLearningPath({
    graph, learningUnits: units, masteryEvidence: { 'math/foundations': { score: 'unknown' } },
    cognitiveProfile: { bottlenecks: [{ skill: 'quantitative_reasoning', priority: 4 }] },
    goals: ['physics/kinematics']
  });
  assert.equal(result.status, 'invalid_input');
  assert.ok(result.errors.includes('invalid_cognitive_priority:quantitative_reasoning'));
});

test('accepts a measured cognitive priority of zero as valid neutral evidence', () => {
  const result = buildAdaptiveLearningPath({
    graph, learningUnits: units, masteryEvidence: evidence,
    cognitiveProfile: { bottlenecks: [{ skill: 'quantitative_reasoning', priority: 0 }] },
    goals: ['physics/kinematics']
  });
  assert.equal(result.status, 'available');
  assert.deepEqual(result.path.map((item) => item.conceptId), ['math/vectors', 'physics/kinematics']);
  assert.equal(result.path[0].priorityReasons.includes('cognitive_bottleneck:quantitative_reasoning'), false);
});

test('does not require lessons for concepts already proven mastered', () => {
  const allEvidence = Object.fromEntries(graph.nodes.map((node) => [node.id, {
    mastered: true, independent: true, delayedRetention: true, score: 0.95
  }]));
  const result = buildAdaptiveLearningPath({
    graph, learningUnits: [], masteryEvidence: allEvidence, goals: ['physics/kinematics']
  });
  assert.equal(result.status, 'already_mastered');
  assert.deepEqual(result.path, []);
  assert.deepEqual(result.completedGoals, ['physics/kinematics']);
});

test('distinguishes prerequisites proven mastered from prerequisites only scheduled earlier', () => {
  const result = buildAdaptiveLearningPath({
    graph, learningUnits: units, masteryEvidence: evidence,
    goals: ['physics/kinematics']
  });
  assert.deepEqual(result.path[0].prerequisiteStates, [
    { conceptId: 'math/foundations', state: 'mastered_by_evidence' }
  ]);
  assert.deepEqual(result.path[1].prerequisiteStates, [
    { conceptId: 'math/vectors', state: 'scheduled_earlier' }
  ]);
});

test('returns an empty, explicit result when the goal is already mastered', () => {
  const allEvidence = Object.fromEntries(graph.nodes.map((node) => [node.id, {
    mastered: true, independent: true, delayedRetention: true, score: 0.95
  }]));
  const result = buildAdaptiveLearningPath({ graph, learningUnits: units, masteryEvidence: allEvidence, goals: ['physics/kinematics'] });
  assert.equal(result.status, 'already_mastered');
  assert.deepEqual(result.path, []);
});
