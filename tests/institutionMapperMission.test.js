import test from 'node:test';
import assert from 'node:assert/strict';
import { createLearningMission } from '../src/engines/missionEngine.js';
import { createInstitutionMapperMissionAdapter } from '../src/games/institutionMapperMissionAdapter.js';

test('Institution Mapper resolves only through its Civics blueprint', () => {
 const result=createLearningMission({academyId:'civics',gameId:'civics-institution-mapper',objectiveId:'institutions',adapterRegistry:[createInstitutionMapperMissionAdapter('practice')]});
 assert.equal(result.status,'ready');
 assert.equal(result.mission.gameId,'civics-institution-mapper');
 assert.equal(result.mission.activity.interactionMode,'institution_jurisdiction_routing');
 assert.deepEqual(result.mission.activity.caseIds,['local-waste-service','national-budget-law','rights-review']);
 assert.equal(result.mission.activity.masteryDecision,'not_assessed');
});
test('Institution Mapper rejects assessment mode at the adapter boundary',()=>{
 assert.throws(()=>createInstitutionMapperMissionAdapter('assessment'));
});
