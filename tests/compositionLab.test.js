import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createCompositionBoard,
  selectCompositionItem,
  moveCompositionItem,
  resizeCompositionItem,
  evaluateCompositionBoard,
  resetCompositionBoard
} from '../src/games/compositionLab.js';

test('Composition Lab creates a bounded board with three distinct visual roles', () => {
  const board = createCompositionBoard();
  assert.equal(board.status, 'ready');
  assert.equal(board.items.length, 3);
  assert.deepEqual(board.items.map(item => item.role), ['focal', 'support', 'caption']);
  assert.equal(new Set(board.items.map(item => item.id)).size, 3);
});

test('Composition Lab moves only the selected object and respects canvas bounds', () => {
  const board = createCompositionBoard();
  const selected = selectCompositionItem(board, 'poster-art');
  const moved = moveCompositionItem(selected, 'right');
  assert.equal(moved.items.find(item => item.id === 'poster-art').x, 1);
  assert.equal(moved.items.find(item => item.id === 'support-card').x, board.items.find(item => item.id === 'support-card').x);
  const atEdge = { ...moved, items: moved.items.map(item => item.id === 'poster-art' ? { ...item, x: 4 } : item) };
  assert.equal(moveCompositionItem(atEdge, 'right').items.find(item => item.id === 'poster-art').x, 4);
});

test('Composition Lab resizes the selected object within its supported scale range', () => {
  const board = createCompositionBoard();
  const enlarged = resizeCompositionItem(board, 1);
  assert.equal(enlarged.items.find(item => item.id === 'poster-art').scale, 3);
  const maximum = { ...enlarged, items: enlarged.items.map(item => item.id === 'poster-art' ? { ...item, scale: 3 } : item) };
  assert.equal(resizeCompositionItem(maximum, 1).items.find(item => item.id === 'poster-art').scale, 3);
});

test('Composition Lab rewards hierarchy and spatial composition, not a single guessed answer', () => {
  const board = createCompositionBoard();
  const arranged = {
    ...board,
    items: [
      { id: 'poster-art', role: 'focal', x: 2, y: 0, scale: 3 },
      { id: 'support-card', role: 'support', x: 4, y: 2, scale: 2 },
      { id: 'caption', role: 'caption', x: 0, y: 2, scale: 1 }
    ]
  };
  const result = evaluateCompositionBoard(arranged);
  assert.equal(result.status, 'evaluated');
  assert.equal(result.complete, true);
  assert.equal(result.score, 100);
  assert.equal(result.learningEvidence, 'none');
  assert.equal(result.masteryEligible, false);
});

test('Composition Lab gives actionable feedback for overlap and weak visual hierarchy', () => {
  const board = createCompositionBoard();
  const result = evaluateCompositionBoard(board);
  assert.equal(result.status, 'evaluated');
  assert.equal(result.complete, false);
  assert.ok(result.feedback.some(item => item.code === 'focal_hierarchy'));
  assert.ok(result.feedback.some(item => item.code === 'focal_hierarchy'));
  assert.ok(result.feedback.some(item => item.code === 'support_balance' || item.code === 'caption_position'));
});

test('Composition Lab reset restores the original challenge without awarding mastery', () => {
  const changed = resizeCompositionItem(moveCompositionItem(createCompositionBoard(), 'right'), 1);
  const reset = resetCompositionBoard(changed);
  assert.deepEqual(reset, createCompositionBoard());
  assert.equal(evaluateCompositionBoard(reset).masteryEligible, false);
});
