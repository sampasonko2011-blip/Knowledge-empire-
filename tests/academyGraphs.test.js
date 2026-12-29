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


test('Informatique knowledge graph matches the hardware-focused academy scope', () => {
  const graph = getKnowledgeGraph('informatique');
  const titles = graph.concepts.map((node) => node.title.toLocaleLowerCase('fr'));
  for (const required of [
    'architecture des ordinateurs',
    'processeur et architecture cpu',
    'cartes mères et chipset',
    'modules de régulation de tension (vrm)',
    'mémoire et stockage',
    'architecture gpu',
    'alimentation et refroidissement',
    'firmware et bios/uefi',
    'interfaces et bus d’extension',
    'compatibilité et diagnostic matériel'
  ]) {
    assert.ok(titles.includes(required), `missing hardware concept: ${required}`);
  }
  for (const excluded of ['boucles et contrôle du flux', 'fonctions et modularité', 'algorithmique et complexité', 'tests et débogage', 'architecture logicielle']) {
    assert.ok(!titles.includes(excluded), `out-of-scope programming concept remains: ${excluded}`);
  }
});
