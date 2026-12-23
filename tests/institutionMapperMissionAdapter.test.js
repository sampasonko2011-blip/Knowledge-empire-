import test from 'node:test';
import assert from 'node:assert/strict';
import { createInstitutionMapperMissionAdapter } from '../src/games/institutionMapperMissionAdapter.js';

test('Institution Mapper adapter supports only the Civics institutions objective', () => {
  const adapter = createInstitutionMapperMissionAdapter('practice');
  assert.equal(adapter.supports({
    academyId: 'civics',
    blueprint: { id: 'civics-institution-mapper' },
    objectiveId: 'institutions'
  }), true);
  assert.equal(adapter.supports({
    academyId: 'economie',
    blueprint: { id: 'civics-institution-mapper' },
    objectiveId: 'institutions'
  }), false);
  const activity = adapter.createActivity({
    blueprint: { id: 'civics-institution-mapper' },
    objectiveId: 'institutions'
  });
  assert.equal(activity.activityId, 'institution-mapper-session');
  assert.deepEqual(activity.caseIds, ['local-waste-service', 'national-budget-law', 'rights-review']);
  assert.equal(activity.masteryDecision, 'not_assessed');
  assert.throws(() => createInstitutionMapperMissionAdapter('assessment'));
});
