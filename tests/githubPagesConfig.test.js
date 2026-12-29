import test from 'node:test';
import assert from 'node:assert/strict';
import config from '../vite.config.js';

test('Vite builds assets under the GitHub Pages project path', () => {
  assert.equal(config.base, '/Knowledge-empire-/');
});
