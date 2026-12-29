import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getEcosystemBalanceStorageKey,
  createEcosystemBalanceSnapshot,
  restoreEcosystemBalanceSnapshot,
  saveEcosystemBalanceSnapshot,
  clearEcosystemBalanceSnapshot
} from '../src/games/ecosystemBalancePersistence.js';

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

test('Ecosystem Balance restores a partial prediction and selected scenario', () => {
  const target = memoryStorage();
  const snapshot = createEcosystemBalanceSnapshot({
    scenarioId: 'drought-cycle',
    predicted: { grass: 'down', rabbits: '', foxes: 'unchanged' },
    causalLink: '',
    submitted: false
  });
  assert.equal(saveEcosystemBalanceSnapshot(snapshot, target), true);
  assert.deepEqual(restoreEcosystemBalanceSnapshot(target), snapshot);
});

test('Ecosystem Balance restores a submitted prediction without trusting a stored score', () => {
  const target = memoryStorage();
  const snapshot = createEcosystemBalanceSnapshot({
    scenarioId: 'predator-decline',
    predicted: { grass: 'down', rabbits: 'up', foxes: 'down' },
    causalLink: 'fewer_foxes_more_rabbits_less_grass',
    submitted: true
  });
  const forged = { ...snapshot, score: 100, masteryDecision: 'mastered' };
  target.setItem(getEcosystemBalanceStorageKey(), JSON.stringify(forged));
  const restored = restoreEcosystemBalanceSnapshot(target);
  assert.equal(restored.submitted, true);
  assert.equal('score' in restored, false);
  assert.equal('masteryDecision' in restored, false);
});

test('Ecosystem Balance rejects malformed and out-of-domain saved state', () => {
  const key = getEcosystemBalanceStorageKey();
  const invalid = [
    '{bad json',
    { scenarioId: 'unknown', predicted: { grass: '', rabbits: '', foxes: '' }, causalLink: '', submitted: false },
    { scenarioId: 'drought-cycle', predicted: { grass: 'up', rabbits: 'maybe', foxes: '' }, causalLink: '', submitted: false },
    { scenarioId: 'drought-cycle', predicted: { grass: '', rabbits: '', foxes: '' }, causalLink: '', submitted: true },
    { scenarioId: 'drought-cycle', predicted: { grass: '', rabbits: '', foxes: '' }, causalLink: 'invented', submitted: false },
    { scenarioId: 'drought-cycle', predicted: { grass: '', rabbits: '', foxes: '' }, causalLink: '', submitted: false, score: 100 }
  ];
  for (const item of invalid) {
    const raw = typeof item === 'string' ? item : JSON.stringify(item);
    assert.deepEqual(restoreEcosystemBalanceSnapshot(memoryStorage({ [key]: raw })), createEcosystemBalanceSnapshot());
  }
});

test('Ecosystem Balance clears only its own saved state', () => {
  const key = getEcosystemBalanceStorageKey();
  const target = memoryStorage({ [key]: 'save', other: 'keep' });
  assert.equal(clearEcosystemBalanceSnapshot(target), true);
  assert.equal(target.getItem(key), null);
  assert.equal(target.getItem('other'), 'keep');
});

test('Ecosystem Balance handles unavailable and throwing storage', () => {
  const broken = { getItem(){throw Error('blocked')}, setItem(){throw Error('blocked')}, removeItem(){throw Error('blocked')} };
  assert.deepEqual(restoreEcosystemBalanceSnapshot(broken), createEcosystemBalanceSnapshot());
  assert.equal(saveEcosystemBalanceSnapshot(createEcosystemBalanceSnapshot(), broken), false);
  assert.equal(clearEcosystemBalanceSnapshot(broken), false);
});
