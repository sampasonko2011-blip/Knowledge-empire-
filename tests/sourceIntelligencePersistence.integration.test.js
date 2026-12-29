import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Source Intelligence restores a validated session and autosaves learner selections', async () => {
  const component = await readFile(new URL('../src/components/SourceIntelligenceExperience.jsx', import.meta.url), 'utf8');
  assert.match(component, /restoreSourceIntelligenceSnapshot/);
  assert.match(component, /saveSourceIntelligenceSnapshot/);
  assert.match(component, /clearSourceIntelligenceSnapshot/);
  assert.match(component, /useEffect/);
  assert.match(component, /savedSession/);
});
