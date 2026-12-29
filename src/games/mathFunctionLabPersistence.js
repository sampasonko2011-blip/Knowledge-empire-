const STORAGE_KEY = 'knowledge-empire:math-function-lab:v1';

const DEFAULT_SNAPSHOT = Object.freeze({
  slope: 2,
  intercept: -1,
  targetX: 3,
  prediction: '',
  hintUsed: false
});

const isRecord = value =>
  value !== null && typeof value === 'object' && !Array.isArray(value) &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);

const isFiniteNumber = value => typeof value === 'number' && Number.isFinite(value);

function isValidPrediction(value) {
  if (typeof value !== 'string' || value.length > 32) return false;
  if (value.trim() === '') return true;
  return Number.isFinite(Number(value));
}

export function getMathFunctionLabStorageKey() {
  return STORAGE_KEY;
}

export function createMathFunctionLabSnapshot(value = {}) {
  const candidate = { ...DEFAULT_SNAPSHOT, ...value };
  if (
    !isFiniteNumber(candidate.slope) || candidate.slope < -5 || candidate.slope > 5 ||
    !isFiniteNumber(candidate.intercept) || candidate.intercept < -100 || candidate.intercept > 100 ||
    !isFiniteNumber(candidate.targetX) || candidate.targetX < -20 || candidate.targetX > 20 ||
    !isValidPrediction(candidate.prediction) ||
    typeof candidate.hintUsed !== 'boolean'
  ) {
    return { ...DEFAULT_SNAPSHOT };
  }
  return {
    slope: candidate.slope,
    intercept: candidate.intercept,
    targetX: candidate.targetX,
    prediction: candidate.prediction,
    hintUsed: candidate.hintUsed
  };
}

function normalizeStoredSnapshot(value) {
  if (!isRecord(value)) return null;
  const allowed = new Set(['slope', 'intercept', 'targetX', 'prediction', 'hintUsed', 'result']);
  if (Object.keys(value).some(key => !allowed.has(key))) return null;
  const { result: _untrustedResult, ...session } = value;
  const required = ['slope', 'intercept', 'targetX', 'prediction', 'hintUsed'];
  if (required.some(key => !(key in session))) return null;
  const snapshot = createMathFunctionLabSnapshot(session);
  if (
    snapshot.slope !== session.slope ||
    snapshot.intercept !== session.intercept ||
    snapshot.targetX !== session.targetX ||
    snapshot.prediction !== session.prediction ||
    snapshot.hintUsed !== session.hintUsed
  ) return null;
  return snapshot;
}

export function restoreMathFunctionLabSnapshot(storage) {
  try {
    if (storage === undefined) storage = globalThis.localStorage;
    if (!storage) return createMathFunctionLabSnapshot();
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return createMathFunctionLabSnapshot();
    const parsed = JSON.parse(raw);
    return normalizeStoredSnapshot(parsed) ?? createMathFunctionLabSnapshot();
  } catch {
    return createMathFunctionLabSnapshot();
  }
}

export function saveMathFunctionLabSnapshot(value, storage) {
  try {
    if (storage === undefined) storage = globalThis.localStorage;
    if (!storage) return false;
    const snapshot = normalizeStoredSnapshot(value);
    if (!snapshot) return false;
    storage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function clearMathFunctionLabSnapshot(storage) {
  try {
    if (storage === undefined) storage = globalThis.localStorage;
    if (!storage) return false;
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
