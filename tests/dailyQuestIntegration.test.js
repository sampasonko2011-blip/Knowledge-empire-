import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Daily Quest panel is lazy-mounted in the learner home', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.ok(app.includes("const DailyQuestPanel = lazy(() => import('./components/DailyQuestPanel.jsx'))"));
  assert.match(app, /<DailyQuestPanel\s*\/>/);
});

test('Daily Quest panel exposes the four Human Mastery gates and evidence submission action', async () => {
  const panel = await readFile(new URL('../src/components/DailyQuestPanel.jsx', import.meta.url), 'utf8');
  for (const gate of ['Execution', 'Generalization', 'Transfer', 'Stress']) {
    assert.ok(panel.includes(gate), 'missing gate: ' + gate);
  }
  assert.match(panel, /Soumettre la preuve/);
  assert.match(panel, /not_assessed/);
  assert.match(panel, /daily_activity_only/);
});

test('Daily Quest progress is clearly activity tracking, not a mastery award', async () => {
  const panel = await readFile(new URL('../src/components/DailyQuestPanel.jsx', import.meta.url), 'utf8');
  assert.match(panel, /masteryDecision/);
  assert.match(panel, /learningEvidence/);
  assert.match(panel, /Aucune maîtrise.*automatiquement|ne valide pas.*maîtrise/i);
});

test('Daily Quest requires learner evidence input and records only session-local submissions', async () => {
  const panel = await readFile(new URL('../src/components/DailyQuestPanel.jsx', import.meta.url), 'utf8');
  assert.match(panel, /createDailyQuestEvidenceSubmission/);
  assert.match(panel, /textarea/);
  assert.match(panel, /data-verification=\{submission\.verification\}/);
  assert.doesNotMatch(panel, /localStorage/);
  assert.match(panel, /Preuve soumise/);
});
