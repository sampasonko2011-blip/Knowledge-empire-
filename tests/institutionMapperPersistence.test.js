import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getInstitutionMapperStorageKey,
  createInstitutionMapperSnapshot,
  restoreInstitutionMapperSnapshot,
  saveInstitutionMapperSnapshot,
  clearInstitutionMapperSnapshot
} from '../src/games/institutionMapperPersistence.js';

function storage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

test('Institution Mapper restores a partially completed scenario', () => {
  const target = storage();
  const snapshot = createInstitutionMapperSnapshot({
    caseId: 'national-budget-law',
    selectedInstitutionId: 'national-parliament',
    selectedLevelId: ''
  });
  assert.equal(saveInstitutionMapperSnapshot(snapshot, target), true);
  assert.deepEqual(restoreInstitutionMapperSnapshot(target), snapshot);
});

test('Institution Mapper restores a completed answer without trusting stored feedback', () => {
  const target = storage();
  const snapshot = createInstitutionMapperSnapshot({
    caseId: 'rights-review',
    selectedInstitutionId: 'constitutional-court',
    selectedLevelId: 'constitutional'
  });
  target.setItem(getInstitutionMapperStorageKey(), JSON.stringify({
    ...snapshot,
    result: { correct: true, masteryDecision: 'mastered' }
  }));
  const restored = restoreInstitutionMapperSnapshot(target);
  assert.deepEqual(restored, snapshot);
  assert.equal('result' in restored, false);
});

test('Institution Mapper rejects unknown cases, invalid options and forged fields', () => {
  const key = getInstitutionMapperStorageKey();
  const invalid = [
    '{bad json',
    { caseId: 'unknown', selectedInstitutionId: '', selectedLevelId: '' },
    { caseId: 'local-waste-service', selectedInstitutionId: 'constitutional-court', selectedLevelId: 'local' },
    { caseId: 'local-waste-service', selectedInstitutionId: 'local-government', selectedLevelId: 'national' },
    { caseId: 'local-waste-service', selectedInstitutionId: '', selectedLevelId: 'local' },
    { caseId: 'local-waste-service', selectedInstitutionId: '', selectedLevelId: '', masteryDecision: 'mastered' }
  ];
  for (const item of invalid) {
    const target = storage({ [key]: typeof item === 'string' ? item : JSON.stringify(item) });
    assert.deepEqual(restoreInstitutionMapperSnapshot(target), createInstitutionMapperSnapshot());
  }
});

test('Institution Mapper clears only its own session', () => {
  const key = getInstitutionMapperStorageKey();
  const target = storage({ [key]: 'saved', unrelated: 'preserve' });
  assert.equal(clearInstitutionMapperSnapshot(target), true);
  assert.equal(target.getItem(key), null);
  assert.equal(target.getItem('unrelated'), 'preserve');
});

test('Institution Mapper handles storage failures without breaking the game', () => {
  const broken = {
    getItem() { throw Error('blocked'); },
    setItem() { throw Error('blocked'); },
    removeItem() { throw Error('blocked'); }
  };
  assert.deepEqual(restoreInstitutionMapperSnapshot(broken), createInstitutionMapperSnapshot());
  assert.equal(saveInstitutionMapperSnapshot(createInstitutionMapperSnapshot(), broken), false);
  assert.equal(clearInstitutionMapperSnapshot(broken), false);
});
