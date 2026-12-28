import test from 'node:test';
import assert from 'node:assert/strict';
import { getForgeCampaign, evaluateForgeMission } from '../src/games/prototypeForgeCampaign.js';
import {
  getForgeChallenge,
  evaluateForgeChallenge
} from '../src/games/prototypeForgeChallenges.js';

const flexibleBuild = {
  battery: 'high-density-cell',
  housing: 'carbon-composite-shell',
  light: 'balanced-led',
  switch: 'sealed-switch'
};

test('challenge generation is deterministic and exposes three distinct contracts', () => {
  const first = getForgeChallenge('portable-field-lamp', 'seed-001');
  assert.deepEqual(getForgeChallenge('portable-field-lamp', 'seed-001'), first);
  const challenges = new Set(Array.from({ length: 90 }, (_, index) =>
    getForgeChallenge('portable-field-lamp', 'seed-' + index).id
  ));
  assert.equal(challenges.size, 3);
  assert.ok(first.title.length > 4);
  assert.ok(first.brief.length > 20);
});

test('challenge contracts are available for all four mission briefs', () => {
  const campaign = getForgeCampaign();
  for (const mission of campaign.missions) {
    for (let seed = 0; seed < 90; seed += 1) {
      const challenge = getForgeChallenge(mission.id, 'seed-' + seed);
      assert.ok(challenge.id);
      assert.ok(challenge.brief);
    }
  }
});

test('challenge evaluation adds a real constraint and preserves standard mission evaluation', () => {
  const standard = evaluateForgeMission('portable-field-lamp', {
    battery: 'compact-cell',
    housing: 'reinforced-polymer',
    light: 'efficient-led',
    switch: 'sealed-switch'
  });
  assert.equal(standard.outcome, 'meets_brief');

  const challenge = getForgeChallenge('portable-field-lamp', 'seed-0');
  const evaluated = evaluateForgeChallenge('portable-field-lamp', flexibleBuild, 'seed-0');
  assert.equal(evaluated.status, 'evaluated');
  assert.equal(evaluated.outcome, 'challenge_met');
  assert.equal(evaluated.challenge.id, challenge.id);
  assert.ok(evaluated.requirements.some(item => item.id.startsWith('challenge-')));
});

test('challenge evaluation rejects a build that passes the campaign brief but fails the extra contract', () => {
  const seed = Array.from({ length: 90 }, (_, index) => 'seed-' + index)
    .find(value => getForgeChallenge('portable-field-lamp', value).id === 'micro-build');
  const evaluated = evaluateForgeChallenge('portable-field-lamp', {
    battery: 'compact-cell',
    housing: 'metal-case',
    light: 'efficient-led',
    switch: 'sealed-switch'
  }, seed);
  assert.equal(evaluated.baseOutcome, 'meets_brief');
  assert.equal(evaluated.outcome, 'challenge_retry');
  assert.ok(evaluated.requirements.some(item => item.id === 'challenge-micro-build' && !item.passed));
});

test('every challenge is solvable and has at least one meaningful failing build', () => {
  const componentIds = {
    battery: ['compact-cell', 'basic-cell', 'mains-adapter', 'high-density-cell'],
    housing: ['reinforced-polymer', 'light-shell', 'metal-case', 'carbon-composite-shell'],
    light: ['efficient-led', 'bright-led', 'low-output-led', 'balanced-led'],
    switch: ['sealed-switch', 'open-switch']
  };
  for (const mission of getForgeCampaign().missions) {
    for (let seed = 0; seed < 90; seed += 1) {
      const challenge = getForgeChallenge(mission.id, 'seed-' + seed);
      let passed = false;
      let failed = false;
      for (const battery of componentIds.battery) {
        for (const housing of componentIds.housing) {
          for (const light of componentIds.light) {
            for (const control of componentIds.switch) {
              const outcome = evaluateForgeChallenge(mission.id, { battery, housing, light, switch: control }, 'seed-' + seed);
              passed ||= outcome.outcome === 'challenge_met';
              failed ||= outcome.outcome === 'challenge_retry' && outcome.baseOutcome === 'meets_brief';
            }
          }
        }
      }
      assert.equal(passed, true, mission.id + ' / ' + challenge.id + ' must be solvable');
      assert.equal(failed, true, mission.id + ' / ' + challenge.id + ' must require a real trade-off');
    }
  }
});

test('invalid mission and invalid component selections fail safely in challenge mode', () => {
  assert.equal(evaluateForgeChallenge('missing-mission', flexibleBuild, 'x').status, 'invalid_mission');
  assert.equal(evaluateForgeChallenge('portable-field-lamp', { battery: 'forged' }, 'x').status, 'invalid_design');
});


test('balanced-output contract requires high brightness and high efficiency together', () => {
  const seed = Array.from({ length: 90 }, (_, index) => 'seed-' + index)
    .find(value => getForgeChallenge('portable-field-lamp', value).id === 'balanced-output');
  const efficientOnly = evaluateForgeChallenge('portable-field-lamp', {
    battery: 'compact-cell', housing: 'reinforced-polymer', light: 'efficient-led', switch: 'sealed-switch'
  }, seed);
  const balanced = evaluateForgeChallenge('portable-field-lamp', {
    battery: 'compact-cell', housing: 'reinforced-polymer', light: 'balanced-led', switch: 'sealed-switch'
  }, seed);
  assert.equal(efficientOnly.baseOutcome, 'meets_brief');
  assert.equal(efficientOnly.outcome, 'challenge_retry');
  assert.equal(balanced.outcome, 'challenge_met');
});


