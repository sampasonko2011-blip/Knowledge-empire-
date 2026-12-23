import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { orchestrateAiTutorMission } from '../src/engines/aiTutorMissionOrchestrator.js';
import { createListeningDetectivePracticeController } from '../src/games/listeningDetectivePracticeController.js';

const componentSource = readFileSync(new URL('../src/components/ListeningDetectiveExperience.jsx', import.meta.url), 'utf8');

const tutorMission = orchestrateAiTutorMission({
  context: {
    academyId: 'anglais-a',
    conceptId: 'listening-comprehension',
    learningObjective: 'Identify details and distinguish stated facts from assumptions in spoken English.',
    activityType: 'practice'
  },
  learnerState: { attemptCount: 0 },
  assessmentMode: 'supported',
  request: 'help'
});

test('Listening Detective React experience consumes the AI Tutor mission decision', () => {
  assert.match(componentSource, /orchestrateAiTutorMission/);
  assert.match(componentSource, /missionResult\.mission/);
  assert.match(componentSource, /learnerState/);
});

test('practice controller uses the mission selected by the AI Tutor orchestrator', () => {
  assert.equal(tutorMission.status, 'ready');
  const controller = createListeningDetectivePracticeController({ mission: tutorMission.mission });
  assert.equal(controller.status, 'ready');
  assert.equal(controller.mission, tutorMission.mission);
  assert.equal(controller.getState().activityType, 'practice');
});

test('independent assessment remains blocked before the React experience can launch', () => {
  const assessment = orchestrateAiTutorMission({
    context: {
      academyId: 'anglais-a',
      conceptId: 'listening-comprehension',
      learningObjective: 'Demonstrate independent listening comprehension.',
      activityType: 'assessment'
    },
    assessmentMode: 'independent',
    request: 'explain'
  });
  assert.equal(assessment.status, 'assessment_boundary_required');
  assert.equal(assessment.mission, null);
});

test('Listening Detective provides audio fallback and explicitly disclaims mastery evidence', () => {
  assert.match(componentSource, /speechSynthesis/);
  assert.match(componentSource, /Utilise la transcription/);
  assert.match(componentSource, /Entraînement guidé/);
  assert.match(componentSource, /Aucune preuve de maîtrise/);
  assert.match(componentSource, /role="status"/);
  assert.match(componentSource, /useEffect/);
  assert.match(componentSource, /speechSynthesis\.cancel\(\)/);
});
