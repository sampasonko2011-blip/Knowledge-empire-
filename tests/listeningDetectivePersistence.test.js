import test from 'node:test';
import assert from 'node:assert/strict';
import { getListeningDetectiveCases } from '../src/games/listeningDetective.js';
import { createListeningDetectivePracticeController } from '../src/games/listeningDetectivePracticeController.js';
import {
  getListeningDetectiveStorageKey,
  restoreListeningDetectiveProgress,
  saveListeningDetectiveProgress,
  clearListeningDetectiveProgress
} from '../src/games/listeningDetectivePersistence.js';

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

test('Listening Detective saves and restores a validated in-progress snapshot', () => {
  const target = storage();
  const snapshot = { currentIndex: 1, status: 'in_progress', selectedChoice: 'b', feedback: null };
  assert.equal(saveListeningDetectiveProgress(snapshot, target), true);
  assert.deepEqual(restoreListeningDetectiveProgress(target), snapshot);
});

test('Listening Detective rejects malformed, out-of-range and impossible progress', () => {
  const key = getListeningDetectiveStorageKey();
  const invalid = [
    '{bad',
    { currentIndex: -1, status: 'in_progress', selectedChoice: null, feedback: null },
    { currentIndex: 3, status: 'in_progress', selectedChoice: null, feedback: null },
    { currentIndex: 0, status: 'completed', selectedChoice: null, feedback: null },
    { currentIndex: 0, status: 'in_progress', selectedChoice: 'unknown', feedback: null },
    { currentIndex: 0, status: 'in_progress', selectedChoice: null, feedback: { isCorrect: true, evidenceExplanation: 'x' } },
    { currentIndex: 0, status: 'in_progress', selectedChoice: null, feedback: null, forged: true }
  ];
  for (const item of invalid) {
    const raw = typeof item === 'string' ? item : JSON.stringify(item);
    assert.deepEqual(restoreListeningDetectiveProgress(storage({ [key]: raw })), { currentIndex: 0, status: 'not_started', selectedChoice: null, feedback: null });
  }
});

test('Listening Detective clears only its own saved progress', () => {
  const key = getListeningDetectiveStorageKey();
  const target = storage({ [key]: 'save', 'another-game': 'keep' });
  assert.equal(clearListeningDetectiveProgress(target), true);
  assert.equal(target.getItem(key), null);
  assert.equal(target.getItem('another-game'), 'keep');
});

test('Listening Detective safely handles unavailable and throwing storage', () => {
  const broken = { getItem(){throw Error('blocked')}, setItem(){throw Error('blocked')}, removeItem(){throw Error('blocked')} };
  assert.deepEqual(restoreListeningDetectiveProgress(broken), { currentIndex: 0, status: 'not_started', selectedChoice: null, feedback: null });
  assert.equal(saveListeningDetectiveProgress({ currentIndex: 0, status: 'not_started', selectedChoice: null, feedback: null }, broken), false);
  assert.equal(clearListeningDetectiveProgress(broken), false);
});

test('Listening Detective snapshot bounds match the active three-case practice controller', () => {
  const controller = createListeningDetectivePracticeController();
  assert.equal(controller.status, 'ready');
  assert.equal(controller.getState().totalCases, getListeningDetectiveCases().length);
  assert.equal(getListeningDetectiveCases().length, 3);
});
