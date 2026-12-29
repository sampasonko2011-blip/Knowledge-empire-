import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createMathFunctionLabSnapshot,
  restoreMathFunctionLabSnapshot,
  saveMathFunctionLabSnapshot,
  clearMathFunctionLabSnapshot,
  getMathFunctionLabStorageKey
} from '../src/games/mathFunctionLabPersistence.js';

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

test('Math Function Lab restores bounded parameters and an unfinished prediction', () => {
  const storage = memoryStorage();
  const snapshot = createMathFunctionLabSnapshot({
    slope: -3, intercept: 5, targetX: 4, prediction: '17', hintUsed: false
  });
  assert.equal(saveMathFunctionLabSnapshot(snapshot, storage), true);
  assert.deepEqual(restoreMathFunctionLabSnapshot(storage), snapshot);
});

test('Math Function Lab preserves the assistance marker but never restores result evidence', () => {
  const key = getMathFunctionLabStorageKey();
  const storage = memoryStorage({
    [key]: JSON.stringify({
      slope: 2, intercept: -1, targetX: 3, prediction: '5', hintUsed: true,
      result: { status: 'correct', evidence: { independent: true, mastery: 'mastered' } }
    })
  });
  const restored = restoreMathFunctionLabSnapshot(storage);
  assert.deepEqual(restored, {
    slope: 2, intercept: -1, targetX: 3, prediction: '5', hintUsed: true
  });
  assert.equal('result' in restored, false);
});

test('Math Function Lab rejects out-of-range parameters, invalid drafts and unknown fields', () => {
  const key = getMathFunctionLabStorageKey();
  const invalid = [
    { slope: 6, intercept: 0, targetX: 0, prediction: '', hintUsed: false },
    { slope: 0, intercept: 101, targetX: 0, prediction: '', hintUsed: false },
    { slope: 0, intercept: 0, targetX: 21, prediction: '', hintUsed: false },
    { slope: 0, intercept: 0, targetX: 0, prediction: 'NaN', hintUsed: false },
    { slope: 0, intercept: 0, targetX: 0, prediction: '', hintUsed: false, forged: true }
  ];
  for (const value of invalid) {
    assert.deepEqual(restoreMathFunctionLabSnapshot(memoryStorage({ [key]: JSON.stringify(value) })),
      createMathFunctionLabSnapshot());
  }
});

test('Math Function Lab clears only its own saved session', () => {
  const key = getMathFunctionLabStorageKey();
  const storage = memoryStorage({ [key]: 'session', 'other-game': 'preserve' });
  assert.equal(clearMathFunctionLabSnapshot(storage), true);
  assert.equal(storage.getItem(key), null);
  assert.equal(storage.getItem('other-game'), 'preserve');
});

test('Math Function Lab handles blocked storage without throwing', () => {
  const storage = {
    getItem() { throw new Error('blocked'); },
    setItem() { throw new Error('blocked'); },
    removeItem() { throw new Error('blocked'); }
  };
  const snapshot = createMathFunctionLabSnapshot();
  assert.deepEqual(restoreMathFunctionLabSnapshot(storage), snapshot);
  assert.equal(saveMathFunctionLabSnapshot(snapshot, storage), false);
  assert.equal(clearMathFunctionLabSnapshot(storage), false);
});


test('Math Function Lab handles a throwing localStorage accessor', () => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  try {
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() { throw new Error('storage access denied'); }
    });
    assert.deepEqual(restoreMathFunctionLabSnapshot(), createMathFunctionLabSnapshot());
    assert.equal(saveMathFunctionLabSnapshot(createMathFunctionLabSnapshot()), false);
    assert.equal(clearMathFunctionLabSnapshot(), false);
  } finally {
    if (descriptor) Object.defineProperty(globalThis, 'localStorage', descriptor);
    else delete globalThis.localStorage;
  }
});
