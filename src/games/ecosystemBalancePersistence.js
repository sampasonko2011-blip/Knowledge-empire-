import { listEcosystemScenarios } from './ecosystemBalance.js';

const STORAGE_KEY = 'knowledge-empire:ecosystem-balance:session:v1';
const DEFAULT_SNAPSHOT = Object.freeze({ scenarioId: 'predator-decline', predicted: Object.freeze({ grass: '', rabbits: '', foxes: '' }), causalLink: '', submitted: false });
const SPECIES = ['grass', 'rabbits', 'foxes'];
const DIRECTIONS = new Set(['', 'up', 'down', 'unchanged']);
const CAUSAL_LINKS = new Set(['', 'fewer_foxes_more_rabbits_less_grass', 'less_habitat_less_grass_fewer_rabbits', 'slower_plant_growth_less_grass_resource_pressure']);

function getStorage(storage) {
  if (storage) return storage;
  try { return globalThis.localStorage ?? null; } catch { return null; }
}
function cloneSnapshot(value) {
  return { scenarioId: value.scenarioId, predicted: { ...value.predicted }, causalLink: value.causalLink, submitted: value.submitted };
}
function isValidSnapshot(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (Object.keys(value).sort().join('|') !== 'causalLink|predicted|scenarioId|submitted') return false;
  if (!listEcosystemScenarios().some(item => item.id === value.scenarioId)) return false;
  if (!value.predicted || typeof value.predicted !== 'object' || Array.isArray(value.predicted)) return false;
  if (Object.keys(value.predicted).sort().join('|') !== SPECIES.slice().sort().join('|')) return false;
  if (!SPECIES.every(key => DIRECTIONS.has(value.predicted[key]))) return false;
  if (!CAUSAL_LINKS.has(value.causalLink) || typeof value.submitted !== 'boolean') return false;
  if (value.submitted && (!SPECIES.every(key => value.predicted[key] !== '') || value.causalLink === '')) return false;
  return true;
}
export function getEcosystemBalanceStorageKey() { return STORAGE_KEY; }
export function createEcosystemBalanceSnapshot(overrides = {}) {
  const candidate = {
    scenarioId: overrides.scenarioId ?? DEFAULT_SNAPSHOT.scenarioId,
    predicted: { ...DEFAULT_SNAPSHOT.predicted, ...(overrides.predicted ?? {}) },
    causalLink: overrides.causalLink ?? DEFAULT_SNAPSHOT.causalLink,
    submitted: overrides.submitted ?? DEFAULT_SNAPSHOT.submitted
  };
  return isValidSnapshot(candidate) ? cloneSnapshot(candidate) : cloneSnapshot(DEFAULT_SNAPSHOT);
}
export function restoreEcosystemBalanceSnapshot(storage) {
  const target = getStorage(storage);
  if (!target) return cloneSnapshot(DEFAULT_SNAPSHOT);
  try {
    const raw = target.getItem(STORAGE_KEY);
    if (raw === null) return cloneSnapshot(DEFAULT_SNAPSHOT);
    const parsed = JSON.parse(raw);
    return isValidSnapshot(parsed) ? cloneSnapshot(parsed) : cloneSnapshot(DEFAULT_SNAPSHOT);
  } catch { return cloneSnapshot(DEFAULT_SNAPSHOT); }
}
export function saveEcosystemBalanceSnapshot(snapshot, storage) {
  const target = getStorage(storage);
  if (!target || !isValidSnapshot(snapshot)) return false;
  try { target.setItem(STORAGE_KEY, JSON.stringify(snapshot)); return true; } catch { return false; }
}
export function clearEcosystemBalanceSnapshot(storage) {
  const target = getStorage(storage);
  if (!target) return false;
  try { target.removeItem(STORAGE_KEY); return true; } catch { return false; }
}
