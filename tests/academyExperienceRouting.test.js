import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('SVT academy launches its implemented Ecosystem Balance experience', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');

  assert.match(app, /import EcosystemBalanceExperience from ['"]\.\/components\/EcosystemBalanceExperience\.jsx['"]/);
  assert.match(app, /activeAcademyId === ['"]svt['"]\s*&&\s*<EcosystemBalanceExperience/);
});

test('Maths English launches its dedicated flagship campaign', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.match(app, /import FlagshipCampaignExperience from ['"]\.\/components\/FlagshipCampaignExperience\.jsx['"]/);
  assert.match(app, /\['maths-anglais', 'voltaire'\]\.includes\(activeAcademyId\) && <FlagshipCampaignExperience/);
});

test('academy routes no longer render the generic three-choice challenge wrapper', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /AcademyChallengeExperience/);
});
