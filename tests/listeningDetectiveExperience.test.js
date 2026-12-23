import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const componentSource = readFileSync(new URL('../src/components/ListeningDetectiveExperience.jsx', import.meta.url), 'utf8');

test('Listening Detective UI is wired to the mission-backed practice controller and learner-safe case payload', () => {
  assert.match(componentSource, /createListeningDetectivePracticeController/);
  assert.match(componentSource, /Écouter l'indice/);
  assert.match(componentSource, /currentCase\.choices\.map/);
  assert.match(componentSource, /Afficher la transcription/);
  assert.match(componentSource, /controller\.submitAnswer/);
  assert.match(componentSource, /controller\.next/);
  assert.match(componentSource, /controller\.reset/);
  assert.doesNotMatch(componentSource, /correctChoiceId|evidenceExplanation/);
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
