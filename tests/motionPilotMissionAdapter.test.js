import test from 'node:test';
import assert from 'node:assert/strict';
import { createMotionPilotMissionAdapter } from '../src/games/motionPilotMissionAdapter.js';

test('Motion Pilot adapter routes only the supported physics simulation objective', () => {
  const adapter = createMotionPilotMissionAdapter('simulation');
  assert.equal(adapter.activityType, 'simulation');
  assert.equal(adapter.supports({
    academyId: 'physique-chimie',
    blueprint: { id: 'physique-chimie-motion-pilot' },
    objectiveId: 'kinematics'
  }), true);
  assert.equal(adapter.supports({
    academyId: 'economie',
    blueprint: { id: 'physique-chimie-motion-pilot' },
    objectiveId: 'kinematics'
  }), false);
});

test('Motion Pilot adapter exposes simulation assumptions and never awards mastery', () => {
  const adapter = createMotionPilotMissionAdapter('simulation');
  const activity = adapter.createActivity({
    blueprint: { id: 'physique-chimie-motion-pilot' },
    objectiveId: 'kinematics'
  });
  assert.equal(activity.activityId, 'motion-pilot-simulation');
  assert.equal(activity.domainModelId, 'kinematics-constant-acceleration-2d');
  assert.equal(activity.missionType, 'guided_exploration');
  assert.equal(activity.masteryDecision, 'not_assessed');
  assert.equal(activity.learningEvidence, 'none');
  assert.ok(activity.assumptions.length >= 3);
  assert.throws(() => createMotionPilotMissionAdapter('practice'));
});
