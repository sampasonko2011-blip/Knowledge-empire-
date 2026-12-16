import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildUniversalMasteryTree,
  getUniversalMasteryNode,
  buildAdaptiveMasteryPlan
} from '../src/engines/universalMasteryEngine.js';

test('builds one extensible knowledge tree across every human-knowledge domain', () => {
  const tree = buildUniversalMasteryTree();
  assert.equal(tree.status, 'available');
  assert.ok(tree.roots.length >= 18);
  assert.ok(tree.nodes.length > 100);
  assert.equal(new Set(tree.nodes.map((node) => node.id)).size, tree.nodes.length);
  assert.ok(tree.roots.some((node) => node.id === 'medicine-health'));
  assert.ok(tree.roots.some((node) => node.id === 'veterinary-one-health'));
  assert.ok(tree.roots.some((node) => node.id === 'engineering-technology'));
  assert.ok(tree.roots.some((node) => node.id === 'agriculture-food-systems'));
});

test('preserves each of the sixteen school academies as a linked pathway without merging subjects', () => {
  const tree = buildUniversalMasteryTree();
  assert.equal(tree.academyLinks.length, 16);
  assert.equal(new Set(tree.academyLinks.map((item) => item.academyId)).size, 16);
  assert.ok(tree.academyLinks.find((item) => item.academyId === 'maths-anglais'));
  assert.ok(tree.academyLinks.find((item) => item.academyId === 'hg-anglais'));
  assert.notEqual(
    tree.academyLinks.find((item) => item.academyId === 'mathematiques').academyId,
    tree.academyLinks.find((item) => item.academyId === 'maths-anglais').academyId
  );
});

test('exposes the progression ladder from foundations to frontier work', () => {
  const tree = buildUniversalMasteryTree();
  assert.deepEqual(tree.progressionLadder.map((item) => item.id), [
    'foundation', 'competence', 'application', 'advanced', 'integration',
    'creation', 'simulation', 'independent-capability', 'frontier'
  ]);
});

test('keeps professional learning distinct from real qualification and supervised practice', () => {
  const tree = buildUniversalMasteryTree();
  for (const node of tree.nodes.filter((item) => ['medicine-health', 'veterinary-one-health', 'law-governance'].includes(item.domainId))) {
    assert.equal(node.qualificationBoundary, 'education_is_not_professional_licensure');
  }
});

test('finds domain, specialty and subfield nodes by stable identifier', () => {
  const tree = buildUniversalMasteryTree();
  assert.equal(getUniversalMasteryNode(tree, 'medicine-health')?.type, 'domain');
  assert.equal(getUniversalMasteryNode(tree, 'medicine-health/anatomy')?.type, 'field');
  const grossAnatomy = tree.nodes.find((node) =>
    node.type === 'subfield' && node.domainId === 'medicine-health' &&
    node.parentId === 'medicine-health/anatomy' && node.title === 'Gross anatomy'
  );
  assert.ok(grossAnatomy?.id);
  assert.equal(getUniversalMasteryNode(tree, grossAnatomy.id)?.type, 'subfield');
  assert.equal(getUniversalMasteryNode(tree, 'missing-node'), null);
});

test('chooses the next prerequisite-ready mastery step using evidence rather than claimed completion', () => {
  const result = buildAdaptiveMasteryPlan({
    domainId: 'quantitative-intelligence',
    masteryEvidence: {
      'quant-foundations': { completed: true, score: 0.9, independent: true },
      'quant-models': { completed: true, score: 0.9, independent: true },
      'quant-advanced': { completed: true, score: 0.5, independent: true }
    },
    claimedCompletedStepIds: ['quant-research']
  });
  assert.equal(result.status, 'plan_available');
  assert.equal(result.nextStepId, 'quant-advanced');
  assert.deepEqual(result.remainingStepIds, ['quant-advanced', 'quant-research']);
  assert.ok(result.claimedCompletionIgnored.includes('quant-research'));
});

test('adapts learning support from measured cognitive evidence without changing prerequisite order', () => {
  const result = buildAdaptiveMasteryPlan({
    domainId: 'quantitative-intelligence',
    cognitiveProfile: {
      verbalReasoning: { score: 0.62, confidence: 0.9, sampleCount: 8 },
      visualSpatial: { score: 0.88, confidence: 0.9, sampleCount: 8 },
      workingMemory: { score: 0.7, confidence: 0.85, sampleCount: 8 }
    }
  });
  assert.equal(result.status, 'plan_available');
  assert.equal(result.nextStepId, 'quant-foundations');
  assert.equal(result.learningSupport.primaryFocus, 'verbalReasoning');
  assert.equal(result.learningSupport.prerequisiteOrderChanged, false);
});

test('does not infer cognitive weaknesses from missing or unreliable measurements', () => {
  const result = buildAdaptiveMasteryPlan({
    domainId: 'quantitative-intelligence',
    cognitiveProfile: {
      verbalReasoning: { score: 0.2, confidence: 0.1, sampleCount: 1 }
    }
  });
  assert.equal(result.learningSupport.primaryFocus, null);
  assert.equal(result.learningSupport.measurementStatus, 'insufficient_evidence');
});

test('rejects unknown domains and malformed cognitive measurements safely', () => {
  assert.equal(buildAdaptiveMasteryPlan({ domainId: 'unknown' }).status, 'domain_unavailable');
  const result = buildAdaptiveMasteryPlan({
    domainId: 'quantitative-intelligence',
    cognitiveProfile: { verbalReasoning: { score: 4, confidence: 2, sampleCount: -1 } }
  });
  assert.equal(result.learningSupport.primaryFocus, null);
});
