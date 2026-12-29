import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSourceIntelligenceSnapshot,
  restoreSourceIntelligenceSnapshot,
  saveSourceIntelligenceSnapshot,
  clearSourceIntelligenceSnapshot
} from '../src/games/sourceIntelligencePersistence.js';

const valid = {
  dossierId: 'delta-water-compact',
  claimId: 'monitoring-data-shared',
  selectedSourceIds: ['joint-communique', 'independent-monitor'],
  confidence: 'high'
};

function memoryStorage(initial = null) {
  let value = initial;
  return {
    getItem() { return value; },
    setItem(_key, next) { value = next; },
    removeItem() { value = null; },
    read() { return value; }
  };
}

test('restores a valid dossier, claim, selected sources, and confidence', () => {
  const storage = memoryStorage();
  assert.equal(saveSourceIntelligenceSnapshot(valid, storage), true);
  assert.deepEqual(restoreSourceIntelligenceSnapshot(storage), createSourceIntelligenceSnapshot(valid));
});

test('rejects a claim that does not belong to the selected dossier', () => {
  const storage = memoryStorage(JSON.stringify({ ...valid, claimId: 'route-authorized' }));
  assert.deepEqual(restoreSourceIntelligenceSnapshot(storage), createSourceIntelligenceSnapshot());
});

test('rejects source identifiers that do not belong to the selected dossier', () => {
  const storage = memoryStorage(JSON.stringify({ ...valid, selectedSourceIds: ['joint-communique', 'maritime-decision'] }));
  assert.deepEqual(restoreSourceIntelligenceSnapshot(storage), createSourceIntelligenceSnapshot());
});

test('rejects duplicate source selections and invalid confidence values', () => {
  assert.equal(saveSourceIntelligenceSnapshot({ ...valid, selectedSourceIds: ['joint-communique', 'joint-communique'] }, memoryStorage()), false);
  assert.equal(saveSourceIntelligenceSnapshot({ ...valid, confidence: 'certain' }, memoryStorage()), false);
});

test('does not persist or restore verdicts, feedback, results, or mastery evidence', () => {
  const storage = memoryStorage();
  assert.equal(saveSourceIntelligenceSnapshot({ ...valid, result: { verdict: 'supported' }, masteryDecision: 'mastered' }, storage), false);
  storage.setItem('knowledge-empire:source-intelligence:v1', JSON.stringify({ ...valid, result: { verdict: 'supported' }, masteryDecision: 'mastered' }));
  const restored = restoreSourceIntelligenceSnapshot(storage);
  assert.deepEqual(restored, createSourceIntelligenceSnapshot());
  assert.equal(Object.hasOwn(restored, 'result'), false);
  assert.equal(Object.hasOwn(restored, 'masteryDecision'), false);
});

test('recovers safely from malformed JSON and storage read/write/remove failures', () => {
  const malformed = memoryStorage('{not-json');
  assert.deepEqual(restoreSourceIntelligenceSnapshot(malformed), createSourceIntelligenceSnapshot());
  const throwing = {
    getItem() { throw new Error('read denied'); },
    setItem() { throw new Error('write denied'); },
    removeItem() { throw new Error('remove denied'); }
  };
  assert.deepEqual(restoreSourceIntelligenceSnapshot(throwing), createSourceIntelligenceSnapshot());
  assert.equal(saveSourceIntelligenceSnapshot(valid, throwing), false);
  assert.equal(clearSourceIntelligenceSnapshot(throwing), false);
});

test('recovers when the browser localStorage getter itself throws', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  try {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('access denied'); } });
    assert.deepEqual(restoreSourceIntelligenceSnapshot(), createSourceIntelligenceSnapshot());
    assert.equal(saveSourceIntelligenceSnapshot(valid), false);
    assert.equal(clearSourceIntelligenceSnapshot(), false);
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  }
});
