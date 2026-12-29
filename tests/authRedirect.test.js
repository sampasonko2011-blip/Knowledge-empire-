import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAuthRedirectUrl } from '../src/utils/authRedirect.js';

test('preserves the repository subpath for GitHub Pages magic-link callbacks', () => {
  const redirect = buildAuthRedirectUrl({
    origin: 'https://sampasonko2011-blip.github.io',
    pathname: '/Knowledge-empire-/',
    search: '?preview=1',
    hash: '#old-fragment'
  });
  assert.equal(redirect, 'https://sampasonko2011-blip.github.io/Knowledge-empire-/');
});

test('uses the root path in local development', () => {
  assert.equal(
    buildAuthRedirectUrl({ origin: 'http://localhost:5173', pathname: '/' }),
    'http://localhost:5173/'
  );
});

test('rejects incomplete location input', () => {
  assert.throws(() => buildAuthRedirectUrl({ origin: 'not-a-url', pathname: '/' }));
});
