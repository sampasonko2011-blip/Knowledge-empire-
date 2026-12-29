import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getMarketEquilibriumStorageKey,
  createMarketEquilibriumSnapshot,
  restoreMarketEquilibriumSnapshot,
  saveMarketEquilibriumSnapshot,
  clearMarketEquilibriumSnapshot
} from '../src/games/marketEquilibriumPersistence.js';

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

test('Market Equilibrium restores the selected scenario and partial directional predictions', () => {
  const storage = memoryStorage();
  const snapshot = createMarketEquilibriumSnapshot({
    scenarioId: 'supply-disruption',
    predictedPrice: 'up',
    predictedQuantity: ''
  });
  assert.equal(saveMarketEquilibriumSnapshot(snapshot, storage), true);
  assert.deepEqual(restoreMarketEquilibriumSnapshot(storage), snapshot);
});

test('Market Equilibrium restores completed predictions without trusting stored results or mastery', () => {
  const storage = memoryStorage();
  const snapshot = createMarketEquilibriumSnapshot({
    scenarioId: 'demand-surge',
    predictedPrice: 'up',
    predictedQuantity: 'up'
  });
  storage.setItem(getMarketEquilibriumStorageKey(), JSON.stringify({
    ...snapshot,
    result: { score: 100, masteryDecision: 'mastered' }
  }));
  const restored = restoreMarketEquilibriumSnapshot(storage);
  assert.deepEqual(restored, snapshot);
  assert.equal('result' in restored, false);
  assert.equal('masteryDecision' in restored, false);
});

test('Market Equilibrium rejects malformed, unknown and out-of-domain saved state', () => {
  const key = getMarketEquilibriumStorageKey();
  const invalid = [
    '{broken',
    { scenarioId: 'unknown', predictedPrice: '', predictedQuantity: '' },
    { scenarioId: 'demand-surge', predictedPrice: 'sideways', predictedQuantity: '' },
    { scenarioId: 'demand-surge', predictedPrice: '', predictedQuantity: 'maybe' },
    { scenarioId: 'demand-surge', predictedPrice: '', predictedQuantity: '', score: 100 }
  ];
  for (const item of invalid) {
    const raw = typeof item === 'string' ? item : JSON.stringify(item);
    assert.deepEqual(
      restoreMarketEquilibriumSnapshot(memoryStorage({ [key]: raw })),
      createMarketEquilibriumSnapshot()
    );
  }
});

test('Market Equilibrium clears only its own session', () => {
  const key = getMarketEquilibriumStorageKey();
  const storage = memoryStorage({ [key]: 'save', 'other-game': 'keep' });
  assert.equal(clearMarketEquilibriumSnapshot(storage), true);
  assert.equal(storage.getItem(key), null);
  assert.equal(storage.getItem('other-game'), 'keep');
});

test('Market Equilibrium handles unavailable and throwing browser storage', () => {
  const broken = {
    getItem() { throw new Error('blocked'); },
    setItem() { throw new Error('blocked'); },
    removeItem() { throw new Error('blocked'); }
  };
  const fresh = createMarketEquilibriumSnapshot();
  assert.deepEqual(restoreMarketEquilibriumSnapshot(broken), fresh);
  assert.equal(saveMarketEquilibriumSnapshot(fresh, broken), false);
  assert.equal(clearMarketEquilibriumSnapshot(broken), false);
});
