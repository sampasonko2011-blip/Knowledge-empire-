import test from 'node:test';
import assert from 'node:assert/strict';
import { createRhythmEngineMissionAdapter } from '../src/games/rhythmEngineMissionAdapter.js';

test('Rhythm Engine adapter binds only music rhythm practice to its own blueprint', () => {
  const adapter = createRhythmEngineMissionAdapter();
  assert.equal(adapter.supports({
    academyId: 'musique',
    blueprint: { id: 'musique-rhythm-engine' },
    objectiveId: 'rhythm-pattern-and-subdivision'
  }), true);
  assert.equal(adapter.supports({
    academyId: 'maths-anglais',
    blueprint: { id: 'musique-rhythm-engine' },
    objectiveId: 'rhythm-pattern-and-subdivision'
  }), false);
  const activity = adapter.createActivity({
    blueprint: { id: 'musique-rhythm-engine' },
    objectiveId: 'rhythm-pattern-and-subdivision'
  });
  assert.equal(activity.activityId, 'rhythm-engine-session');
  assert.equal(activity.interactionMode, 'step_sequencing_and_auditory_pattern_comparison');
  assert.equal(activity.masteryDecision, 'not_assessed');
  assert.throws(() => createRhythmEngineMissionAdapter('assessment'), /practice_only/);
});
