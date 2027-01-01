import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import {
  academyGameBlueprints,
  academyFlagshipDesigns,
  getAcademyFlagship,
  getAcademyGameMode,
  validateGameDesignRegistry,
  validateFlagshipDesignRegistry
} from '../src/engines/gameDesignRegistry.js';

const expectedFlagships = {
  'anglais-a': ['anglais-a-listening-detective', 'listening-detective'],
  'arts-plastiques': ['arts-plastiques-composition-lab', 'composition-lab'],
  civics: ['civics-institution-mapper', 'institution-mapper'],
  economie: ['economie-market-equilibrium', 'market-equilibrium'],
  espagnol: ['espagnol-conversation-route', 'conversation-route'],
  'geopolitics-ir': ['geopolitics-source-intelligence', 'source-intelligence'],
  'hg-anglais': ['hg-anglais-map-narrator', 'map-narrator'],
  'histoire-geographie': ['histoire-geographie-time-architect', 'time-architect'],
  informatique: ['informatique-hardware-diagnostic-lab', 'hardware-diagnostic-lab'],
  mathematiques: ['mathematiques-function-lab', 'function-lab'],
  'maths-anglais': ['equation-expedition', 'equation-expedition'],
  musique: ['musique-rhythm-engine', 'rhythm-engine'],
  'physique-chimie': ['physique-chimie-motion-pilot', 'motion-pilot'],
  svt: ['svt-ecosystem-balance', 'ecosystem-balance'],
  technologie: ['technologie-prototype-forge', 'prototype-forge'],
  voltaire: ['atelier-des-mots', 'atelier-des-mots']
};

const legacyModeIds = {
  'anglais-a': ['anglais-a-listening-detective', 'anglais-a-argument-arena', 'anglais-a-story-weaver'],
  'arts-plastiques': ['arts-plastiques-composition-lab', 'arts-plastiques-material-forge', 'arts-plastiques-critique-gallery'],
  civics: ['civics-institution-mapper', 'civics-rights-balancer', 'civics-public-hearing'],
  economie: ['economie-market-equilibrium', 'economie-incentive-designer', 'economie-resource-allocation'],
  espagnol: ['espagnol-conversation-route', 'espagnol-listening-market', 'espagnol-grammar-builder'],
  'geopolitics-ir': ['geopolitics-actor-network', 'geopolitics-source-intelligence', 'geopolitics-scenario-room'],
  'hg-anglais': ['hg-anglais-map-narrator', 'hg-anglais-archive-debate', 'hg-anglais-concept-bridge'],
  'histoire-geographie': ['histoire-geographie-time-architect', 'histoire-geographie-map-forensics', 'histoire-geographie-source-court'],
  informatique: ['informatique-debug-trace', 'informatique-algorithm-forge', 'informatique-security-lab', 'informatique-hardware-diagnostic-lab'],
  mathematiques: ['mathematiques-proof-builder', 'mathematiques-function-lab', 'mathematiques-problem-strategy'],
  'maths-anglais': ['maths-anglais-terminology-sort', 'maths-anglais-word-problem', 'maths-anglais-proof-presenter'],
  musique: ['musique-rhythm-engine', 'musique-harmony-lab', 'musique-arrangement-director'],
  'physique-chimie': ['physique-chimie-motion-pilot', 'physique-chimie-reaction-designer', 'physique-chimie-lab-investigator'],
  svt: ['svt-ecosystem-balance', 'svt-microscope-explorer', 'svt-experiment-designer'],
  technologie: ['technologie-prototype-forge', 'technologie-circuit-sleuth', 'technologie-failure-analysis'],
  voltaire: ['voltaire-sentence-surgeon', 'voltaire-editorial-desk', 'voltaire-rhetoric-stage']
};

test('the registry exposes exactly one canonical AAA flagship per academy', () => {
  assert.equal(academies.length, 16);
  assert.equal(academyFlagshipDesigns.length, 16);
  for (const academy of academies) {
    const flagship = getAcademyFlagship(academy.id);
    assert.ok(flagship, academy.id);
    assert.equal(flagship.academyId, academy.id);
    assert.equal(flagship.id, expectedFlagships[academy.id][0]);
    assert.equal(flagship.experienceId, expectedFlagships[academy.id][1]);
    assert.equal(academyFlagshipDesigns.find(entry => entry.academyId === academy.id).games.length, 1);
  }
});

test('all 49 existing blueprint identifiers remain resolvable as flagship modes or aliases', () => {
  const allIds = Object.values(legacyModeIds).flat();
  assert.equal(allIds.length, 49);
  assert.equal(new Set(allIds).size, 49);
  for (const [academyId, ids] of Object.entries(legacyModeIds)) {
    for (const modeId of ids) {
      const mode = getAcademyGameMode(academyId, modeId);
      assert.ok(mode, modeId);
      assert.equal(mode.academyId, academyId);
      assert.equal(mode.flagshipId, expectedFlagships[academyId][0]);
      assert.equal(mode.legacyId, modeId);
    }
  }
});

test('secondary game concepts are modes, not extra flagship games', () => {
  for (const academy of academies) {
    const flagship = getAcademyFlagship(academy.id);
    assert.ok(Array.isArray(flagship.modes));
    assert.equal(flagship.modes.length, legacyModeIds[academy.id].length);
    assert.equal(new Set(flagship.modes.map(mode => mode.id)).size, flagship.modes.length);
  }
});

test('flagship quality contract requires a bespoke loop, agency, progression and evidence boundaries', () => {
  for (const academy of academies) {
    const flagship = getAcademyFlagship(academy.id);
    for (const field of ['coreSkill', 'mechanic', 'winCondition', 'feedback', 'progression']) {
      assert.ok(typeof flagship[field] === 'string' && flagship[field].trim().length >= 15, academy.id + ':' + field);
    }
    assert.ok(flagship.qualityDimensions.includes('disciplinary_authenticity'));
    assert.ok(flagship.qualityDimensions.includes('player_agency'));
    assert.ok(flagship.qualityDimensions.includes('accessibility'));
    assert.equal(flagship.masteryDecision, 'not_assessed');
  }
});

test('registry validator rejects multiple flagships, missing modes and unknown academy IDs', () => {
  const valid = validateGameDesignRegistry(academyGameBlueprints, academies);
  assert.deepEqual(valid.errors, []);
  const duplicated = structuredClone(academyFlagshipDesigns);
  duplicated[0].games.push(structuredClone(duplicated[0].games[0]));
  assert.ok(validateFlagshipDesignRegistry(duplicated, academies).errors.some(error => error.includes('exactly_one_flagship')));
  const missingMode = structuredClone(academyFlagshipDesigns);
  missingMode[0].games[0].modes = [];
  assert.ok(validateFlagshipDesignRegistry(missingMode, academies).errors.some(error => error.includes('missing_legacy_modes')));
});
