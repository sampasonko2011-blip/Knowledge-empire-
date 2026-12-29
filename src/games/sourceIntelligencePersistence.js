import { listSourceIntelligenceDossiers } from './sourceIntelligenceLab.js';

const STORAGE_KEY = 'knowledge-empire:source-intelligence:v1';
const DEFAULT_SNAPSHOT = Object.freeze({
  dossierId: 'delta-water-compact',
  claimId: 'monitoring-data-shared',
  selectedSourceIds: Object.freeze([]),
  confidence: 'medium'
});
const SNAPSHOT_KEYS = ['dossierId', 'claimId', 'selectedSourceIds', 'confidence'];
const CONFIDENCE_LEVELS = new Set(['low', 'medium', 'high']);

function isRecord(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function exactKeys(value) {
  if (!isRecord(value)) return false;
  const actual = Object.keys(value).sort();
  const expected = [...SNAPSHOT_KEYS].sort();
  return actual.length === expected.length && expected.every((key, index) => actual[index] === key);
}

function resolveStorage(storage) {
  if (storage !== undefined) return storage;
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

function isValidSnapshot(value) {
  if (!exactKeys(value) ||
      typeof value.dossierId !== 'string' ||
      typeof value.claimId !== 'string' ||
      !Array.isArray(value.selectedSourceIds) ||
      !CONFIDENCE_LEVELS.has(value.confidence)) return false;
  const dossiers = listSourceIntelligenceDossiers();
  const dossier = dossiers.find(item => item.id === value.dossierId);
  if (!dossier || !dossier.claims.some(claim => claim.id === value.claimId)) return false;
  if (new Set(value.selectedSourceIds).size !== value.selectedSourceIds.length) return false;
  return value.selectedSourceIds.every(id =>
    typeof id === 'string' && dossier.sources.some(source => source.id === id)
  );
}

function cloneSnapshot(value) {
  return {
    dossierId: value.dossierId,
    claimId: value.claimId,
    selectedSourceIds: [...value.selectedSourceIds],
    confidence: value.confidence
  };
}

export function getSourceIntelligenceStorageKey() {
  return STORAGE_KEY;
}

export function createSourceIntelligenceSnapshot(value = {}) {
  const candidate = {
    dossierId: value.dossierId ?? DEFAULT_SNAPSHOT.dossierId,
    claimId: value.claimId ?? DEFAULT_SNAPSHOT.claimId,
    selectedSourceIds: value.selectedSourceIds ?? [],
    confidence: value.confidence ?? DEFAULT_SNAPSHOT.confidence
  };
  return isValidSnapshot(candidate) ? cloneSnapshot(candidate) : cloneSnapshot(DEFAULT_SNAPSHOT);
}

export function restoreSourceIntelligenceSnapshot(storage) {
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

export function saveSourceIntelligenceSnapshot(snapshot, storage) {
  try {
    const target = resolveStorage(storage);
    if (!target || !isValidSnapshot(snapshot)) return false;
    target.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function clearSourceIntelligenceSnapshot(storage) {
  try {
    const target = resolveStorage(storage);
    if (!target) return false;
    target.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
