import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getHardwareDiagnosticStorageKey,
  createHardwareDiagnosticSnapshot,
  restoreHardwareDiagnosticSnapshot,
  saveHardwareDiagnosticSnapshot,
  clearHardwareDiagnosticSnapshot
} from '../src/games/hardwareDiagnosticPersistence.js';

function storage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem(key) { return data.has(key) ? data.get(key) : null; },
    setItem(key, value) { data.set(key, String(value)); },
    removeItem(key) { data.delete(key); }
  };
}

test('Hardware Diagnostic restores a partial evidence investigation', () => {
  const target = storage();
  const snapshot = createHardwareDiagnosticSnapshot({
    caseId: 'memory-training-loop',
    selectedEvidenceIds: ['memory-led'],
    diagnosisId: ''
  });
  assert.equal(saveHardwareDiagnosticSnapshot(snapshot, target), true);
  assert.deepEqual(restoreHardwareDiagnosticSnapshot(target), snapshot);
});

test('Hardware Diagnostic restores a diagnosis and recomputes feedback from trusted case data', () => {
  const target = storage();
  const snapshot = createHardwareDiagnosticSnapshot({
    caseId: 'thermal-throttling',
    selectedEvidenceIds: ['cpu-temperature', 'clock-speed', 'workload'],
    diagnosisId: 'cooling-airflow'
  });
  const forged = { ...snapshot, result: { correct: true, masteryDecision: 'mastered' } };
  target.setItem(getHardwareDiagnosticStorageKey(), JSON.stringify(forged));
  const restored = restoreHardwareDiagnosticSnapshot(target);
  assert.deepEqual(restored, createHardwareDiagnosticSnapshot());
  assert.equal('result' in restored, false);
  assert.equal('masteryDecision' in restored, false);
});

test('Hardware Diagnostic rejects malformed, duplicate and cross-case evidence', () => {
  const key = getHardwareDiagnosticStorageKey();
  const invalid = [
    '{broken',
    { caseId: 'unknown', selectedEvidenceIds: [], diagnosisId: '' },
    { caseId: 'memory-training-loop', selectedEvidenceIds: ['gpu-power-status'], diagnosisId: '' },
    { caseId: 'memory-training-loop', selectedEvidenceIds: ['memory-led', 'memory-led'], diagnosisId: '' },
    { caseId: 'memory-training-loop', selectedEvidenceIds: ['memory-led'], diagnosisId: 'invented' },
    { caseId: 'memory-training-loop', selectedEvidenceIds: [], diagnosisId: '', masteryDecision: 'mastered' }
  ];
  for (const item of invalid) {
    const target = storage({ [key]: typeof item === 'string' ? item : JSON.stringify(item) });
    assert.deepEqual(restoreHardwareDiagnosticSnapshot(target), createHardwareDiagnosticSnapshot());
  }
});

test('Hardware Diagnostic clears only its own session', () => {
  const key = getHardwareDiagnosticStorageKey();
  const target = storage({ [key]: 'saved', unrelated: 'keep' });
  assert.equal(clearHardwareDiagnosticSnapshot(target), true);
  assert.equal(target.getItem(key), null);
  assert.equal(target.getItem('unrelated'), 'keep');
});

test('Hardware Diagnostic recovers safely from unavailable storage', () => {
  const broken = { getItem(){ throw Error('blocked'); }, setItem(){ throw Error('blocked'); }, removeItem(){ throw Error('blocked'); } };
  assert.deepEqual(restoreHardwareDiagnosticSnapshot(broken), createHardwareDiagnosticSnapshot());
  assert.equal(saveHardwareDiagnosticSnapshot(createHardwareDiagnosticSnapshot(), broken), false);
  assert.equal(clearHardwareDiagnosticSnapshot(broken), false);
});
