import { getHardwareDiagnosticCase } from './hardwareDiagnosticLab.js';

const STORAGE_KEY = 'knowledge-empire:hardware-diagnostic:session:v1';
const FIRST_CASE = 'no-display-after-build';
const DEFAULT_SNAPSHOT = Object.freeze({ caseId: FIRST_CASE, selectedEvidenceIds: Object.freeze([]), diagnosisId: '' });

function storageTarget(storage) {
  if (storage) return storage;
  try { return globalThis.localStorage ?? null; } catch { return null; }
}
function clone(snapshot) {
  return { caseId: snapshot.caseId, selectedEvidenceIds: [...snapshot.selectedEvidenceIds], diagnosisId: snapshot.diagnosisId };
}
function valid(snapshot) {
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) return false;
  if (Object.keys(snapshot).sort().join('|') !== 'caseId|diagnosisId|selectedEvidenceIds') return false;
  if (typeof snapshot.caseId !== 'string' || typeof snapshot.diagnosisId !== 'string' || !Array.isArray(snapshot.selectedEvidenceIds)) return false;
  const current = getHardwareDiagnosticCase(snapshot.caseId);
  if (current.status !== 'ready') return false;
  const evidenceIds = new Set(current.evidence.map(item => item.id));
  const diagnosisIds = new Set(current.diagnoses.map(item => item.id));
  if (new Set(snapshot.selectedEvidenceIds).size !== snapshot.selectedEvidenceIds.length) return false;
  if (!snapshot.selectedEvidenceIds.every(id => typeof id === 'string' && evidenceIds.has(id))) return false;
  if (snapshot.diagnosisId !== '' && !diagnosisIds.has(snapshot.diagnosisId)) return false;
  return true;
}
export function getHardwareDiagnosticStorageKey() { return STORAGE_KEY; }
export function createHardwareDiagnosticSnapshot(overrides = {}) {
  const candidate = {
    caseId: overrides.caseId ?? DEFAULT_SNAPSHOT.caseId,
    selectedEvidenceIds: Array.isArray(overrides.selectedEvidenceIds) ? [...overrides.selectedEvidenceIds] : [],
    diagnosisId: overrides.diagnosisId ?? ''
  };
  return valid(candidate) ? clone(candidate) : clone(DEFAULT_SNAPSHOT);
}
export function restoreHardwareDiagnosticSnapshot(storage) {
  const target = storageTarget(storage);
  if (!target) return clone(DEFAULT_SNAPSHOT);
  try {
    const raw = target.getItem(STORAGE_KEY);
    if (raw === null) return clone(DEFAULT_SNAPSHOT);
    const parsed = JSON.parse(raw);
    return valid(parsed) ? clone(parsed) : clone(DEFAULT_SNAPSHOT);
  } catch { return clone(DEFAULT_SNAPSHOT); }
}
export function saveHardwareDiagnosticSnapshot(snapshot, storage) {
  const target = storageTarget(storage);
  if (!target || !valid(snapshot)) return false;
  try { target.setItem(STORAGE_KEY, JSON.stringify(snapshot)); return true; } catch { return false; }
}
export function clearHardwareDiagnosticSnapshot(storage) {
  const target = storageTarget(storage);
  if (!target) return false;
  try { target.removeItem(STORAGE_KEY); return true; } catch { return false; }
}
