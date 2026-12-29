import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { academies } from '../src/data/academies.js';
import { hasPlayableAcademyExperience } from '../src/engines/gameDesignRegistry.js';

test('all 16 academies have a dedicated playable route in the application shell', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');

  assert.equal(academies.length, 16, 'the product scope is exactly 16 academies');
  assert.equal(new Set(academies.map(academy => academy.id)).size, 16, 'academy IDs must be unique');

  for (const academy of academies) {
    assert.equal(hasPlayableAcademyExperience(academy.id), true, academy.id);
    const directRoute = new RegExp(`activeAcademyId\\s*===\\s*['"]${academy.id}['"]`);
    const groupedRoute = new RegExp(`['"]${academy.id}['"]\\s*[,\\]]`);
    assert.ok(
      directRoute.test(app) || groupedRoute.test(app),
      `missing application route for academy: ${academy.id}`
    );
  }
});

test('Maths English and Voltaire share the dedicated flagship campaign route', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.match(app, /FlagshipCampaignExperience/);
  assert.match(app, /\['maths-anglais',\s*'voltaire'\]\.includes\(activeAcademyId\)/);
});
