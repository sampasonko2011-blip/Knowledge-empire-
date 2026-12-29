import test from 'node:test';
import assert from 'node:assert/strict';
import { createMapNarratorSession } from '../src/games/mapNarrator.js';
import {
  getMapNarratorSessionStorageKey,
  restoreMapNarratorSession,
  saveMapNarratorSession,
  resetMapNarratorSession
} from '../src/games/mapNarratorPersistence.js';

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

const fresh = () => createMapNarratorSession({ scenarioId: 'northport-heat-island' }).session;

test('Map Narrator restores a selected map layer, two cells, relationship and explanation', () => {
  const storage = memoryStorage();
  const state = {
    session: {
      scenarioId: 'northport-heat-island',
      activeLayer: 'canopy',
      selectedCells: ['A1', 'B1'],
      relation: 'east_of',
      hintCount: 0,
      independentSuccesses: 1,
      attempts: 2
    },
    explanation: 'Cell B1 is east of cell A1. Both areas have a heat index of 5; tree cover is 6% in B1 and 8% in A1.'
  };
  assert.equal(saveMapNarratorSession(state, storage), true);
  assert.deepEqual(restoreMapNarratorSession(storage), state);
});

test('Map Narrator restores a partially completed session without inventing a relationship', () => {
  const storage = memoryStorage();
  const state = {
    session: {
      scenarioId: 'northport-heat-island',
      activeLayer: 'heat',
      selectedCells: ['A1'],
      relation: null,
      hintCount: 1,
      independentSuccesses: 0,
      attempts: 0
    },
    explanation: ''
  };
  assert.equal(saveMapNarratorSession(state, storage), true);
  assert.deepEqual(restoreMapNarratorSession(storage), state);
});

test('Map Narrator rejects malformed JSON, unknown cells, duplicate cells and invalid counters', () => {
  const key = getMapNarratorSessionStorageKey();
  const invalid = [
    '{broken',
    { session: { scenarioId: 'northport-heat-island', activeLayer: 'roads', selectedCells: [], relation: null, hintCount: 0, independentSuccesses: 0, attempts: 0 }, explanation: '' },
    { session: { scenarioId: 'northport-heat-island', activeLayer: 'heat', selectedCells: ['A1', 'Z9'], relation: null, hintCount: 0, independentSuccesses: 0, attempts: 0 }, explanation: '' },
    { session: { scenarioId: 'northport-heat-island', activeLayer: 'heat', selectedCells: ['A1', 'A1'], relation: 'east_of', hintCount: 0, independentSuccesses: 0, attempts: 0 }, explanation: '' },
    { session: { scenarioId: 'northport-heat-island', activeLayer: 'heat', selectedCells: ['A1', 'B1', 'C1'], relation: 'east_of', hintCount: 0, independentSuccesses: 0, attempts: 0 }, explanation: '' },
    { session: { scenarioId: 'northport-heat-island', activeLayer: 'heat', selectedCells: [], relation: 'diagonal_from', hintCount: 0, independentSuccesses: 0, attempts: 0 }, explanation: '' },
    { session: { scenarioId: 'northport-heat-island', activeLayer: 'heat', selectedCells: [], relation: null, hintCount: -1, independentSuccesses: 0, attempts: 0 }, explanation: '' },
    { session: { scenarioId: 'northport-heat-island', activeLayer: 'heat', selectedCells: [], relation: null, hintCount: 0, independentSuccesses: -1, attempts: 0 }, explanation: '' },
    { session: { scenarioId: 'northport-heat-island', activeLayer: 'heat', selectedCells: [], relation: null, hintCount: 0, independentSuccesses: 0, attempts: 0 }, explanation: 12 }
  ];
  for (const value of invalid) {
    const raw = typeof value === 'string' ? value : JSON.stringify(value);
    assert.deepEqual(restoreMapNarratorSession(memoryStorage({ [key]: raw })), { session: fresh(), explanation: '' });
  }
});

test('Map Narrator rejects extra fields and saves only validated state', () => {
  const storage = memoryStorage();
  assert.equal(saveMapNarratorSession({ session: fresh(), explanation: '', forged: true }, storage), false);
  assert.equal(saveMapNarratorSession({ session: { ...fresh(), extra: true }, explanation: '' }, storage), false);
  assert.equal(restoreMapNarratorSession(storage).session.scenarioId, 'northport-heat-island');
});

test('Map Narrator reset removes only its own saved session', () => {
  const key = getMapNarratorSessionStorageKey();
  const storage = memoryStorage({ [key]: 'save', 'other-game': 'preserve' });
  assert.equal(resetMapNarratorSession(storage), true);
  assert.equal(storage.getItem(key), null);
  assert.equal(storage.getItem('other-game'), 'preserve');
});

test('Map Narrator falls back safely when storage is blocked or unavailable', () => {
  const broken = {
    getItem() { throw new Error('blocked'); },
    setItem() { throw new Error('blocked'); },
    removeItem() { throw new Error('blocked'); }
  };
  assert.deepEqual(restoreMapNarratorSession(broken), { session: fresh(), explanation: '' });
  assert.equal(saveMapNarratorSession({ session: fresh(), explanation: '' }, broken), false);
  assert.equal(resetMapNarratorSession(broken), false);
});
