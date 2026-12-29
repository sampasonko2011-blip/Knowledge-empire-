import test from 'node:test';
import assert from 'node:assert/strict';
import { validateKnowledgeGraph, getAvailableConcepts, getPrerequisiteGaps } from '../src/engines/knowledgeGraph.js';

const graph = {
  subjectId: 'mathematiques',
  concepts: [
    { id: 'numbers', title: 'Nombres', level: 'foundation', prerequisites: [] },
    { id: 'fractions', title: 'Fractions', level: 'foundation', prerequisites: ['numbers'] },
    { id: 'equations', title: 'Équations', level: 'intermediate', prerequisites: ['fractions'] }
  ]
};

test('accepts a valid acyclic knowledge graph', () => {
  assert.deepEqual(validateKnowledgeGraph(graph), { valid: true, errors: [] });
});

test('rejects duplicate concept identifiers', () => {
  const result = validateKnowledgeGraph({ ...graph, concepts: [...graph.concepts, graph.concepts[0]] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.code === 'DUPLICATE_ID'));
});

test('rejects missing prerequisite references', () => {
  const broken = { ...graph, concepts: [{ ...graph.concepts[0], prerequisites: ['unknown'] }] };
  assert.ok(validateKnowledgeGraph(broken).errors.some((error) => error.code === 'MISSING_PREREQUISITE'));
});

test('rejects prerequisite cycles', () => {
  const cyclic = { ...graph, concepts: [
    { id: 'a', title: 'A', level: 'foundation', prerequisites: ['b'] },
    { id: 'b', title: 'B', level: 'foundation', prerequisites: ['a'] }
  ] };
  assert.ok(validateKnowledgeGraph(cyclic).errors.some((error) => error.code === 'CYCLE'));
});

test('only exposes concepts whose prerequisites are mastered', () => {
  assert.deepEqual(getAvailableConcepts(graph, ['numbers']).map((concept) => concept.id), ['fractions']);
});

test('reports all unmastered prerequisite gaps in dependency order', () => {
  assert.deepEqual(getPrerequisiteGaps(graph, 'equations', ['numbers']), ['fractions']);
});
