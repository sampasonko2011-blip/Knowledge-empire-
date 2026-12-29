const STORAGE_KEY = 'knowledge-empire:market-equilibrium:session:v1';
const SCENARIO_IDS = new Set(['demand-surge', 'supply-disruption', 'demand-contraction']);
const DIRECTIONS = new Set(['', 'up', 'down', 'unchanged']);

function freshSnapshot(overrides = {}) {
  return {
    scenarioId: 'demand-surge',
    predictedPrice: '',
    predictedQuantity: '',
    ...overrides
  };
}

function isValidSnapshot(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const keys = Object.keys(value);
  if (keys.some(key => !['scenarioId', 'predictedPrice', 'predictedQuantity'].includes(key))) return false;
  return SCENARIO_IDS.has(value.scenarioId)
    && DIRECTIONS.has(value.predictedPrice)
    && DIRECTIONS.has(value.predictedQuantity);
}

export function getMarketEquilibriumStorageKey() {
  return STORAGE_KEY;
}

export function createMarketEquilibriumSnapshot(value = {}) {
  const snapshot = freshSnapshot({
    scenarioId: value.scenarioId ?? 'demand-surge',
    predictedPrice: value.predictedPrice ?? '',
    predictedQuantity: value.predictedQuantity ?? ''
  });
  return isValidSnapshot(snapshot) ? snapshot : freshSnapshot();
}

export function restoreMarketEquilibriumSnapshot(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return freshSnapshot();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return freshSnapshot();
    if (Object.keys(parsed).some(key => !['scenarioId', 'predictedPrice', 'predictedQuantity', 'result'].includes(key))) return freshSnapshot();
    // Legacy practice results may exist in the stored envelope, but they are never restored as evidence.
    const snapshot = {
      scenarioId: parsed.scenarioId,
      predictedPrice: parsed.predictedPrice,
      predictedQuantity: parsed.predictedQuantity
    };
    if (!isValidSnapshot(snapshot)) return freshSnapshot();
    return createMarketEquilibriumSnapshot(snapshot);
  } catch {
    return freshSnapshot();
  }
}

export function saveMarketEquilibriumSnapshot(snapshot, storage = globalThis.localStorage) {
  try {
    if (!isValidSnapshot(snapshot)) return false;
    storage?.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    return false;
  }
}

export function clearMarketEquilibriumSnapshot(storage = globalThis.localStorage) {
  try {
    storage?.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
