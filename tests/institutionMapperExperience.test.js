import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { orchestrateAiTutorMission } from '../src/engines/aiTutorMissionOrchestrator.js';

const source = readFileSync(new URL('../src/components/InstitutionMapperExperience.jsx', import.meta.url), 'utf8');

test('Institution Mapper UI consumes the Tutor-selected Civics mission', () => {
  assert.match(source, /orchestrateAiTutorMission/);
  assert.match(source, /institutionMapper.js/);
  assert.match(source, /evaluateInstitutionRoute/);
  assert.match(source, /onClose/);
});

test('Institution Mapper UI keeps mastery and evidence unclaimed', () => {
  assert.match(source, /aucune maîtrise/i);
  assert.match(source, /aucune maîtrise ni preuve d’apprentissage indépendante/i);
  assert.match(source, /aucune maîtrise/i);
});

test('Civics Tutor mission is ready for guided practice', () => {
  const result = orchestrateAiTutorMission({
    context: {
      academyId: 'civics',
      conceptId: 'institutions',
      learningObjective: 'Relier une décision publique à une institution compétente.',
      activityType: 'practice'
    },
    request: 'help'
  });
  assert.equal(result.status, 'ready');
  assert.equal(result.mission.gameId, 'civics-institution-mapper');
});
