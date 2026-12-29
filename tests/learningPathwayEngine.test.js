import test from 'node:test';
import assert from 'node:assert/strict';
import { buildEvidenceBasedLearningPath } from '../src/engines/learningPathwayEngine.js';

const graph = {
  subjectId: 'mathematiques',
  concepts: [
    { id: 'numbers', title: 'Nombres', level: 'foundation', prerequisites: [] },
    { id: 'fractions', title: 'Fractions', level: 'beginner', prerequisites: ['numbers'] },
    { id: 'equations', title: 'Équations', level: 'intermediate', prerequisites: ['fractions'] }
  ]
};

const proof = (score = 0.9, daysAfterLearning = 7) => ({
  conceptExam: { completed: true, score, independent: true },
  appliedChallenge: { completed: true, score, independent: true },
  delayedRetention: { completed: true, score, independent: true, daysAfterLearning }
});

test('builds a coherent prerequisite-first route from independently proven mastery', () => {
  const result = buildEvidenceBasedLearningPath({
    graph,
    targetConceptId: 'equations',
    evidenceByConcept: { numbers: proof(), fractions: proof() }
  });
  assert.equal(result.status, 'pathway_available');
  assert.deepEqual(result.masteredConceptIds, ['numbers', 'fractions']);
  assert.deepEqual(result.remainingConceptIds, ['equations']);
  assert.equal(result.nextConceptId, 'equations');
});

test('does not trust a claimed mastered list without exam, application and delayed retention evidence', () => {
  const result = buildEvidenceBasedLearningPath({
    graph,
    targetConceptId: 'equations',
    claimedMasteredConceptIds: ['numbers', 'fractions'],
    evidenceByConcept: { numbers: proof() }
  });
  assert.deepEqual(result.masteredConceptIds, ['numbers']);
  assert.deepEqual(result.remainingConceptIds, ['fractions', 'equations']);
  assert.equal(result.nextConceptId, 'fractions');
});

test('routes back to the earliest missing prerequisite when evidence is incomplete', () => {
  const result = buildEvidenceBasedLearningPath({
    graph,
    targetConceptId: 'equations',
    evidenceByConcept: {
      numbers: proof(),
      fractions: {
        conceptExam: { completed: true, score: 0.95, independent: true }
      }
    }
  });
  assert.deepEqual(result.remainingConceptIds, ['fractions', 'equations']);
  assert.equal(result.nextConceptId, 'fractions');
  assert.ok(result.masteryGaps.fractions.includes('applied_challenge'));
});

test('reports insufficient evidence for concepts with no recorded assessment instead of assuming failure or mastery', () => {
  const result = buildEvidenceBasedLearningPath({
    graph,
    targetConceptId: 'equations',
    evidenceByConcept: {}
  });
  assert.equal(result.evidenceStatus, 'insufficient_evidence');
  assert.deepEqual(result.masteredConceptIds, []);
  assert.equal(result.nextConceptId, 'numbers');
});

test('rejects invalid graphs and unknown learning goals', () => {
  assert.equal(buildEvidenceBasedLearningPath({ graph: null, targetConceptId: 'equations' }).status, 'invalid_graph');
  assert.equal(buildEvidenceBasedLearningPath({ graph, targetConceptId: 'unknown' }).status, 'invalid_goal');
});
