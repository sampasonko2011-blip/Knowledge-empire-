import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Vite configures the React automatic JSX runtime for all academy routes', async () => {
  const config = await readFile(new URL('../vite.config.js', import.meta.url), 'utf8');
  assert.match(config, /from ['"]@vitejs\/plugin-react['"]/);
  assert.match(config, /plugins\s*:\s*\[\s*react\(\)\s*\]/);
});