test('long-shift contract requires extended runtime without an overweight assembly', () => {
  const seed = Array.from({ length: 90 }, (_, index) => 'seed-' + index)
    .find(value => getForgeChallenge('portable-field-lamp', value).id === 'long-shift');
  const overweight = evaluateForgeChallenge('portable-field-lamp', {
    battery: 'compact-cell', housing: 'reinforced-polymer', light: 'efficient-led', switch: 'sealed-switch'
  }, seed);
  const lightweight = evaluateForgeChallenge('portable-field-lamp', {
    battery: 'high-density-cell', housing: 'carbon-composite-shell', light: 'efficient-led', switch: 'sealed-switch'
  }, seed);
  assert.equal(overweight.baseOutcome, 'meets_brief');
  assert.equal(overweight.outcome, 'challenge_retry');
  assert.equal(lightweight.outcome, 'challenge_met');
});


test('greenhouse ultra-light contract distinguishes four-mass and three-mass valid builds', () => {
  const seed = Array.from({ length: 90 }, (_, index) => 'seed-' + index)
    .find(value => getForgeChallenge('greenhouse-monitor', value).id === 'ultra-light');
  const fourMass = evaluateForgeChallenge('greenhouse-monitor', {
    battery: 'compact-cell', housing: 'reinforced-polymer', light: 'efficient-led', switch: 'sealed-switch'
  }, seed);
  const threeMass = evaluateForgeChallenge('greenhouse-monitor', {
    battery: 'high-density-cell', housing: 'carbon-composite-shell', light: 'efficient-led', switch: 'sealed-switch'
  }, seed);
  assert.equal(fourMass.baseOutcome, 'meets_brief');
  assert.equal(fourMass.outcome, 'challenge_retry');
  assert.equal(threeMass.baseOutcome, 'meets_brief');
  assert.equal(threeMass.outcome, 'challenge_met');
});


test('greenhouse night-shift contract requires bright efficient light as well as runtime', () => {
  const seed = Array.from({ length: 90 }, (_, index) => 'seed-' + index)
    .find(value => getForgeChallenge('greenhouse-monitor', value).id === 'night-shift');
  const efficientOnly = evaluateForgeChallenge('greenhouse-monitor', {
    battery: 'compact-cell', housing: 'carbon-composite-shell', light: 'efficient-led', switch: 'sealed-switch'
  }, seed);
  const brightEfficient = evaluateForgeChallenge('greenhouse-monitor', {
    battery: 'compact-cell', housing: 'carbon-composite-shell', light: 'balanced-led', switch: 'sealed-switch'
  }, seed);
  assert.equal(efficientOnly.baseOutcome, 'meets_brief');
  assert.equal(efficientOnly.outcome, 'challenge_retry');
  assert.equal(brightEfficient.baseOutcome, 'meets_brief');
  assert.equal(brightEfficient.outcome, 'challenge_met');
});


test('storm robust-service contract requires protective housing within a three-mass budget', () => {
  const seed = Array.from({ length: 90 }, (_, index) => 'seed-' + index)
    .find(value => getForgeChallenge('storm-ready-worklight', value).id === 'robust-service');
  const heavy = evaluateForgeChallenge('storm-ready-worklight', {
    battery: 'compact-cell', housing: 'reinforced-polymer', light: 'balanced-led', switch: 'sealed-switch'
  }, seed);
  const light = evaluateForgeChallenge('storm-ready-worklight', {
    battery: 'high-density-cell', housing: 'carbon-composite-shell', light: 'balanced-led', switch: 'sealed-switch'
  }, seed);
  assert.equal(heavy.baseOutcome, 'meets_brief');
  assert.equal(heavy.outcome, 'challenge_retry');
  assert.equal(light.baseOutcome, 'meets_brief');
  assert.equal(light.outcome, 'challenge_met');
});


test('storm extended-response requires the high-density cell runtime advantage', () => {
  const seed = Array.from({ length: 90 }, (_, index) => 'seed-' + index)
    .find(value => getForgeChallenge('storm-ready-worklight', value).id === 'extended-response');
  const standardCell = evaluateForgeChallenge('storm-ready-worklight', {
    battery: 'compact-cell', housing: 'reinforced-polymer', light: 'balanced-led', switch: 'sealed-switch'
  }, seed);
  const highDensityCell = evaluateForgeChallenge('storm-ready-worklight', {
    battery: 'high-density-cell', housing: 'reinforced-polymer', light: 'balanced-led', switch: 'sealed-switch'
  }, seed);
  assert.equal(standardCell.baseOutcome, 'meets_brief');
  assert.equal(standardCell.outcome, 'challenge_retry');
  assert.equal(highDensityCell.baseOutcome, 'meets_brief');
  assert.equal(highDensityCell.outcome, 'challenge_met');
});
