import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import {
  flagshipGamePortfolio,
  getAcademyFlagship,
  getFlagshipMode,
  validateFlagshipPortfolio,
  evaluateFlagshipQuality
} from '../src/engines/flagshipGamePortfolio.js';
import { academyGameDesigns } from '../src/engines/gameDesignRegistry.js';

const REQUIRED_DIMENSIONS = [
  'disciplinaryAuthenticity',
  'coreLoop',
  'playerAgency',
  'mechanicalDepth',
  'missionDesign',
  'feedback',
  'progressionReplayability',
  'accessibility',
  'responsiveInputs',
  'reliabilitySaveResume',
  'performancePolish',
  'evidenceIntegrity'
];

test('portfolio contains exactly one canonical flagship for each of the 16 academies', () => {
  assert.equal(academies.length, 16);
  assert.equal(flagshipGamePortfolio.length, 16);
  assert.deepEqual(validateFlagshipPortfolio(flagshipGamePortfolio, academies).errors, []);
  assert.deepEqual(
    flagshipGamePortfolio.map(item => item.academyId).sort(),
    academies.map(item => item.id).sort()
  );
  for (const academy of academies) {
    const game = getAcademyFlagship(academy.id);
    assert.ok(game, 'missing canonical flagship for ' + academy.id);
    assert.equal(flagshipGamePortfolio.filter(item => item.academyId === academy.id).length, 1);
    assert.ok(game.experienceId);
    assert.ok(game.coreSkill);
    assert.ok(game.coreLoop);
    assert.ok(game.modes.length >= 2);
  }
});

test('all 49 legacy academy blueprint IDs are preserved as modes under their academy flagship', () => {
  const legacy = academyGameDesigns.flatMap(design =>
    design.games.map(game => ({ academyId: design.academyId, id: game.id }))
  );
  assert.equal(legacy.length, 49);
  const preserved = flagshipGamePortfolio.flatMap(game =>
    game.modes.map(mode => ({ academyId: game.academyId, id: mode.id }))
  );
  assert.equal(preserved.length, 49);
  assert.equal(new Set(preserved.map(item => item.id)).size, 49);
  for (const blueprint of legacy) {
    const mode = getFlagshipMode(blueprint.academyId, blueprint.id);
    assert.ok(mode, 'legacy blueprint not preserved: ' + blueprint.id);
    assert.equal(mode.legacyBlueprintId, blueprint.id);
  }
});

test('the two existing bespoke campaigns remain the canonical game identities', () => {
  assert.equal(getAcademyFlagship('maths-anglais').id, 'equation-expedition');
  assert.equal(getAcademyFlagship('voltaire').id, 'atelier-des-mots');
});

test('unknown academy and mode lookups fail closed', () => {
  assert.equal(getAcademyFlagship('unknown-academy'), null);
  assert.equal(getFlagshipMode('unknown-academy', 'unknown-mode'), null);
  assert.equal(getFlagshipMode('anglais-a', 'unknown-mode'), null);
});

test('portfolio validator rejects duplicate flagships, duplicate modes and missing academy coverage', () => {
  const duplicate = [...flagshipGamePortfolio, structuredClone(flagshipGamePortfolio[0])];
  assert.ok(validateFlagshipPortfolio(duplicate, academies).errors.some(error => error.includes('duplicate')));
  const missing = flagshipGamePortfolio.filter(item => item.academyId !== 'voltaire');
  assert.ok(validateFlagshipPortfolio(missing, academies).errors.some(error => error.includes('missing_academy')));
  const brokenMode = structuredClone(flagshipGamePortfolio);
  brokenMode[0].modes.push(structuredClone(brokenMode[0].modes[0]));
  assert.ok(validateFlagshipPortfolio(brokenMode, academies).errors.some(error => error.includes('duplicate_mode')));
});

test('AAA quality remains UNPROVEN when evidence is missing even if a numeric score is supplied', () => {
  const dimensions = Object.fromEntries(REQUIRED_DIMENSIONS.map(key => [key, { score: 4 }]));
  const result = evaluateFlagshipQuality({ dimensions });
  assert.equal(result.status, 'UNPROVEN');
  assert.equal(result.validatedDimensions, 0);
  assert.equal(result.requiredDimensions, 12);
});

test('AAA quality is VALIDATED only when all 12 dimensions have score at least 3 and evidence', () => {
  const dimensions = Object.fromEntries(REQUIRED_DIMENSIONS.map(key => [
    key,
    { score: 3, evidence: [{ type: 'test', reference: 'evidence/' + key, method: 'repeatable verification' }] }
  ]));
  const result = evaluateFlagshipQuality({ dimensions });
  assert.equal(result.status, 'VALIDATED');
  assert.equal(result.validatedDimensions, 12);
  assert.equal(result.requiredDimensions, 12);
});

test('AAA quality is REJECTED when any evidenced dimension scores below 3', () => {
  const dimensions = Object.fromEntries(REQUIRED_DIMENSIONS.map(key => [
    key,
    { score: key === 'accessibility' ? 2 : 3, evidence: [{ type: 'test', reference: 'evidence/' + key, method: 'repeatable verification' }] }
  ]));
  const result = evaluateFlagshipQuality({ dimensions });
  assert.equal(result.status, 'REJECTED');
  assert.ok(result.failedDimensions.includes('accessibility'));
});

test('AAA quality rejects invalid scores and evidence references', () => {
  const dimensions = Object.fromEntries(REQUIRED_DIMENSIONS.map(key => [
    key,
    { score: 5, evidence: [{ type: 'test', reference: ' ', method: 'verification' }] }
  ]));
  const result = evaluateFlagshipQuality({ dimensions });
  assert.equal(result.status, 'UNPROVEN');
  assert.equal(result.validatedDimensions, 0);
});
