import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getForgeCampaign,
  evaluateForgeMission,
  createForgeProgress,
  advanceForgeProgress,
  restoreForgeProgress
} from '../src/games/prototypeForgeCampaign.js';
import { getForgeChallenge, evaluateForgeChallenge } from '../src/games/prototypeForgeChallenges.js';

const validLamp = {
  battery: 'compact-cell',
  housing: 'reinforced-polymer',
  light: 'efficient-led',
  switch: 'sealed-switch'
};

test('Prototype Forge is a four-stage engineering campaign with distinct briefs', () => {
  const campaign = getForgeCampaign();
  assert.equal(campaign.missions.length, 4);
  assert.equal(campaign.availableComponents, 14);
  assert.equal(new Set(campaign.missions.map(mission => mission.id)).size, 4);
  assert.equal(new Set(campaign.missions.map(mission => mission.title)).size, 4);
  assert.ok(campaign.missions.every(mission => mission.brief.length > 40));
  assert.ok(campaign.missions.every(mission => mission.learningGoal.length > 20));
});

test('Prototype Forge evaluates mission-specific constraints, not only a generic lamp score', () => {
  const lamp = evaluateForgeMission('portable-field-lamp', validLamp);
  const beacon = evaluateForgeMission('expedition-signal-beacon', validLamp);
  assert.equal(lamp.status, 'evaluated');
  assert.equal(lamp.outcome, 'meets_brief');
  assert.equal(beacon.status, 'evaluated');
  assert.equal(beacon.outcome, 'revision_needed');
  assert.ok(beacon.requirements.some(requirement => requirement.id === 'visibility' && !requirement.passed));
});

test('Prototype Forge campaign progression unlocks only after a brief is met', () => {
  const initial = createForgeProgress();
  assert.equal(initial.activeMissionId, 'portable-field-lamp');
  const failed = advanceForgeProgress(initial, {
    missionId: 'portable-field-lamp',
    selection: { ...validLamp, battery: 'basic-cell' }
  });
  assert.equal(failed.status, 'mission_not_passed');
  assert.deepEqual(failed.progress.completedMissionIds, []);
  const passed = advanceForgeProgress(initial, {
    missionId: 'portable-field-lamp',
    selection: validLamp
  });
  assert.equal(passed.status, 'advanced');
  assert.equal(passed.progress.activeMissionId, 'expedition-signal-beacon');
  assert.deepEqual(passed.progress.completedMissionIds, ['portable-field-lamp']);
});

test('Prototype Forge progression is idempotent and rejects out-of-order mission completion', () => {
  const initial = createForgeProgress();
  const outOfOrder = advanceForgeProgress(initial, {
    missionId: 'greenhouse-monitor',
    selection: validLamp
  });
  assert.equal(outOfOrder.status, 'mission_locked');
  const passed = advanceForgeProgress(initial, {
    missionId: 'portable-field-lamp',
    outcome: 'meets_brief'
  });
  const repeated = advanceForgeProgress(passed.progress, {
    missionId: 'portable-field-lamp',
    selection: validLamp
  });
  assert.equal(repeated.status, 'already_completed');
  assert.equal(repeated.progress.completedMissionIds.length, 1);
});

test('Prototype Forge completes the full four-brief campaign with mission-specific builds', () => {
  const builds = [
    validLamp,
    { battery: 'compact-cell', housing: 'reinforced-polymer', light: 'bright-led', switch: 'sealed-switch' },
    validLamp,
    validLamp
  ];
  let progress = createForgeProgress();
  for (const build of builds) {
    const missionId = progress.activeMissionId;
    const result = evaluateForgeMission(missionId, build);
    assert.equal(result.outcome, 'meets_brief', missionId);
    const advanced = advanceForgeProgress(progress, { missionId, selection: build });
    assert.equal(advanced.status, 'advanced');
    progress = advanced.progress;
  }
  assert.equal(progress.activeMissionId, null);
  assert.equal(progress.completedMissionIds.length, 4);
});

test('Prototype Forge restores only an ordered completed prefix and safely ignores malformed storage', () => {
  const restored = restoreForgeProgress({
    version: 1,
    completedMissionIds: ['expedition-signal-beacon', 'greenhouse-monitor'],
    attempts: 3
  });
  assert.deepEqual(restored.completedMissionIds, []);
  assert.equal(restored.activeMissionId, 'portable-field-lamp');
  assert.equal(restoreForgeProgress(null).activeMissionId, 'portable-field-lamp');
});


test('Prototype Forge portable micro-build contract accepts every build within its stated five-unit limit', () => {
  const buildAtFourUnits = {
    battery: 'compact-cell',
    housing: 'reinforced-polymer',
    light: 'efficient-led',
    switch: 'sealed-switch'
  };
  const seed = Array.from({ length: 1000 }, (_, index) => String(index))
    .find(value => getForgeChallenge('portable-field-lamp', value)?.id === 'micro-build');
  assert.ok(seed, 'a deterministic seed should select the micro-build contract');
  const result = evaluateForgeChallenge('portable-field-lamp', buildAtFourUnits, seed);
  assert.equal(result.challenge.brief.includes('at or below five mass units'), true);
  assert.equal(result.outcome, 'challenge_met');
});


test('Prototype Forge treats components without a mass rating as zero mass', () => {
  const greenhouse = evaluateForgeMission('greenhouse-monitor', validLamp);
  assert.equal(greenhouse.outcome, 'meets_brief');
  assert.equal(greenhouse.requirements.find(item => item.id === 'lightweight')?.passed, true);
});


test('Prototype Forge refuses caller-forged success without a verifiable component selection', () => {
  const initial = createForgeProgress();
  const forged = advanceForgeProgress(initial, {
    missionId: 'portable-field-lamp',
    outcome: 'meets_brief',
    score: 100
  });
  assert.equal(forged.status, 'invalid_evidence');
  assert.deepEqual(forged.progress.completedMissionIds, []);
});

test('Prototype Forge recomputes progression from the selected component evidence', () => {
  const initial = createForgeProgress();
  const passed = advanceForgeProgress(initial, {
    missionId: 'portable-field-lamp',
    selection: validLamp
  });
  assert.equal(passed.status, 'advanced');
  assert.deepEqual(passed.progress.completedMissionIds, ['portable-field-lamp']);

  const forgedSelection = advanceForgeProgress(initial, {
    missionId: 'portable-field-lamp',
    selection: { ...validLamp, battery: 'mains-adapter' }
  });
  assert.equal(forgedSelection.status, 'mission_not_passed');
  assert.deepEqual(forgedSelection.progress.completedMissionIds, []);
});
