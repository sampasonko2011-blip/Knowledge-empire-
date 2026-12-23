import test from 'node:test';
import assert from 'node:assert/strict';
import {
  listHardwareDiagnosticCases,
  getHardwareDiagnosticCase,
  evaluateHardwareDiagnosis
} from '../src/games/hardwareDiagnosticLab.js';
import { createHardwareDiagnosticMissionAdapter } from '../src/games/hardwareDiagnosticMissionAdapter.js';

test('Hardware Diagnostic Lab contains distinct, hardware-native investigations', () => {
  const cases = listHardwareDiagnosticCases();
  assert.deepEqual(cases.map(item => item.id), [
    'no-display-after-build',
    'memory-training-loop',
    'thermal-throttling'
  ]);
  assert.equal(new Set(cases.map(item => item.mechanic)).size, 3);
  assert.ok(cases.every(item => item.evidence.length >= 3));
});

test('Hardware Diagnostic Lab exposes a bounded safe diagnostic case', () => {
  const result = getHardwareDiagnosticCase('no-display-after-build');
  assert.equal(result.status, 'ready');
  assert.ok(result.evidence.some(item => item.id === 'monitor-input'));
  assert.ok(result.safeBoundary.includes('alimentation'));
  assert.ok(!JSON.stringify(result).toLowerCase().includes('ouvrir le bloc'));
});

test('Hardware Diagnostic Lab diagnoses from collected evidence and explains the reasoning', () => {
  const result = evaluateHardwareDiagnosis({
    caseId: 'no-display-after-build',
    selectedEvidenceIds: ['monitor-input', 'display-cable', 'gpu-power-status'],
    diagnosisId: 'gpu-power-connection'
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.correct, true);
  assert.ok(result.feedback.length > 20);
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'none');
});

test('Hardware Diagnostic Lab gives actionable feedback for a wrong diagnosis', () => {
  const result = evaluateHardwareDiagnosis({
    caseId: 'no-display-after-build',
    selectedEvidenceIds: ['monitor-input'],
    diagnosisId: 'memory-training'
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.correct, false);
  assert.ok(result.feedback.length > 20);
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('Hardware Diagnostic Lab rejects unknown cases and evidence not in the case', () => {
  assert.equal(getHardwareDiagnosticCase('unknown').status, 'unavailable');
  assert.equal(evaluateHardwareDiagnosis({
    caseId: 'no-display-after-build',
    selectedEvidenceIds: ['invented-evidence'],
    diagnosisId: 'gpu-power-connection'
  }).status, 'invalid_input');
});

test('Hardware Diagnostic mission adapter only routes the hardware academy objective', () => {
  const adapter = createHardwareDiagnosticMissionAdapter('practice');
  assert.equal(adapter.supports({
    academyId: 'informatique',
    blueprint: { id: 'informatique-hardware-diagnostic-lab' },
    objectiveId: 'pc-hardware-diagnostics'
  }), true);
  const activity = adapter.createActivity({
    blueprint: { id: 'informatique-hardware-diagnostic-lab' },
    objectiveId: 'pc-hardware-diagnostics'
  });
  assert.equal(activity.activityId, 'hardware-diagnostic-session');
  assert.equal(activity.interactionMode, 'evidence-led-hardware-diagnosis');
  assert.equal(activity.masteryDecision, 'not_assessed');
  assert.throws(() => createHardwareDiagnosticMissionAdapter('assessment'));
});
