import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createConversationRouteSessionState,
  getConversationRouteSessionStorageKey,
  restoreConversationRouteSession,
  saveConversationRouteSession,
  resetConversationRouteSession
} from '../src/games/conversationRoutePersistence.js';
import { listConversationRouteScenarios } from '../src/games/conversationRoute.js';

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); },
    values
  };
}

test('Conversation Route starts with a clean, guided session state', () => {
  assert.deepEqual(createConversationRouteSessionState(), {
    version: 1,
    scenarioIndex: 0,
    selectedOptionId: null,
    submittedOptionId: null,
    consecutiveSuccesses: 0
  });
});

test('Conversation Route saves and restores the current scenario and selected unsubmitted answer', () => {
  const storage = memoryStorage();
  const state = {
    version: 1,
    scenarioIndex: 1,
    selectedOptionId: 'understandable-error',
    submittedOptionId: null,
    consecutiveSuccesses: 1
  };
  assert.equal(saveConversationRouteSession(state, storage), true);
  assert.deepEqual(restoreConversationRouteSession(storage), state);
});

test('Conversation Route restores a submitted response without changing its saved answer identity', () => {
  const storage = memoryStorage();
  const state = {
    version: 1,
    scenarioIndex: 0,
    selectedOptionId: 'polite-directions',
    submittedOptionId: 'polite-directions',
    consecutiveSuccesses: 1
  };
  assert.equal(saveConversationRouteSession(state, storage), true);
  assert.deepEqual(restoreConversationRouteSession(storage), state);
});

test('Conversation Route rejects malformed, out-of-range and foreign option state', () => {
  const key = getConversationRouteSessionStorageKey();
  const invalid = [
    '{not-json',
    JSON.stringify({ version: 1, scenarioIndex: 99, selectedOptionId: null, submittedOptionId: null, consecutiveSuccesses: 0 }),
    JSON.stringify({ version: 1, scenarioIndex: 0, selectedOptionId: 'foreign-option', submittedOptionId: null, consecutiveSuccesses: 0 }),
    JSON.stringify({ version: 1, scenarioIndex: 0, selectedOptionId: 'polite-directions', submittedOptionId: 'foreign-option', consecutiveSuccesses: 1 }),
    JSON.stringify({ version: 1, scenarioIndex: 0, selectedOptionId: 'polite-directions', submittedOptionId: 'polite-directions', consecutiveSuccesses: 0 }),
    JSON.stringify({ version: 1, scenarioIndex: 0, selectedOptionId: null, submittedOptionId: null, consecutiveSuccesses: -1 }),
    JSON.stringify({ version: 2, scenarioIndex: 0, selectedOptionId: null, submittedOptionId: null, consecutiveSuccesses: 0 })
  ];
  for (const raw of invalid) {
    assert.deepEqual(
      restoreConversationRouteSession(memoryStorage({ [key]: raw })),
      createConversationRouteSessionState()
    );
  }
});

test('Conversation Route rejects state whose consecutive success count conflicts with submitted outcome', () => {
  const key = getConversationRouteSessionStorageKey();
  const partial = {
    version: 1,
    scenarioIndex: 1,
    selectedOptionId: 'understandable-error',
    submittedOptionId: 'understandable-error',
    consecutiveSuccesses: 2
  };
  assert.deepEqual(
    restoreConversationRouteSession(memoryStorage({ [key]: JSON.stringify(partial) })),
    createConversationRouteSessionState()
  );
});

test('Conversation Route reset removes only its own save', () => {
  const key = getConversationRouteSessionStorageKey();
  const storage = memoryStorage({ [key]: 'save', 'other-game': 'keep' });
  assert.equal(resetConversationRouteSession(storage), true);
  assert.equal(storage.getItem(key), null);
  assert.equal(storage.getItem('other-game'), 'keep');
});

test('Conversation Route falls back safely when browser storage is unavailable or throws', () => {
  const broken = {
    getItem() { throw new Error('blocked'); },
    setItem() { throw new Error('blocked'); },
    removeItem() { throw new Error('blocked'); }
  };
  const fresh = createConversationRouteSessionState();
  assert.deepEqual(restoreConversationRouteSession(broken), fresh);
  assert.equal(saveConversationRouteSession(fresh, broken), false);
  assert.equal(resetConversationRouteSession(broken), false);
});

test('Conversation Route validates options against the selected scenario only', () => {
  const scenarios = listConversationRouteScenarios();
  assert.ok(scenarios[0].options.some(option => option.id === 'polite-directions'));
  assert.ok(!scenarios[1].options.some(option => option.id === 'polite-directions'));
  const key = getConversationRouteSessionStorageKey();
  const state = {
    version: 1,
    scenarioIndex: 1,
    selectedOptionId: 'polite-directions',
    submittedOptionId: null,
    consecutiveSuccesses: 0
  };
  assert.deepEqual(
    restoreConversationRouteSession(memoryStorage({ [key]: JSON.stringify(state) })),
    createConversationRouteSessionState()
  );
});
