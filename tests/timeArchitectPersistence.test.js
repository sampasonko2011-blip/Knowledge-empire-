import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createTimeArchitectSnapshot,
  restoreTimeArchitectSnapshot,
  saveTimeArchitectSnapshot,
  clearTimeArchitectSnapshot
} from '../src/games/timeArchitectPersistence.js';

const valid = {
  challengeId: 'harbor-transformation',
  orderedEventIds: ['traffic-increased', 'railway-opened', 'port-opened', 'railway-planned'],
  causeId: 'railway-opened',
  effectId: 'traffic-increased',
  sourceRef: 'archive-ledger-4',
  relation: 'overlaps',
  attempts: 2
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

test('restores the valid challenge, event order, causal selections, relation, and attempts', () => {
  const storage = memoryStorage();
  assert.equal(saveTimeArchitectSnapshot(valid, storage), true);
  assert.deepEqual(restoreTimeArchitectSnapshot(storage), createTimeArchitectSnapshot(valid));
});

test('rejects event IDs that do not form a unique permutation of the challenge', () => {
  assert.equal(saveTimeArchitectSnapshot({ ...valid, orderedEventIds: [...valid.orderedEventIds.slice(1), 'unknown-event'] }, memoryStorage()), false);
  assert.equal(saveTimeArchitectSnapshot({ ...valid, orderedEventIds: ['port-opened', 'port-opened', 'railway-opened', 'traffic-increased'] }, memoryStorage()), false);
});

test('rejects a source reference that does not belong to the challenge', () => {
  const storage = memoryStorage(JSON.stringify({ ...valid, sourceRef: 'unregistered-archive' }));
  assert.deepEqual(restoreTimeArchitectSnapshot(storage), createTimeArchitectSnapshot());
});

test('rejects invalid relation values and malformed attempt counters', () => {
  assert.equal(saveTimeArchitectSnapshot({ ...valid, relation: 'causes' }, memoryStorage()), false);
  assert.equal(saveTimeArchitectSnapshot({ ...valid, attempts: -1 }, memoryStorage()), false);
  assert.equal(saveTimeArchitectSnapshot({ ...valid, attempts: 1.5 }, memoryStorage()), false);
});

test('rejects challenge-inconsistent causal event identifiers', () => {
  assert.equal(saveTimeArchitectSnapshot({ ...valid, causeId: 'unknown-event' }, memoryStorage()), false);
  assert.equal(saveTimeArchitectSnapshot({ ...valid, effectId: 'unknown-event' }, memoryStorage()), false);
});

test('does not persist or restore evaluated results or mastery evidence', () => {
  const storage = memoryStorage();
  assert.equal(saveTimeArchitectSnapshot({ ...valid, result: { status: 'evaluated' }, masteryDecision: 'mastered' }, storage), false);
  storage.setItem('knowledge-empire:time-architect:v1', JSON.stringify({ ...valid, result: { status: 'evaluated' }, masteryDecision: 'mastered' }));
  const restored = restoreTimeArchitectSnapshot(storage);
  assert.deepEqual(restored, createTimeArchitectSnapshot());
  assert.equal(Object.hasOwn(restored, 'result'), false);
  assert.equal(Object.hasOwn(restored, 'masteryDecision'), false);
});

test('recovers safely from malformed JSON and storage read/write/remove failures', () => {
  assert.deepEqual(restoreTimeArchitectSnapshot(memoryStorage('{not-json')), createTimeArchitectSnapshot());
  const throwing = {
    getItem() { throw new Error('read denied'); },
    setItem() { throw new Error('write denied'); },
    removeItem() { throw new Error('remove denied'); }
  };
  assert.deepEqual(restoreTimeArchitectSnapshot(throwing), createTimeArchitectSnapshot());
  assert.equal(saveTimeArchitectSnapshot(valid, throwing), false);
  assert.equal(clearTimeArchitectSnapshot(throwing), false);
});
