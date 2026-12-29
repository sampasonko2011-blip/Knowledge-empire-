import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createCompositionBoard,
  moveCompositionItem,
  resizeCompositionItem
} from '../src/games/compositionLab.js';
import {
  restoreCompositionBoard,
  saveCompositionBoard,
  resetCompositionBoardSave
} from '../src/games/compositionLabPersistence.js';

function createMemoryStorage() {
  const values = new Map();
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key)
  };
}

test('Composition Lab restores a saved board after the session is recreated', () => {
  const storage = createMemoryStorage();
  const board = resizeCompositionItem(moveCompositionItem(createCompositionBoard(), 'right'), 1);
  assert.equal(saveCompositionBoard(board, storage), true);
  assert.deepEqual(restoreCompositionBoard(storage), board);
});

test('Composition Lab rejects malformed or out-of-bounds saved boards', () => {
  const storage = createMemoryStorage();
  const key = 'knowledge-empire:composition-lab:v1';
  storage.setItem(key, JSON.stringify({ ...createCompositionBoard(), items: [{ id: 'fake', role: 'focal', x: 99, y: 0, scale: 2 }] }));
  assert.deepEqual(restoreCompositionBoard(storage), createCompositionBoard());
});

test('Composition Lab reset removes the saved board and resumes from a clean challenge', () => {
  const storage = createMemoryStorage();
  const board = moveCompositionItem(createCompositionBoard(), 'right');
  saveCompositionBoard(board, storage);
  assert.equal(resetCompositionBoardSave(storage), true);
  assert.deepEqual(restoreCompositionBoard(storage), createCompositionBoard());
});

test('Composition Lab storage failures safely fall back to a fresh board', () => {
  const brokenStorage = {
    getItem() { throw new Error('storage blocked'); },
    setItem() { throw new Error('storage blocked'); },
    removeItem() { throw new Error('storage blocked'); }
  };
  assert.deepEqual(restoreCompositionBoard(brokenStorage), createCompositionBoard());
  assert.equal(saveCompositionBoard(createCompositionBoard(), brokenStorage), false);
  assert.equal(resetCompositionBoardSave(brokenStorage), false);
});
