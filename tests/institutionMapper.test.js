import test from 'node:test';
import assert from 'node:assert/strict';
import {
  listInstitutionMapperCases,
  getInstitutionMapperCase,
  evaluateInstitutionRoute
} from '../src/games/institutionMapper.js';

test('Institution Mapper contains varied civic scenarios and jurisdiction decisions', () => {
  const cases = listInstitutionMapperCases();
  assert.deepEqual(cases.map(item => item.id), [
    'local-waste-service',
    'national-budget-law',
    'rights-review'
  ]);
  assert.equal(new Set(cases.map(item => item.mechanic)).size, 3);
});

test('Institution Mapper evaluates the authority route and explains the boundary', () => {
  const result = evaluateInstitutionRoute({
    caseId: 'local-waste-service',
    selectedInstitutionId: 'local-government',
    selectedLevelId: 'local'
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.correct, true);
  assert.match(result.feedback, /compétence|responsabilité|niveau/i);
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'none');
});

test('Institution Mapper challenges plausible but mismatched routes', () => {
  const result = evaluateInstitutionRoute({
    caseId: 'local-waste-service',
    selectedInstitutionId: 'national-parliament',
    selectedLevelId: 'national'
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.correct, false);
  assert.ok(result.feedback.length > 30);
});

test('Institution Mapper rejects unknown case and forged institution identifiers', () => {
  assert.equal(getInstitutionMapperCase('unknown').status, 'unavailable');
  assert.equal(evaluateInstitutionRoute({
    caseId: 'local-waste-service',
    selectedInstitutionId: 'invented-authority',
    selectedLevelId: 'local'
  }).status, 'invalid_input');
});
