import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import {
  academyGameDesigns,
  getAcademyGameDesign,
  validateGameDesignRegistry
} from '../src/engines/gameDesignRegistry.js';

test('every school academy has one domain-specific simulation blueprint', () => {
  assert.equal(academyGameDesigns.length, academies.length);
  for (const academy of academies) {
    const design = getAcademyGameDesign(academy.id);
    assert.ok(design, `missing design for ${academy.id}`);
    assert.equal(design.academyId, academy.id);
    assert.ok(design.simulation.environment.length > 0);
    assert.ok(design.simulation.mission.length > 0);
    assert.ok(design.simulation.observationMechanic.length > 0);
    assert.ok(design.simulation.solutionEvidence.length > 0);
  }
});

test('each academy has at least three distinct mini-game blueprints with real mechanics', () => {
  for (const academy of academies) {
    const design = getAcademyGameDesign(academy.id);
    const gameCount = design.games.length;
    assert.ok(gameCount >= 3, academy.id);
    assert.equal(new Set(design.games.map((game) => game.id)).size, gameCount);
    assert.equal(new Set(design.games.map((game) => game.coreSkill)).size, gameCount);
    assert.equal(new Set(design.games.map((game) => game.mechanic)).size, gameCount);
    for (const game of design.games) {
      assert.ok(game.title);
      assert.ok(game.mechanic.length >= 35);
      assert.ok(game.winCondition.length >= 15);
      assert.ok(game.feedback.length >= 15);
      assert.ok(game.progression.length >= 15);
    }
  }
});

test('registry rejects missing academies, duplicate mechanics and generic placeholder games', () => {
  const result = validateGameDesignRegistry(academyGameDesigns, academies);
  assert.deepEqual(result.errors, []);
  const broken = academyGameDesigns.map((entry) => ({
    ...entry,
    games: entry.academyId === academies[0].id
      ? [entry.games[0], entry.games[0], entry.games[2]]
      : entry.games
  }));
  assert.ok(validateGameDesignRegistry(broken, academies).errors.length > 0);
});

test('academy experience view model joins academy, simulation and games', async () => {
  const { getAcademyExperience } = await import('../src/engines/gameDesignRegistry.js');
  const academy = academies[0];
  const experience = getAcademyExperience(academy.id);
  assert.equal(experience.academy.id, academy.id);
  assert.ok(experience.games.length >= 3);
  assert.ok(experience.simulation.mission);
  assert.equal(getAcademyExperience('unknown-academy'), null);
});

test('registry supports portfolio growth beyond the three initial blueprints', () => {
  const expanded = structuredClone(academyGameDesigns);
  expanded[0].games.push({
    id: 'anglais-a-pronunciation-studio',
    title: 'Pronunciation Studio',
    coreSkill: 'Pronunciation and prosody',
    mechanic: 'Record and compare short utterances while manipulating stress, rhythm, connected speech and intonation contours.',
    winCondition: 'Produce an intelligible utterance matching the requested communicative intent.',
    feedback: 'Highlights stress placement, rhythm and intelligibility with actionable replay guidance.',
    progression: 'Moves from isolated sounds to connected speech, spontaneous turns and varied accents.'
  });
  assert.deepEqual(validateGameDesignRegistry(expanded, academies).errors, []);
  assert.equal(expanded[0].games.length, academyGameDesigns[0].games.length + 1);
});

test('every academy portfolio can grow beyond its initial three games', () => {
  const expanded = structuredClone(academyGameDesigns).map((entry) => ({
    ...entry,
    games: [...entry.games, {
      id: `${entry.academyId}-advanced-studio`,
      title: 'Advanced Studio',
      coreSkill: 'Advanced disciplinary synthesis',
      mechanic: 'Combine several discipline-specific representations and constraints to solve an unfamiliar multi-step challenge.',
      winCondition: 'Complete the challenge with a justified solution that satisfies all stated constraints.',
      feedback: 'Explains the strongest reasoning path and identifies unsupported steps or missed constraints.',
      progression: 'Introduces unfamiliar contexts, interacting constraints and more independent problem solving.'
    }]
  }));
  assert.deepEqual(validateGameDesignRegistry(expanded, academies).errors, []);
  for (let index = 0; index < expanded.length; index += 1) {
    const entry = expanded[index];
    assert.equal(entry.games.length, academyGameDesigns[index].games.length + 1);
    assert.equal(new Set(entry.games.map((game) => game.id)).size, entry.games.length);
    assert.equal(new Set(entry.games.map((game) => game.coreSkill)).size, entry.games.length);
    assert.equal(new Set(entry.games.map((game) => game.mechanic)).size, entry.games.length);
  }
});


test('playable academy experiences do not also present blueprint-only cards', async () => {
  const { hasPlayableAcademyExperience } = await import('../src/engines/gameDesignRegistry.js');
  assert.equal(hasPlayableAcademyExperience('civics'), true);
  assert.equal(hasPlayableAcademyExperience('anglais-a'), true);
  assert.equal(hasPlayableAcademyExperience('espagnol'), true);
  assert.equal(hasPlayableAcademyExperience('geopolitics-ir'), true);
  assert.equal(hasPlayableAcademyExperience('histoire-geographie'), true);
  assert.equal(hasPlayableAcademyExperience('unknown-academy'), false);
  assert.equal(hasPlayableAcademyExperience('musique'), true);
  const musicDesign = getAcademyGameDesign('musique');
  assert.ok(musicDesign.games.some(game => game.id === 'musique-rhythm-engine'));

});

test('HG English is registered as a playable academy when Map Narrator is integrated', async () => {
  const { hasPlayableAcademyExperience } = await import('../src/engines/gameDesignRegistry.js');
  assert.equal(hasPlayableAcademyExperience('hg-anglais'), true);
  const { getAcademyGameDesign } = await import('../src/engines/gameDesignRegistry.js');
  const design = getAcademyGameDesign('hg-anglais');
  assert.ok(design.games.some(game => game.id === 'hg-anglais-map-narrator'));
});

test('Maths English, Technology and Voltaire are routed to playable challenge experiences', async () => {
  const { hasPlayableAcademyExperience } = await import('../src/engines/gameDesignRegistry.js');
  for (const academyId of ['maths-anglais', 'technologie', 'voltaire']) {
    assert.equal(hasPlayableAcademyExperience(academyId), true);
  }
  const { listAcademyChallengeGames } = await import('../src/games/academyChallengeGames.js');
  for (const academyId of ['maths-anglais', 'technologie', 'voltaire']) {
    assert.equal(listAcademyChallengeGames(academyId).length, 3);
  }
});
