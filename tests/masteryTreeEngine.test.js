import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildUniversalMasteryTree,
  getMasteryLadder,
  buildPersonalizedMasteryPath,
  validateCognitiveProfile
} from '../src/engines/masteryTreeEngine.js';

test('builds a universal tree from the complete domain taxonomy, not country curricula', () => {
  const tree = buildUniversalMasteryTree();
  assert.equal(tree.source, 'human_knowledge_taxonomy');
  assert.ok(tree.domains.length >= 20);
  assert.ok(tree.domains.some((domain) => domain.id === 'medicine-health'));
  assert.ok(tree.domains.some((domain) => domain.id === 'veterinary-one-health'));
  assert.ok(tree.domains.some((domain) => domain.id === 'engineering-technology'));
  assert.ok(tree.domains.some((domain) => domain.id === 'agriculture-food-systems'));
  assert.ok(tree.domains.every((domain) => domain.fields.length > 0));
});

test('uses the complete mastery ladder from foundations to frontier capability', () => {
  assert.deepEqual(getMasteryLadder().map((stage) => stage.id), [
    'foundation', 'competence', 'application', 'advanced',
    'integration', 'creation', 'simulation', 'independent-capability', 'frontier'
  ]);
});

test('does not claim unassessed cognitive abilities or invent a cognitive profile', () => {
  const result = validateCognitiveProfile(null);
  assert.equal(result.status, 'not_assessed');
  assert.deepEqual(result.profile, {});
});

test('cognitive evidence can adapt the learning approach without deleting or skipping canonical mastery stages', () => {
  const path = buildPersonalizedMasteryPath({
    targetNodeId: 'computing-ai-cybersecurity:programming',
    evidenceByStage: {},
    cognitiveProfile: {
      status: 'assessed',
      dimensions: {
        verbalReasoning: { score: 0.92, confidence: 0.9 },
        workingMemory: { score: 0.55, confidence: 0.8 },
        quantitativeReasoning: { score: 0.6, confidence: 0.8 }
      }
    }
  });
  assert.equal(path.status, 'pathway_available');
  assert.equal(path.nextStageId, 'foundation');
  assert.ok(path.recommendedSupports.includes('externalize_intermediate_steps'));
  assert.ok(path.recommendedSupports.includes('use_precise_verbal_explanations'));
  assert.deepEqual(path.canonicalStageIds, getMasteryLadder().map((stage) => stage.id));
});

test('requires concept proof and delayed retention before a mastery stage is credited', () => {
  const path = buildPersonalizedMasteryPath({
    targetNodeId: 'mathematics:algebra',
    evidenceByStage: {
      foundation: {
        conceptExam: { completed: true, score: 0.99, independent: true }
      }
    }
  });
  assert.equal(path.masteredStageIds.includes('foundation'), false);
  assert.equal(path.nextStageId, 'foundation');
  assert.ok(path.missingEvidence.foundation.includes('applied_challenge'));
});

test('rejects unsupported target nodes and invalid cognitive scores', () => {
  assert.equal(buildPersonalizedMasteryPath({ targetNodeId: 'unknown:node' }).status, 'invalid_target');
  const profile = validateCognitiveProfile({
    status: 'assessed',
    dimensions: { workingMemory: { score: 1.5, confidence: 0.8 } }
  });
  assert.equal(profile.status, 'invalid_profile');
});

test('keeps profession learning educational and separates professional qualification', () => {
  const tree = buildUniversalMasteryTree();
  const medicine = tree.domains.find((domain) => domain.id === 'medicine-health');
  const veterinary = tree.domains.find((domain) => domain.id === 'veterinary-one-health');
  assert.equal(medicine.qualificationBoundary, 'formal_accredited_training_and_licensure_required');
  assert.equal(veterinary.qualificationBoundary, 'formal_accredited_training_and_licensure_required');
});
