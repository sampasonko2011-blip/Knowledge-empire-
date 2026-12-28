import { createCompositionBoard } from './compositionLab.js';

const STORAGE_KEY = 'knowledge-empire:composition-lab:v1';

function resolveStorage(storage) {
  if (storage) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isValidBoard(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (value.status !== 'ready' || value.width !== 5 || value.height !== 4) return false;
  if (!Array.isArray(value.items) || value.items.length !== 3) return false;
  const expected = [
    ['poster-art', 'focal'],
    ['support-card', 'support'],
    ['caption', 'caption']
  ];
  if (!expected.every(([id, role], index) =>
    value.items[index]?.id === id && value.items[index]?.role === role)) return false;
  if (!value.items.every(item =>
    Number.isSafeInteger(item.x) && item.x >= 0 && item.x < value.width &&
    Number.isSafeInteger(item.y) && item.y >= 0 && item.y < value.height &&
    Number.isSafeInteger(item.scale) && item.scale >= 1 && item.scale <= 3
  )) return false;
  if (!value.items.some(item => item.id === value.selectedId)) return false;
  return true;
}

export function restoreCompositionBoard(storage) {
  const target = resolveStorage(storage);
  if (!target) return createCompositionBoard();
  try {
    const raw = target.getItem(STORAGE_KEY);
    if (!raw) return createCompositionBoard();
    const value = JSON.parse(raw);
    if (!isValidBoard(value)) return createCompositionBoard();
    return {
      status: 'ready',
      selectedId: value.selectedId,
      width: 5,
      height: 4,
      items: value.items.map(({ id, role, label, x, y, scale }) => ({
        id,
        role,
        label: typeof label === 'string' ? label : createCompositionBoard().items.find(item => item.id === id).label,
        x,
        y,
        scale
      })),
      feedback: []
    };
  } catch {
    return createCompositionBoard();
  }
}

export function saveCompositionBoard(board, storage) {
  const target = resolveStorage(storage);
  if (!target || !isValidBoard(board)) return false;
  try {
    target.setItem(STORAGE_KEY, JSON.stringify({
      status: 'ready',
      selectedId: board.selectedId,
      width: 5,
      height: 4,
      items: board.items.map(item => ({
        id: item.id,
        role: item.role,
        label: item.label,
        x: item.x,
        y: item.y,
        scale: item.scale
      }))
    }));
    return true;
  } catch {
    return false;
  }
}

export function resetCompositionBoardSave(storage) {
  const target = resolveStorage(storage);
  if (!target) return false;
  try {
    target.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
