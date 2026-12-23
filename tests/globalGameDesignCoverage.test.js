import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { academyGameDesigns } from '../src/engines/gameDesignRegistry.js';
import { buildGlobalKnowledgeValidationReport } from '../src/engines/globalKnowledgeValidationEngine.js';

test('global report validates all academy game blueprints without claiming runtime implementation', () => {
  const report = buildGlobalKnowledgeValidationReport();

  assert.equal(report.gameDesign.status, 'valid');
  assert.equal(report.gameDesign.expectedAcademies, academies.length);
  assert.equal(report.gameDesign.registeredAcademies, academies.length);
  assert.equal(report.gameDesign.validAcademies, academies.length);
  const registeredBlueprintCount = academyGameDesigns.reduce((total, entry) => total + entry.games.length, 0);
  assert.equal(report.gameDesign.expectedGames, registeredBlueprintCount);
  assert.equal(report.gameDesign.minimumExpectedGames, academies.length * 3);
  assert.equal(report.gameDesign.definedGames, registeredBlueprintCount);
  assert.equal(report.gameDesign.validGames, registeredBlueprintCount);
  assert.equal(report.gameDesign.blueprintStatus, 'design_blueprint_only');
  assert.equal(report.gameDesign.runtimeStatus, 'not_verified');
  assert.ok(report.coverageGaps.includes('game_runtime_not_verified'));
  assert.equal(report.structuralStatus, 'valid');
});

test('global report detects a missing academy game blueprint', () => {
  const designs = academyGameDesigns.filter((entry) => entry.academyId !== academies[0].id);
  const report = buildGlobalKnowledgeValidationReport({ gameDesigns: designs });

  assert.equal(report.gameDesign.status, 'invalid');
  assert.equal(report.gameDesign.registeredAcademies, academies.length - 1);
  assert.equal(report.gameDesign.validAcademies, academies.length - 1);
  assert.ok(report.errors.includes('invalid_game_design_registry:missing_academy:' + academies[0].id));
  assert.equal(report.structuralStatus, 'invalid');
});

test('global report rejects duplicate academy game blueprints', () => {
  const designs = [...academyGameDesigns, academyGameDesigns[0]];
  const report = buildGlobalKnowledgeValidationReport({ gameDesigns: designs });

  assert.equal(report.gameDesign.status, 'invalid');
  assert.equal(report.gameDesign.entryCount, academies.length + 1);
  assert.equal(report.gameDesign.validAcademies, academies.length - 1);
  assert.ok(report.errors.includes('invalid_game_design_registry:unknown_or_duplicate_academy'));
  assert.equal(report.structuralStatus, 'invalid');
});

test('global report rejects malformed game mechanics and keeps runtime status unverified', () => {
  const designs = structuredClone(academyGameDesigns);
  designs[0].games[0].mechanic = 'too short';
  const report = buildGlobalKnowledgeValidationReport({ gameDesigns: designs });

  assert.equal(report.gameDesign.status, 'invalid');
  assert.equal(report.gameDesign.validAcademies, academies.length - 1);
  assert.ok(report.errors.includes('invalid_game_design_registry:duplicate_or_weak_mechanic:' + academies[0].id));
  assert.equal(report.gameDesign.runtimeStatus, 'not_verified');
});

test('global report handles a non-array game design registry without throwing', () => {
  const report = buildGlobalKnowledgeValidationReport({ gameDesigns: null });

  assert.equal(report.gameDesign.status, 'invalid');
  assert.equal(report.gameDesign.entryCount, 0);
  assert.ok(report.errors.includes('invalid_game_design_registry:registry_must_be_array'));
  assert.equal(report.structuralStatus, 'invalid');
});

test('global report counts an expandable academy game portfolio without a fixed three-game ceiling', () => {
  const designs = structuredClone(academyGameDesigns);
  designs[0].games.push({
    id: 'anglais-a-pronunciation-studio',
    title: 'Pronunciation Studio',
    coreSkill: 'Pronunciation and prosody',
    mechanic: 'Record and compare short utterances while manipulating stress, rhythm, connected speech and intonation contours.',
    winCondition: 'Produce an intelligible utterance matching the requested communicative intent.',
    feedback: 'Highlights stress placement, rhythm and intelligibility with actionable replay guidance.',
    progression: 'Moves from isolated sounds to connected speech, spontaneous turns and varied accents.'
  });
  const report = buildGlobalKnowledgeValidationReport({ gameDesigns: designs });
  assert.equal(report.gameDesign.status, 'valid');
  const baselineBlueprintCount = academyGameDesigns.reduce((total, entry) => total + entry.games.length, 0);
  assert.equal(report.gameDesign.expectedGames, baselineBlueprintCount + 1);
  assert.equal(report.gameDesign.definedGames, baselineBlueprintCount + 1);
  assert.equal(report.gameDesign.validGames, baselineBlueprintCount + 1);
  assert.equal(report.gameDesign.runtimeStatus, 'not_verified');
});
