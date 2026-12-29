import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAiTutorIntervention } from '../src/engines/aiTutorPolicyEngine.js';
import { createLearningMission } from '../src/engines/missionEngine.js';
import { createListeningDetectiveMissionAdapter } from '../src/games/listeningDetectiveMissionAdapter.js';

const context = {
  academyId: 'anglais-a',
  conceptId: 'listening-comprehension',
  learningObjective: 'Identify details explicitly supported by a short audio source.',
  activityType: 'practice',
  sourceRefs: ['curriculum:anglais-a:listening:v1']
};

test('AI Tutor selects practice and Mission Engine creates a Listening Detective mission through its real adapter', () => {
  const intervention = buildAiTutorIntervention({
    context,
    learnerState: { attemptCount: 0 }
  });
  assert.equal(intervention.status, 'ready');
  assert.equal(intervention.activityType, 'practice');

  const missionResult = createLearningMission({
    academyId: intervention.academyId,
    gameId: 'anglais-a-listening-detective',
    objectiveId: intervention.conceptId,
    adapterRegistry: [createListeningDetectiveMissionAdapter()]
  });

  assert.equal(missionResult.status, 'ready');
  assert.equal(missionResult.mission.adapterId, 'anglais-a-listening-detective-adapter');
  assert.equal(missionResult.mission.activityType, intervention.activityType);
  assert.deepEqual(missionResult.mission.activity.caseIds, [
    'late-train',
    'missing-package',
    'gallery-hours'
  ]);
  assert.equal(missionResult.mission.completionStatus, 'not_started');
});

test('independent assessment preserves assessment identity and withholds answers', () => {
  const intervention = buildAiTutorIntervention({
    context: { ...context, activityType: 'assessment' },
    assessmentMode: 'independent',
    request: 'explain',
    learnerState: { attemptCount: 5 }
  });

  assert.equal(intervention.status, 'ready');
  assert.equal(intervention.activityType, 'assessment');
  assert.equal(intervention.answerPolicy, 'withhold');
  assert.equal(intervention.masteryDecision, 'not_assessed');

  const missionResult = createLearningMission({
    academyId: intervention.academyId,
    gameId: 'anglais-a-listening-detective',
    objectiveId: intervention.conceptId,
    adapterRegistry: [createListeningDetectiveMissionAdapter('assessment')]
  });

  assert.equal(missionResult.status, 'ready');
  assert.equal(missionResult.mission.activityType, 'assessment');
  assert.equal(missionResult.mission.activity.answerPolicy, 'withhold');
  assert.equal(missionResult.mission.activity.masteryDecision, 'not_assessed');
});

test('Listening Detective adapter refuses mismatched academy, blueprint or objective', () => {
  const adapter = createListeningDetectiveMissionAdapter();
  const blueprint = { id: 'anglais-a-listening-detective' };

  assert.equal(adapter.supports({
    academyId: 'mathematiques',
    blueprint,
    objectiveId: 'listening-comprehension'
  }), false);
  assert.equal(adapter.supports({
    academyId: 'anglais-a',
    blueprint: { id: 'other-game' },
    objectiveId: 'listening-comprehension'
  }), false);
  assert.equal(adapter.supports({
    academyId: 'anglais-a',
    blueprint,
    objectiveId: 'another-objective'
  }), false);
});
