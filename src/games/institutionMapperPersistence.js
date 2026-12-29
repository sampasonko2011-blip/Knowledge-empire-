import { listInstitutionMapperCases } from './institutionMapper.js';

const STORAGE_KEY = 'knowledge-empire:institution-mapper:session:v1';
const FIRST_CASE = 'local-waste-service';
const DEFAULT_SNAPSHOT = Object.freeze({ caseId: FIRST_CASE, selectedInstitutionId: '', selectedLevelId: '' });

function targetStorage(storage) {
  if (storage) return storage;
  try { return globalThis.localStorage ?? null; } catch { return null; }
}
function clone(value) {
  return { caseId: value.caseId, selectedInstitutionId: value.selectedInstitutionId, selectedLevelId: value.selectedLevelId };
}
function isValid(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (Object.keys(value).sort().join('|') !== 'caseId|selectedInstitutionId|selectedLevelId') return false;
  if (typeof value.caseId !== 'string' || typeof value.selectedInstitutionId !== 'string' || typeof value.selectedLevelId !== 'string') return false;
  const item = listInstitutionMapperCases().find(entry => entry.id === value.caseId);
  if (!item) return false;
  const institutionIds = new Set(item.institutions.map(entry => entry.id));
  const levels = new Set(item.institutions.map(entry => entry.level));
  if (value.selectedInstitutionId && !institutionIds.has(value.selectedInstitutionId)) return false;
  if (value.selectedLevelId && !levels.has(value.selectedLevelId)) return false;
  if (!value.selectedInstitutionId && value.selectedLevelId) return false;
  if (value.selectedInstitutionId && value.selectedLevelId) {
    const selected = item.institutions.find(entry => entry.id === value.selectedInstitutionId);
    if (!selected || selected.level !== value.selectedLevelId) return false;
  }
  return true;
}
export function getInstitutionMapperStorageKey() { return STORAGE_KEY; }
export function createInstitutionMapperSnapshot(overrides = {}) {
  const candidate = {
    caseId: overrides.caseId ?? DEFAULT_SNAPSHOT.caseId,
    selectedInstitutionId: overrides.selectedInstitutionId ?? '',
    selectedLevelId: overrides.selectedLevelId ?? ''
  };
  return isValid(candidate) ? clone(candidate) : clone(DEFAULT_SNAPSHOT);
}
export function restoreInstitutionMapperSnapshot(storage) {
  const target = targetStorage(storage);
  if (!target) return clone(DEFAULT_SNAPSHOT);
  try {
    const raw = target.getItem(STORAGE_KEY);
    if (raw === null) return clone(DEFAULT_SNAPSHOT);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return clone(DEFAULT_SNAPSHOT);
    const keys = Object.keys(parsed);
    if (keys.some(key => !['caseId', 'selectedInstitutionId', 'selectedLevelId', 'result'].includes(key))) return clone(DEFAULT_SNAPSHOT);
    const snapshot = { caseId: parsed.caseId, selectedInstitutionId: parsed.selectedInstitutionId, selectedLevelId: parsed.selectedLevelId };
    return isValid(snapshot) ? clone(snapshot) : clone(DEFAULT_SNAPSHOT);
  } catch { return clone(DEFAULT_SNAPSHOT); }
}
export function saveInstitutionMapperSnapshot(snapshot, storage) {
  const target = targetStorage(storage);
  if (!target || !isValid(snapshot)) return false;
  try { target.setItem(STORAGE_KEY, JSON.stringify(snapshot)); return true; } catch { return false; }
}
export function clearInstitutionMapperSnapshot(storage) {
  const target = targetStorage(storage);
  if (!target) return false;
  try { target.removeItem(STORAGE_KEY); return true; } catch { return false; }
}
