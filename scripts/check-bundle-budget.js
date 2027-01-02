import { readdir, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export async function checkBundleBudget({
  assetsDir = resolve(process.cwd(), 'dist/assets'),
  maxBytes = 700 * 1024
} = {}) {
  const files = (await readdir(assetsDir)).filter(name => /^index-[\w-]+\.js$/.test(name));
  if (files.length !== 1) {
    return { ok: false, reason: 'expected_exactly_one_entry_bundle', files, maxBytes };
  }
  const bytes = (await stat(resolve(assetsDir, files[0]))).size;
  return {
    ok: bytes <= maxBytes,
    file: files[0],
    bytes,
    maxBytes,
    overBy: Math.max(0, bytes - maxBytes)
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const result = await checkBundleBudget();
  if (!result.ok) {
    console.error('[bundle-budget] FAIL', JSON.stringify(result));
    process.exitCode = 1;
  } else {
    console.log('[bundle-budget] PASS', JSON.stringify(result));
  }
}
