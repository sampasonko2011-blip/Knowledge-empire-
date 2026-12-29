const STORAGE_KEY = 'knowledge-empire:motion-pilot:v1';
const DEFAULT_SNAPSHOT = Object.freeze({
  motion: Object.freeze({ vx: 4, vy: 6, ax: 2, ay: -2, duration: 3 }),
  prediction: Object.freeze({ x: '21', y: '9' }),
  playTime: 0,
  preparationCompleted: false
});
const SNAPSHOT_KEYS = ['motion', 'prediction', 'playTime', 'preparationCompleted'];
const MOTION_KEYS = ['vx', 'vy', 'ax', 'ay', 'duration'];
const PREDICTION_KEYS = ['x', 'y'];

function isRecord(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function hasExactKeys(value, keys) {
  if (!isRecord(value)) return false;
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  return actual.length === expected.length && expected.every((key, index) => actual[index] === key);
}

function validPrediction(value) {
  return typeof value === 'string' && value.length <= 32 &&
    (value.trim() === '' || Number.isFinite(Number(value)));
}

function isValidSnapshot(value) {
  if (!hasExactKeys(value, SNAPSHOT_KEYS) ||
      !hasExactKeys(value.motion, MOTION_KEYS) ||
      !hasExactKeys(value.prediction, PREDICTION_KEYS)) return false;
  const { motion, prediction, playTime, preparationCompleted } = value;
  if (!MOTION_KEYS.every(key => typeof motion[key] === 'number' && Number.isFinite(motion[key]))) return false;
  if (motion.vx < -10 || motion.vx > 10 || motion.vy < -10 || motion.vy > 10 ||
      motion.ax < -5 || motion.ax > 5 || motion.ay < -5 || motion.ay > 5 ||
      motion.duration < 0.5 || motion.duration > 10) return false;
  if (!PREDICTION_KEYS.every(key => validPrediction(prediction[key]))) return false;
  if (typeof playTime !== 'number' || !Number.isFinite(playTime) || playTime < 0 || playTime > motion.duration) return false;
  return typeof preparationCompleted === 'boolean';
}

function cloneSnapshot(value) {
  return {
    motion: { ...value.motion, samples: 61 },
    prediction: { ...value.prediction },
    playTime: value.playTime,
    preparationCompleted: value.preparationCompleted
  };
}

function resolveStorage(storage) {
  if (storage !== undefined) return storage;
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

export function getMotionPilotStorageKey() {
  return STORAGE_KEY;
}

export function createMotionPilotSnapshot(value = {}) {
  const candidate = {
    motion: Object.fromEntries(MOTION_KEYS.map(key => [key, value.motion?.[key] ?? DEFAULT_SNAPSHOT.motion[key]])),
    prediction: { ...DEFAULT_SNAPSHOT.prediction, ...(value.prediction ?? {}) },
    playTime: value.playTime ?? DEFAULT_SNAPSHOT.playTime,
    preparationCompleted: value.preparationCompleted ?? DEFAULT_SNAPSHOT.preparationCompleted
  };
  return isValidSnapshot(candidate) ? cloneSnapshot(candidate) : cloneSnapshot(DEFAULT_SNAPSHOT);
}

export function restoreMotionPilotSnapshot(storage) {
  try {
    const target = resolveStorage(storage);
    if (!target) return cloneSnapshot(DEFAULT_SNAPSHOT);
    const raw = target.getItem(STORAGE_KEY);
    if (raw === null) return cloneSnapshot(DEFAULT_SNAPSHOT);
    const parsed = JSON.parse(raw);
    return isValidSnapshot(parsed) ? cloneSnapshot(parsed) : cloneSnapshot(DEFAULT_SNAPSHOT);
  } catch {
    return cloneSnapshot(DEFAULT_SNAPSHOT);
  }
}

export function saveMotionPilotSnapshot(snapshot, storage) {
  try {
    const target = resolveStorage(storage);
    if (!target || !isValidSnapshot(snapshot)) return false;
    target.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function clearMotionPilotSnapshot(storage) {
  try {
    const target = resolveStorage(storage);
    if (!target) return false;
    target.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
