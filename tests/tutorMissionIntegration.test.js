import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAiTutorIntervention } from '../src/engines/aiTutorPolicyEngine.js';
import { createLearningMission } from '../src/engines/missionEngine.js';

const tutorContext = {
  academyId: 'anglais-a',
  conceptId: 'listening-comprehension',
  learningObjective: 'Identify details explicitly supported by a short audio source.',
  activityType: 'practice',
  sourceRefs: ['curriculum:anglais-a:listening:v1']
};

const adapterFor = (activityType) => ({
  id: `anglais-a-${activityType}-adapter`,
  version: '1.0.0',
  activityType,
  supports: ({ academyId, blueprint, objectiveId }) =>
    academyId === 'anglais-a' &&
    blueprint.id === 'anglais-a-listening-detective' &&
    objectiveId === 'listening-comprehension',
  createActivity: ({ blueprint, objectiveId }) => ({
    activityId: `listening-detective-${activityType}`,
    objectiveId,
    sourceBlueprintId: blueprint.id
  })
});

test('AI Tutor policy output flows into a compatible executable learning mission', () => {
  const intervention = buildAiTutorIntervention({
    context: tutorContext,
    learnerState: { attemptCount: 0 }
  });
  assert.equal(intervention.status, 'ready');
  assert.equal(intervention.activityType, 'practice');
  assert.equal(intervention.nextAction, 'invite_first_attempt');

  const missionResult = createLearningMission({
    academyId: intervention.academyId,
    gameId: 'anglais-a-listening-detective',
    objectiveId: tutorContext.conceptId,
    adapterRegistry: [adapterFor(intervention.activityType)]
  });

  assert.equal(missionResult.status, 'ready');
  assert.equal(missionResult.mission.activityType, intervention.activityType);
  assert.equal(missionResult.mission.adapterId, 'anglais-a-practice-adapter');
  assert.equal(missionResult.mission.completionStatus, 'not_started');
});

test('independent assessment policy remains answer-free while mission keeps assessment identity', () => {
  const intervention = buildAiTutorIntervention({
    context: { ...tutorContext, activityType: 'assessment' },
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
    objectiveId: tutorContext.conceptId,
    adapterRegistry: [adapterFor(intervention.activityType)]
  });
  assert.equal(missionResult.status, 'ready');
  assert.equal(missionResult.mission.activityType, 'assessment');
});
