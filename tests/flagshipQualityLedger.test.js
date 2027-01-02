import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { flagshipGamePortfolio } from '../src/engines/flagshipGamePortfolio.js';
import {
  REQUIRED_FLAGSHIP_QUALITY_DIMENSIONS,
  flagshipQualityLedger,
  getFlagshipQualityRecord,
  validateFlagshipQualityLedger
} from '../src/engines/flagshipQualityLedger.js';

test('quality ledger contains one honest baseline record for each of the 16 canonical flagships', () => {
  assert.equal(academies.length, 16);
  assert.equal(flagshipQualityLedger.length, 16);
  assert.deepEqual(validateFlagshipQualityLedger(), []);
  for (const game of flagshipGamePortfolio) {
    const record = getFlagshipQualityRecord(game.id);
    assert.ok(record, game.id);
    assert.equal(record.academyId, game.academyId);
    assert.equal(record.flagshipId, game.id);
    assert.equal(record.status, 'UNPROVEN');
    assert.equal(record.validatedDimensions, 0);
    assert.equal(record.requiredDimensions, 12);
  }
});

test('every flagship dimension starts UNPROVEN with no invented score or evidence', () => {
  assert.equal(REQUIRED_FLAGSHIP_QUALITY_DIMENSIONS.length, 12);
  for (const record of flagshipQualityLedger) {
    assert.deepEqual(Object.keys(record.dimensions).sort(), [...REQUIRED_FLAGSHIP_QUALITY_DIMENSIONS].sort());
    for (const [key, dimension] of Object.entries(record.dimensions)) {
      assert.equal(dimension.status, 'UNPROVEN', record.flagshipId + ':' + key);
      assert.equal(dimension.score, null, record.flagshipId + ':' + key);
      assert.deepEqual(dimension.evidence, [], record.flagshipId + ':' + key);
    }
  }
});

test('ledger validation rejects duplicate, missing and orphan flagship records', () => {
  const duplicate = [...flagshipQualityLedger, structuredClone(flagshipQualityLedger[0])];
  assert.ok(validateFlagshipQualityLedger(duplicate).includes('duplicate_flagship:' + flagshipQualityLedger[0].flagshipId));
  const missing = flagshipQualityLedger.slice(1);
  assert.ok(validateFlagshipQualityLedger(missing).includes('missing_flagship:' + flagshipQualityLedger[0].flagshipId));
  const orphan = [...flagshipQualityLedger, {
    ...structuredClone(flagshipQualityLedger[0]),
    flagshipId: 'unknown-flagship',
    academyId: 'unknown-academy'
  }];
  assert.ok(validateFlagshipQualityLedger(orphan).includes('unknown_flagship:unknown-flagship'));
});
