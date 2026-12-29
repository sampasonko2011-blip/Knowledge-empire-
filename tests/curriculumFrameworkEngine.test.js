import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCurriculumFramework,
  getCurriculumLevels,
  getCurriculumImportStatus,
  validateCurriculumFramework
} from '../src/engines/curriculumFrameworkEngine.js';

test('loads the Senegal framework from preschool through upper secondary', () => {
  const framework = getCurriculumFramework('SN');
  assert.ok(framework);
  assert.deepEqual(
    getCurriculumLevels('SN').map((level) => level.code),
    ['PS', 'MS', 'GS', 'CI', 'CP', 'CE1', 'CE2', 'CM1', 'CM2', '6E', '5E', '4E', '3E', '2NDE', '1ERE', 'TERMINALE']
  );
});

test('keeps preschool, elementary, middle and secondary stages distinct', () => {
  const framework = getCurriculumFramework('SN');
  assert.deepEqual(framework.stages.map((stage) => stage.id), [
    'preschool', 'elementary', 'middle', 'upper-secondary'
  ]);
  assert.deepEqual(
    getCurriculumLevels('SN', { stageId: 'elementary' }).map((level) => level.code),
    ['CI', 'CP', 'CE1', 'CE2', 'CM1', 'CM2']
  );
});

test('exposes exam milestones without inventing subject-level official syllabus coverage', () => {
  const framework = getCurriculumFramework('SN');
  assert.ok(framework.milestones.some((item) => item.id === 'CFEE' && item.afterLevelId === 'CM2'));
  assert.ok(framework.milestones.some((item) => item.id === 'BFEM' && item.afterLevelId === '3E'));
  assert.ok(framework.milestones.some((item) => item.id === 'BACCALAUREAT' && item.afterLevelId === 'TERMINALE'));
  const status = getCurriculumImportStatus('SN');
  assert.equal(status.structure, 'verified');
  assert.equal(status.subjectSyllabi, 'not_yet_imported');
  assert.equal(status.complete, false);
});

test('provides official source provenance and version status', () => {
  const framework = getCurriculumFramework('SN');
  assert.ok(framework.sources.length >= 2);
  assert.ok(framework.sources.every((source) => source.url.startsWith('https://')));
  assert.ok(framework.sources.every((source) => source.publisher));
  assert.ok(framework.version.status);
});

test('returns safe empty results for unsupported country or stage', () => {
  assert.equal(getCurriculumFramework('XX'), null);
  assert.deepEqual(getCurriculumLevels('XX'), []);
  assert.deepEqual(getCurriculumLevels('SN', { stageId: 'unknown' }), []);
  assert.equal(getCurriculumImportStatus('XX'), null);
});

test('rejects malformed frameworks, duplicate level IDs and missing source provenance', () => {
  const framework = getCurriculumFramework('SN');
  assert.deepEqual(validateCurriculumFramework(framework).errors, []);
  const broken = {
    ...framework,
    levels: [...framework.levels, framework.levels[0]],
    sources: []
  };
  const result = validateCurriculumFramework(broken);
  assert.ok(result.errors.includes('duplicate_or_missing_level_id'));
  assert.ok(result.errors.includes('official_source_provenance_required'));
});
