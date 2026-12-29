import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateLampPrototype, getLampMission, getLampParts } from '../src/games/prototypeForge.js';

test('Prototype Forge exposes a complete bounded virtual design mission', () => {
  const mission = getLampMission();
  assert.ok(mission.requirements.length >= 3);
  assert.ok(getLampParts().battery.length >= 2);
  assert.ok(getLampParts().housing.length >= 2);
  assert.ok(getLampParts().light.length >= 2);
});

test('Prototype Forge evaluates a feasible design against every requirement', () => {
  const result = evaluateLampPrototype({
    battery: 'compact-cell',
    housing: 'reinforced-polymer',
    light: 'efficient-led',
    switch: 'sealed-switch'
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.requirements.every(item => item.passed), true);
  assert.equal(result.passedCount, result.requirements.length);
  assert.ok(result.score >= 80);
});

test('Prototype Forge identifies trade-offs and invalid assemblies without granting a pass', () => {
  const result = evaluateLampPrototype({
    battery: 'basic-cell',
    housing: 'light-shell',
    light: 'bright-led',
    switch: 'open-switch'
  });
  assert.equal(result.status, 'evaluated');
  assert.ok(result.requirements.some(item => !item.passed));
  assert.equal(result.score < 80, true);
  assert.equal(evaluateLampPrototype({ battery: 'unknown' }).status, 'invalid_design');
});
