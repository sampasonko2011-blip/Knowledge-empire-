import test from 'node:test';
import assert from 'node:assert/strict';
import {
  listSourceIntelligenceDossiers,
  evaluateSourceIntelligenceSubmission
} from '../src/games/sourceIntelligenceLab.js';

test('Source Intelligence Lab exposes fictional dossiers with traceable source metadata', () => {
  const dossiers = listSourceIntelligenceDossiers();
  assert.equal(dossiers.length, 3);
  for (const dossier of dossiers) {
    assert.ok(dossier.id);
    assert.ok(dossier.claims.length >= 2);
    assert.ok(dossier.sources.length >= 3);
    for (const source of dossier.sources) {
      assert.ok(source.id);
      assert.ok(source.origin);
      assert.ok(source.sourceType);
      assert.ok(source.publishedAt);
      assert.ok(source.limitations);
    }
  }
});

test('Source Intelligence Lab rewards triangulation over a single interested source', () => {
  const result = evaluateSourceIntelligenceSubmission({
    dossierId: 'delta-water-compact',
    claimId: 'monitoring-data-shared',
    selectedSourceIds: ['joint-communique', 'independent-monitor'],
    confidence: 'high'
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.verdict, 'supported');
  assert.equal(result.dimensions.corroboration, 'strong');
  assert.equal(result.dimensions.provenance, 'strong');
  assert.equal(result.dimensions.calibration, 'well_calibrated');
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'practice_only');
});

test('Source Intelligence Lab flags a confident claim based on a lone interested source', () => {
  const result = evaluateSourceIntelligenceSubmission({
    dossierId: 'delta-water-compact',
    claimId: 'intentional-data-withholding',
    selectedSourceIds: ['frontier-watch'],
    confidence: 'high'
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.verdict, 'provisional');
  assert.equal(result.dimensions.corroboration, 'limited');
  assert.equal(result.dimensions.calibration, 'overconfident');
  assert.match(result.feedback, /non vérifiée|ne suffisent|indice/i);
});

test('Source Intelligence Lab rejects invalid dossier, claim, source and confidence values', () => {
  assert.equal(evaluateSourceIntelligenceSubmission({ dossierId: 'missing', claimId: 'x', selectedSourceIds: [], confidence: 'high' }).status, 'invalid_submission');
  assert.equal(evaluateSourceIntelligenceSubmission({ dossierId: 'delta-water-compact', claimId: 'missing', selectedSourceIds: [], confidence: 'high' }).status, 'invalid_submission');
  assert.equal(evaluateSourceIntelligenceSubmission({ dossierId: 'delta-water-compact', claimId: 'monitoring-data-shared', selectedSourceIds: ['unknown'], confidence: 'high' }).status, 'invalid_submission');
  assert.equal(evaluateSourceIntelligenceSubmission({ dossierId: 'delta-water-compact', claimId: 'monitoring-data-shared', selectedSourceIds: [], confidence: 'certain' }).status, 'invalid_submission');
});

test('Source Intelligence Lab does not convert a practice result into mastery', () => {
  const result = evaluateSourceIntelligenceSubmission({
    dossierId: 'delta-water-compact',
    claimId: 'monitoring-data-shared',
    selectedSourceIds: ['joint-communique', 'independent-monitor'],
    confidence: 'high'
  });
  assert.equal(result.masteryDecision, 'not_assessed');
  assert.equal(result.learningEvidence, 'practice_only');
});

test('Source Intelligence verdict is derived from the learner selected evidence, not leaked from the answer key', () => {
  const result = evaluateSourceIntelligenceSubmission({
    dossierId: 'delta-water-compact',
    claimId: 'monitoring-data-shared',
    selectedSourceIds: ['frontier-watch'],
    confidence: 'high'
  });
  assert.equal(result.verdict, 'unverified');
  assert.equal(Object.hasOwn(result, 'expectedVerdict'), false);
  assert.equal(result.dimensions.corroboration, 'insufficient');
  assert.equal(result.dimensions.answerAlignment, 'needs_review');
});

test('Source Intelligence distinguishes provisional evidence from independent corroboration', () => {
  const single = evaluateSourceIntelligenceSubmission({
    dossierId: 'delta-water-compact',
    claimId: 'monitoring-data-shared',
    selectedSourceIds: ['joint-communique'],
    confidence: 'medium'
  });
  const triangulated = evaluateSourceIntelligenceSubmission({
    dossierId: 'delta-water-compact',
    claimId: 'monitoring-data-shared',
    selectedSourceIds: ['joint-communique', 'independent-monitor'],
    confidence: 'high'
  });
  assert.equal(single.verdict, 'provisional');
  assert.equal(single.dimensions.corroboration, 'limited');
  assert.equal(triangulated.verdict, 'supported');
  assert.equal(triangulated.dimensions.corroboration, 'strong');
});
