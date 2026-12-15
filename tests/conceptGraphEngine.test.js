import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateConceptGraph,
  getConceptPrerequisiteChain,
  getReadyConcepts,
  buildConceptGraphFromTaxonomy
} from '../src/engines/conceptGraphEngine.js';

const sample = {
  version: 'test-v1',
  nodes: [
    { id: 'math', type: 'domain', title: 'Mathematics' },
    { id: 'math/algebra', type: 'field', title: 'Algebra', parentId: 'math' },
    { id: 'math/algebra/variables', type: 'concept', title: 'Variables', parentId: 'math/algebra', prerequisiteIds: [], evidenceStatus: 'curated' },
    { id: 'math/algebra/equations', type: 'concept', title: 'Linear equations', parentId: 'math/algebra', prerequisiteIds: ['math/algebra/variables'], evidenceStatus: 'curated' },
    { id: 'physics', type: 'domain', title: 'Physics' },
    { id: 'physics/kinematics', type: 'field', title: 'Kinematics', parentId: 'physics' },
    { id: 'physics/kinematics/speed', type: 'concept', title: 'Speed', parentId: 'physics/kinematics', prerequisiteIds: ['math/algebra/variables'], evidenceStatus: 'curated' }
  ]
};

test('validates stable IDs, parent references and prerequisite references', () => {
  assert.deepEqual(validateConceptGraph(sample).errors, []);
  const invalid = validateConceptGraph({ nodes: [
    { id: 'x', type: 'concept', title: 'X', parentId: 'missing', prerequisiteIds: ['also-missing'] }
  ] });
  assert.ok(invalid.errors.includes('missing_parent:x'));
  assert.ok(invalid.errors.includes('missing_prerequisite:x:also-missing'));
});

test('rejects duplicate IDs, invalid node types and self prerequisites', () => {
  const result = validateConceptGraph({ nodes: [
    { id: 'a', type: 'concept', title: 'A', prerequisiteIds: ['a'] },
    { id: 'a', type: 'planet', title: 'Duplicate' }
  ] });
  assert.ok(result.errors.includes('duplicate_id:a'));
  assert.ok(result.errors.includes('invalid_type:a'));
  assert.ok(result.errors.includes('self_prerequisite:a'));
});

test('detects prerequisite cycles rather than producing an impossible learning order', () => {
  const result = validateConceptGraph({ nodes: [
    { id: 'a', type: 'concept', title: 'A', prerequisiteIds: ['b'] },
    { id: 'b', type: 'concept', title: 'B', prerequisiteIds: ['a'] }
  ] });
  assert.ok(result.errors.includes('prerequisite_cycle'));
});

test('returns the ordered transdisciplinary prerequisite chain', () => {
  const chain = getConceptPrerequisiteChain(sample, 'math/algebra/equations');
  assert.deepEqual(chain, ['math/algebra/variables', 'math/algebra/equations']);
  const crossDomain = getConceptPrerequisiteChain(sample, 'physics/kinematics/speed');
  assert.deepEqual(crossDomain, ['math/algebra/variables', 'physics/kinematics/speed']);
});

test('identifies only concepts whose prerequisite evidence is proven', () => {
  const ready = getReadyConcepts(sample, {
    'math/algebra/variables': { mastered: true, independent: true, score: 0.9, delayedRetention: true }
  });
  assert.deepEqual(ready, ['math/algebra/equations', 'physics/kinematics/speed']);
  assert.deepEqual(getReadyConcepts(sample, {}), ['math/algebra/variables']);
});

test('builds concept candidates from all curated taxonomy subfields without claiming they are fully authored lessons', () => {
  const graph = buildConceptGraphFromTaxonomy();
  assert.equal(graph.status, 'available');
  assert.ok(graph.nodes.length > 100);
  const conceptNodes = graph.nodes.filter((node) => node.type === 'concept');
  assert.ok(conceptNodes.length > 0);
  assert.ok(conceptNodes.every((node) => node.evidenceStatus === 'taxonomy_candidate'));
  assert.ok(graph.nodes.some((node) => node.id.startsWith('medicine-health/')));
  assert.ok(graph.nodes.some((node) => node.id.startsWith('veterinary-one-health/')));
  assert.ok(graph.coverageBoundary.includes('not yet authored'));
});
