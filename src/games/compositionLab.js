const INITIAL_ITEMS = Object.freeze([
  Object.freeze({ id: 'poster-art', role: 'focal', label: 'Affiche principale', x: 0, y: 0, scale: 2 }),
  Object.freeze({ id: 'support-card', role: 'support', label: 'Visuel secondaire', x: 1, y: 1, scale: 1 }),
  Object.freeze({ id: 'caption', role: 'caption', label: 'Légende', x: 0, y: 1, scale: 1 })
]);

const clone = (board) => ({
  ...board,
  items: board.items.map(item => ({ ...item })),
  feedback: board.feedback ? board.feedback.map(item => ({ ...item })) : []
});

const bounded = (value, min, max) => Math.max(min, Math.min(max, value));

export function createCompositionBoard() {
  return {
    status: 'ready',
    selectedId: 'poster-art',
    width: 5,
    height: 4,
    items: INITIAL_ITEMS.map(item => ({ ...item })),
    feedback: []
  };
}

export function selectCompositionItem(board, itemId) {
  if (!board || !board.items.some(item => item.id === itemId)) return board;
  return { ...clone(board), selectedId: itemId };
}

export function moveCompositionItem(board, direction) {
  if (!board || !['up', 'down', 'left', 'right'].includes(direction)) return board;
  const next = clone(board);
  const item = next.items.find(entry => entry.id === next.selectedId);
  if (!item) return board;
  const delta = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[direction];
  item.x = bounded(item.x + delta[0], 0, next.width - 1);
  item.y = bounded(item.y + delta[1], 0, next.height - 1);
  return next;
}

export function resizeCompositionItem(board, amount) {
  if (!board || !Number.isFinite(amount)) return board;
  const next = clone(board);
  const item = next.items.find(entry => entry.id === next.selectedId);
  if (!item) return board;
  item.scale = bounded(item.scale + amount, 1, 3);
  return next;
}

export function evaluateCompositionBoard(board) {
  if (!board || !Array.isArray(board.items) || board.items.length !== 3 ||
      !board.items.every(item => Number.isInteger(item.x) && Number.isInteger(item.y) &&
        Number.isFinite(item.scale) && item.x >= 0 && item.x < 5 && item.y >= 0 && item.y < 4)) {
    return { status: 'invalid_board', complete: false, score: 0, feedback: [], learningEvidence: 'none', masteryEligible: false };
  }

  const focal = board.items.find(item => item.role === 'focal');
  const support = board.items.find(item => item.role === 'support');
  const caption = board.items.find(item => item.role === 'caption');
  const feedback = [];
  if (!focal || !support || !caption) {
    return { status: 'invalid_board', complete: false, score: 0, feedback: [], learningEvidence: 'none', masteryEligible: false };
  }
  if (focal.scale < 2 || focal.x !== 2 || focal.y !== 0) {
    feedback.push({ code: 'focal_hierarchy', message: 'Place the main visual near the upper centre and give it the strongest scale.' });
  }
  if (support.scale > focal.scale - 1 || support.x === focal.x && support.y === focal.y) {
    feedback.push({ code: 'support_balance', message: 'Keep the secondary visual smaller and separate from the focal point.' });
  }
  if (caption.y < 2 || caption.x > 1) {
    feedback.push({ code: 'caption_position', message: 'Move the caption toward the lower-left reading zone.' });
  }
  const occupied = new Set();
  for (const item of board.items) {
    const cell = item.x + ':' + item.y;
    if (occupied.has(cell)) feedback.push({ code: 'overlap', message: 'Separate elements so each has room to breathe.' });
    occupied.add(cell);
  }
  const score = Math.max(0, 100 - feedback.length * 25);
  return {
    status: 'evaluated',
    complete: feedback.length === 0,
    score,
    feedback,
    summary: feedback.length === 0
      ? 'The focal point, supporting visual and caption form a clear reading hierarchy.'
      : 'The composition needs another pass. Use the feedback to improve hierarchy and spacing.',
    learningEvidence: 'none',
    masteryEligible: false
  };
}

export function resetCompositionBoard() {
  return createCompositionBoard();
}
