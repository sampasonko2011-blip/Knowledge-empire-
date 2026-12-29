import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createMotionPilotSnapshot,
  restoreMotionPilotSnapshot,
  saveMotionPilotSnapshot,
  clearMotionPilotSnapshot
} from '../src/engines/motionPilotPersistence.js';

const valid = {
  motion: { vx: 4, vy: 6, ax: 2, ay: -2, duration: 3 },
  prediction: { x: '21', y: '9' },
  playTime: 1.25,
  preparationCompleted: true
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

test('restores model parameters, unfinished prediction, and paused timeline position', () => {
  const storage = memoryStorage();
  assert.equal(saveMotionPilotSnapshot(valid, storage), true);
  assert.deepEqual(restoreMotionPilotSnapshot(storage), createMotionPilotSnapshot(valid));
});

test('does not persist result or mastery claims and ignores unknown evidence fields', () => {
  const storage = memoryStorage();
  assert.equal(saveMotionPilotSnapshot({ ...valid, result: { mastery: 'mastered' }, evidence: { independent: true } }, storage), false);
  storage.setItem('knowledge-empire:motion-pilot:v1', JSON.stringify({ ...valid, result: { mastery: 'mastered' } }));
  assert.equal(restoreMotionPilotSnapshot(storage).result, undefined);
});

test('rejects malformed, non-finite, and out-of-range simulation parameters', () => {
  const storage = memoryStorage(JSON.stringify({ ...valid, motion: { ...valid.motion, vx: 1000 } }));
  assert.deepEqual(restoreMotionPilotSnapshot(storage), createMotionPilotSnapshot());
  assert.equal(saveMotionPilotSnapshot({ ...valid, playTime: 99 }, memoryStorage()), false);
});

test('rejects malformed prediction values and invalid preparation flags', () => {
  assert.equal(saveMotionPilotSnapshot({ ...valid, prediction: { x: 'Infinity', y: '2' } }, memoryStorage()), false);
  assert.equal(saveMotionPilotSnapshot({ ...valid, preparationCompleted: 'yes' }, memoryStorage()), false);
});

test('recovers cleanly when storage read, write, remove, or accessor throws', () => {
  const throwing = {
    getItem() { throw new Error('read denied'); },
    setItem() { throw new Error('write denied'); },
    removeItem() { throw new Error('remove denied'); }
  };
  assert.deepEqual(restoreMotionPilotSnapshot(throwing), createMotionPilotSnapshot());
  assert.equal(saveMotionPilotSnapshot(valid, throwing), false);
  assert.equal(clearMotionPilotSnapshot(throwing), false);
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  try {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, get() { throw new Error('access denied'); } });
    assert.deepEqual(restoreMotionPilotSnapshot(), createMotionPilotSnapshot());
    assert.equal(saveMotionPilotSnapshot(valid), false);
    assert.equal(clearMotionPilotSnapshot(), false);
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  }
});
