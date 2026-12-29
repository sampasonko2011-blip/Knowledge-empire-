import { getListeningDetectiveCases } from './listeningDetective.js';

const STORAGE_KEY = 'knowledge-empire:listening-detective:progress:v1';
const DEFAULT_STATE = Object.freeze({ currentIndex: 0, status: 'not_started', selectedChoice: null, feedback: null });

function targetStorage(storage) {
  if (storage) return storage;
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

function valid(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (Object.keys(value).sort().join('|') !== 'currentIndex|feedback|selectedChoice|status') return false;
  const cases = getListeningDetectiveCases();
  if (!Number.isSafeInteger(value.currentIndex) || value.currentIndex < 0 || value.currentIndex >= cases.length) return false;
  if (!['not_started', 'in_progress', 'completed'].includes(value.status)) return false;
  if (value.status === 'completed' && (value.currentIndex !== cases.length - 1 || value.selectedChoice !== null || value.feedback !== null)) return false;
  if (value.status === 'not_started' && (value.currentIndex !== 0 || value.selectedChoice !== null || value.feedback !== null)) return false;
  const current = cases[value.currentIndex];
  if (value.selectedChoice !== null && !current.choices.some(choice => choice.id === value.selectedChoice)) return false;
  if (value.feedback !== null) {
    if (!value.feedback || typeof value.feedback !== 'object' || Array.isArray(value.feedback)) return false;
    if (Object.keys(value.feedback).sort().join('|') !== 'evidenceExplanation|isCorrect') return false;
    if (typeof value.feedback.isCorrect !== 'boolean' || typeof value.feedback.evidenceExplanation !== 'string') return false;
    if (value.selectedChoice === null) return false;
  }
  if (value.status === 'in_progress' && value.currentIndex === 0 && value.selectedChoice === null && value.feedback === null) return false;
  return true;
}

export function getListeningDetectiveStorageKey() { return STORAGE_KEY; }

export function restoreListeningDetectiveProgress(storage) {
  const target = targetStorage(storage);
  if (!target) return { ...DEFAULT_STATE };
  try {
    const raw = target.getItem(STORAGE_KEY);
    if (raw === null) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return valid(parsed) ? { ...parsed, feedback: parsed.feedback ? { ...parsed.feedback } : null } : { ...DEFAULT_STATE };
  } catch { return { ...DEFAULT_STATE }; }
}

export function saveListeningDetectiveProgress(snapshot, storage) {
  const target = targetStorage(storage);
  if (!target || !valid(snapshot)) return false;
  try { target.setItem(STORAGE_KEY, JSON.stringify(snapshot)); return true; } catch { return false; }
}

export function clearListeningDetectiveProgress(storage) {
  const target = targetStorage(storage);
  if (!target) return false;
  try { target.removeItem(STORAGE_KEY); return true; } catch { return false; }
}
