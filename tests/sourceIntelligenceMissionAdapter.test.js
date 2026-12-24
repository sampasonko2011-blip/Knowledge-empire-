import test from 'node:test';
import assert from 'node:assert/strict';
import { createSourceIntelligenceMissionAdapter } from '../src/games/sourceIntelligenceMissionAdapter.js';

test('Source Intelligence adapter supports only Geopolitics & IR source analysis practice', () => {
  const adapter = createSourceIntelligenceMissionAdapter('practice');
  assert.equal(adapter.supports({
    academyId: 'geopolitics-ir',
    blueprint: { id: 'geopolitics-source-intelligence' },
    objectiveId: 'source-evaluation'
  }), true);
  assert.equal(adapter.supports({
    academyId: 'civics',
    blueprint: { id: 'geopolitics-source-intelligence' },
    objectiveId: 'source-evaluation'
  }), false);
  const activity = adapter.createActivity({
    blueprint: { id: 'geopolitics-source-intelligence' },
    objectiveId: 'source-evaluation'
  });
  assert.equal(activity.activityId, 'source-intelligence-session');
  assert.deepEqual(activity.dossierIds, ['delta-water-compact', 'north-arc-ferry', 'meridian-grid']);
  assert.equal(activity.masteryDecision, 'not_assessed');
  assert.throws(() => createSourceIntelligenceMissionAdapter('assessment'), /practice_only/);
});
