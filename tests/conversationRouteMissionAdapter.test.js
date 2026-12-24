import test from 'node:test';
import assert from 'node:assert/strict';
import { createConversationRouteMissionAdapter } from '../src/games/conversationRouteMissionAdapter.js';

test('Conversation Route adapter supports only Spanish conversational practice', () => {
  const adapter = createConversationRouteMissionAdapter('practice');
  assert.equal(adapter.supports({
    academyId: 'espagnol',
    blueprint: { id: 'espagnol-conversation-route' },
    objectiveId: 'conversational-interaction'
  }), true);
  assert.equal(adapter.supports({
    academyId: 'anglais-a',
    blueprint: { id: 'espagnol-conversation-route' },
    objectiveId: 'conversational-interaction'
  }), false);
  const activity = adapter.createActivity({
    blueprint: { id: 'espagnol-conversation-route' },
    objectiveId: 'conversational-interaction'
  });
  assert.equal(activity.activityId, 'conversation-route-session');
  assert.deepEqual(activity.scenarioIds, ['station-directions', 'cafe-order', 'school-project']);
  assert.equal(activity.masteryDecision, 'not_assessed');
  assert.throws(() => createConversationRouteMissionAdapter('assessment'));
});

test('Conversation Route adapter rejects assessment activity types', () => {
  assert.throws(() => createConversationRouteMissionAdapter('assessment'), /practice_only/);
});
