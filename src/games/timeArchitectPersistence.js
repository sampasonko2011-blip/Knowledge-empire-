import { getTimeArchitectChallenge } from './timeArchitect.js';

const STORAGE_KEY = 'knowledge-empire:time-architect:v1';
const DEFAULT_SNAPSHOT = Object.freeze({
  challengeId: 'harbor-transformation',
  orderedEventIds: Object.freeze(['traffic-increased', 'railway-opened', 'port-opened', 'railway-planned']),
  causeId: 'railway-opened',
  effectId: 'traffic-increased',
  sourceRef: 'archive-ledger-4',
  relation: 'overlaps',
  attempts: 0
});
const SNAPSHOT_KEYS = ['challengeId', 'orderedEventIds', 'causeId', 'effectId', 'sourceRef', 'relation', 'attempts'];
const RELATIONS = new Set(['before', 'after', 'same_period', 'overlaps']);

function isRecord(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function exactKeys(value) {
  if (!isRecord(value)) return false;
  const actual = Object.keys(value).sort();
  const expected = [...SNAPSHOT_KEYS].sort();
  return actual.length === expected.length && expected.every((key, index) => actual[index] === expected[index]);
}

function resolveStorage(storage) {
  if (storage !== undefined) return storage;
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

function isValidSnapshot(value) {
  if (!exactKeys(value) ||
      typeof value.challengeId !== 'string' ||
      !Array.isArray(value.orderedEventIds) ||
      typeof value.causeId !== 'string' ||
      typeof value.effectId !== 'string' ||
      typeof value.sourceRef !== 'string' ||
      !RELATIONS.has(value.relation) ||
      !Number.isSafeInteger(value.attempts) ||
      value.attempts < 0) return false;
  const challenge = getTimeArchitectChallenge(value.challengeId);
  if (challenge.status !== 'ready') return false;
  const eventIds = challenge.events.map(event => event.id);
  if (value.orderedEventIds.length !== eventIds.length ||
      new Set(value.orderedEventIds).size !== eventIds.length ||
      value.orderedEventIds.some(id => !eventIds.includes(id))) return false;
  if (!eventIds.includes(value.causeId) || !eventIds.includes(value.effectId)) return false;
  const allowedSources = new Set(challenge.events.flatMap(event => event.sourceRefs));
  if (!allowedSources.has(value.sourceRef)) return false;
  return true;
}

function cloneSnapshot(value) {
  return {
    challengeId: value.challengeId,
    orderedEventIds: [...value.orderedEventIds],
    causeId: value.causeId,
    effectId: value.effectId,
    sourceRef: value.sourceRef,
    relation: value.relation,
    attempts: value.attempts
  };
}

export function getTimeArchitectStorageKey() {
  return STORAGE_KEY;
}

export function createTimeArchitectSnapshot(value = {}) {
  const candidate = {
    challengeId: value.challengeId ?? DEFAULT_SNAPSHOT.challengeId,
    orderedEventIds: value.orderedEventIds ?? [...DEFAULT_SNAPSHOT.orderedEventIds],
    causeId: value.causeId ?? DEFAULT_SNAPSHOT.causeId,
    effectId: value.effectId ?? DEFAULT_SNAPSHOT.effectId,
    sourceRef: value.sourceRef ?? DEFAULT_SNAPSHOT.sourceRef,
    relation: value.relation ?? DEFAULT_SNAPSHOT.relation,
    attempts: value.attempts ?? DEFAULT_SNAPSHOT.attempts
  };
  return isValidSnapshot(candidate) ? cloneSnapshot(candidate) : cloneSnapshot(DEFAULT_SNAPSHOT);
}

export function restoreTimeArchitectSnapshot(storage) {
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

export function saveTimeArchitectSnapshot(snapshot, storage) {
  try {
    const target = resolveStorage(storage);
    if (!target || !isValidSnapshot(snapshot)) return false;
    target.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function clearTimeArchitectSnapshot(storage) {
  try {
    const target = resolveStorage(storage);
    if (!target) return false;
    target.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
