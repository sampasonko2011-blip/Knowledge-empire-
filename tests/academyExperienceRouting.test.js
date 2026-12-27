import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('SVT academy launches its implemented Ecosystem Balance experience', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');

  assert.match(app, /import EcosystemBalanceExperience from ['"]\.\/components\/EcosystemBalanceExperience\.jsx['"]/);
  assert.match(app, /activeAcademyId === ['"]svt['"]\s*&&\s*<EcosystemBalanceExperience/);
});

test('Maths English launches its dedicated Equation Expedition campaign', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.match(app, /import EquationExpeditionExperience from ['"]\.\/components\/EquationExpeditionExperience\.jsx['"]/);
  assert.match(app, /activeAcademyId === ['"]maths-anglais['"]\s*&&\s*<EquationExpeditionExperience/);
});

test('Voltaire launches its dedicated Atelier des Mots campaign', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.match(app, /import AtelierDesMotsExperience from ['"]\.\/components\/AtelierDesMotsExperience\.jsx['"]/);
  assert.match(app, /activeAcademyId === ['"]voltaire['"]\s*&&\s*<AtelierDesMotsExperience/);
});

test('academy routes no longer render the generic three-choice challenge wrapper', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /AcademyChallengeExperience/);
});
