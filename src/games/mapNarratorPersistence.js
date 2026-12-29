import { createMapNarratorSession, getMapNarratorScenario } from './mapNarrator.js';

const STORAGE_KEY = 'knowledge-empire:map-narrator:session:v1';

export function getMapNarratorSessionStorageKey() { return STORAGE_KEY; }

function freshState() {
  return { session: createMapNarratorSession({ scenarioId: 'northport-heat-island' }).session, explanation: '' };
}

function storageOrDefault(storage) {
  if (storage) return storage;
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

function isValidState(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (Object.keys(value).sort().join('|') !== 'explanation|session') return false;
  if (typeof value.explanation !== 'string' || value.explanation.length > 600) return false;
  const session = value.session;
  if (!session || typeof session !== 'object' || Array.isArray(session)) return false;
  const expectedKeys = ['activeLayer','attempts','hintCount','independentSuccesses','relation','scenarioId','selectedCells'].sort();
  if (Object.keys(session).sort().join('|') !== expectedKeys.join('|')) return false;
  const scenario = getMapNarratorScenario(session.scenarioId);
  if (scenario.status !== 'ready' || !scenario.layers.includes(session.activeLayer)) return false;
  if (!Array.isArray(session.selectedCells) || session.selectedCells.length > 2) return false;
  if (new Set(session.selectedCells).size !== session.selectedCells.length) return false;
  if (!session.selectedCells.every(id => scenario.cells.some(cell => cell.id === id))) return false;
  if (session.relation !== null && !['north_of','south_of','east_of','west_of','same_location'].includes(session.relation)) return false;
  for (const key of ['hintCount','independentSuccesses','attempts']) {
    if (!Number.isSafeInteger(session[key]) || session[key] < 0) return false;
  }
  if (session.independentSuccesses > session.attempts) return false;
  if (session.selectedCells.length < 2 && session.relation !== null) return false;
  return true;
}

export function createMapNarratorSessionState() { return freshState(); }

export function restoreMapNarratorSession(storage) {
  const target = storageOrDefault(storage);
  if (!target) return freshState();
  try {
    const raw = target.getItem(STORAGE_KEY);
    if (raw === null) return freshState();
    const parsed = JSON.parse(raw);
    return isValidState(parsed) ? { session: { ...parsed.session, selectedCells: [...parsed.session.selectedCells] }, explanation: parsed.explanation } : freshState();
  } catch { return freshState(); }
}

export function saveMapNarratorSession(state, storage) {
  const target = storageOrDefault(storage);
  if (!target || !isValidState(state)) return false;
  try { target.setItem(STORAGE_KEY, JSON.stringify(state)); return true; } catch { return false; }
}

export function resetMapNarratorSession(storage) {
  const target = storageOrDefault(storage);
  if (!target) return false;
  try { target.removeItem(STORAGE_KEY); return true; } catch { return false; }
}