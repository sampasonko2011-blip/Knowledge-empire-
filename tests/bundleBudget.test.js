import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkBundleBudget } from '../scripts/check-bundle-budget.js';

test('bundle budget accepts an entry bundle below the configured ceiling', async () => {
  const root = await mkdtemp(join(tmpdir(), 'ke-bundle-budget-'));
  try {
    const assetsDir = join(root, 'assets');
    await mkdir(assetsDir);
    await writeFile(join(assetsDir, 'index-test123.js'), Buffer.alloc(600 * 1024));
    const result = await checkBundleBudget({ assetsDir, maxBytes: 700 * 1024 });
    assert.equal(result.ok, true);
    assert.equal(result.bytes, 600 * 1024);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('bundle budget rejects an entry bundle above the configured ceiling', async () => {
  const root = await mkdtemp(join(tmpdir(), 'ke-bundle-budget-'));
  try {
    const assetsDir = join(root, 'assets');
    await mkdir(assetsDir);
    await writeFile(join(assetsDir, 'index-test123.js'), Buffer.alloc(701 * 1024));
    const result = await checkBundleBudget({ assetsDir, maxBytes: 700 * 1024 });
    assert.equal(result.ok, false);
    assert.equal(result.overBy, 1024);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('bundle budget fails closed when the build has no unique entry bundle', async () => {
  const root = await mkdtemp(join(tmpdir(), 'ke-bundle-budget-'));
  try {
    const assetsDir = join(root, 'assets');
    await mkdir(assetsDir);
    await writeFile(join(assetsDir, 'vendor.js'), 'export {};');
    const result = await checkBundleBudget({ assetsDir });
    assert.equal(result.ok, false);
    assert.equal(result.reason, 'expected_exactly_one_entry_bundle');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
