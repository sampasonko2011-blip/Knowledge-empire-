import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Geopolitics Source Intelligence is mounted by the academy application route', async () => {
  const app = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  assert.match(app, /import SourceIntelligenceExperience from ['"]\.\/components\/SourceIntelligenceExperience\.jsx['"]/);
  assert.match(app, /activeAcademyId === ['"]geopolitics-ir['"].*SourceIntelligenceExperience/s);
});

test('Geopolitics Source Intelligence has responsive component styling', async () => {
  const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(styles, /\.source-intelligence\s*\{/);
  assert.match(styles, /@media\s*\(max-width:\s*760px\)[\s\S]*\.source-intelligence/);
});

test('Geopolitics labels provisional evidence as provisional, not unsupported', async () => {
  const component = await readFile(new URL('../src/components/SourceIntelligenceExperience.jsx', import.meta.url), 'utf8');
  assert.match(component, /result\.verdict === 'provisional'\s*\?\s*'Conclusion provisoire'/);
});
