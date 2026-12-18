import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { getKnowledgeGraph, knowledgeGraphs } from '../src/data/knowledgeGraphs.js';
import { validateKnowledgeGraph } from '../src/engines/knowledgeGraph.js';

test('every academy has a distinct initial knowledge graph', () => {
  const ids = Object.values(knowledgeGraphs).map((graph) => graph.subjectId);
  assert.equal(ids.length, 16);
  assert.equal(new Set(ids).size, 16);
  assert.deepEqual(new Set(ids), new Set(academies.map((academy) => academy.id)));
});

test('every seeded academy graph has valid prerequisite references and no cycles', () => {
  for (const graph of Object.values(knowledgeGraphs)) {
    const result = validateKnowledgeGraph(graph);
    assert.equal(result.valid, true, `${graph.subjectId}: ${JSON.stringify(result.errors)}`);
  }
});

test('unknown academies return no graph rather than fabricated content', () => {
  assert.equal(getKnowledgeGraph('not-a-real-academy'), null);
});

test('seeded graphs contain meaningful concept nodes', () => {
  for (const graph of Object.values(knowledgeGraphs)) {
    assert.ok(graph.concepts.length >= 5, graph.subjectId);
    assert.ok(graph.concepts.every((node) => node.title && node.domain), graph.subjectId);
  }
});
