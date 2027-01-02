import test from 'node:test';
import assert from 'node:assert/strict';
import { createLearningMission } from '../src/engines/missionEngine.js';
import { createAcademyPracticeMissionAdapter } from '../src/games/academyPracticeMissionAdapter.js';

const cases = [
  ['maths-anglais', 'maths-anglais-word-problem', 'math-en-numbers', 'practice'],
  ['voltaire', 'voltaire-sentence-surgeon', 'grammar', 'practice'],
  ['technologie', 'technologie-prototype-forge', 'prototyping', 'project']
];

for (const [academyId, gameId, objectiveId, activityType] of cases) {
  test(academyId + ' creates a matching formative mission through the canonical Mission Engine', () => {
    const adapter = createAcademyPracticeMissionAdapter(academyId, activityType);
    const result = createLearningMission({
      academyId,
      gameId,
      objectiveId,
      adapterRegistry: [adapter]
    });
    assert.equal(result.status, 'ready');
    assert.equal(result.mission.academyId, academyId);
    assert.equal(result.mission.gameId, gameId);
    assert.equal(result.mission.objectiveId, objectiveId);
    assert.equal(result.mission.activityType, activityType);
    assert.equal(result.mission.activity.interactionMode, 'guided_practice');
    assert.equal(result.mission.activity.masteryDecision, 'not_assessed');
    assert.equal(result.mission.activity.learningEvidence, 'practice_only');
    assert.ok(result.mission.activity.prompt.length > 80);
    assert.ok(result.mission.activity.responseFields.length >= 3);
  });
}

test('practice adapter fails closed for unsupported academy, activity and blueprint', () => {
  assert.throws(() => createAcademyPracticeMissionAdapter('unknown-academy'), /unknown_academy/);
  assert.throws(() => createAcademyPracticeMissionAdapter('voltaire', 'assessment'), /supports_practice_or_project/);
  const adapter = createAcademyPracticeMissionAdapter('voltaire');
  const result = createLearningMission({
    academyId: 'voltaire',
    gameId: 'voltaire-unknown-blueprint',
    objectiveId: 'grammar',
    adapterRegistry: [adapter]
  });
  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('unknown_blueprint'));
});
