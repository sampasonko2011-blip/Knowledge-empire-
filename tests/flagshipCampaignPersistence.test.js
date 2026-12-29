import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getFlagshipCampaignStorageKey,
  restoreFlagshipCampaignState,
  saveFlagshipCampaignState,
  resetFlagshipCampaignState
} from '../src/games/flagshipCampaignPersistence.js';
import { createFlagshipCampaignState, advanceFlagshipMission } from '../src/games/flagshipCampaignState.js';

function createMemoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

test('campaign storage keys are isolated by supported academy', () => {
  assert.equal(getFlagshipCampaignStorageKey('maths-anglais'), 'knowledge-empire:flagship-campaign:maths-anglais:v1');
  assert.equal(getFlagshipCampaignStorageKey('voltaire'), 'knowledge-empire:flagship-campaign:voltaire:v1');
  assert.equal(getFlagshipCampaignStorageKey('unknown'), null);
});

test('campaign state saves and restores the active chapter and score', () => {
  const storage = createMemoryStorage();
  let state = createFlagshipCampaignState('maths-anglais');
  state = { ...state, missionIndex: 1, completedMissionIds: ['poster-budget'], stars: 3, attempts: 4 };
  assert.equal(saveFlagshipCampaignState(state, storage), true);
  assert.deepEqual(restoreFlagshipCampaignState('maths-anglais', storage), state);
});

test('campaign restore fails closed to a fresh state when stored JSON is malformed', () => {
  const key = getFlagshipCampaignStorageKey('voltaire');
  const storage = createMemoryStorage({ [key]: '{not-json' });
  assert.deepEqual(restoreFlagshipCampaignState('voltaire', storage), createFlagshipCampaignState('voltaire'));
});

test('campaign restore rejects a skipped, reordered or mismatched chapter prefix', () => {
  const key = getFlagshipCampaignStorageKey('maths-anglais');
  const invalidStates = [
    { version: 1, academyId: 'maths-anglais', gameId: 'equation-expedition', missionIndex: 2, completedMissionIds: ['sensor-calibration'], stars: 3, attempts: 2 },
    { version: 1, academyId: 'maths-anglais', gameId: 'equation-expedition', missionIndex: 2, completedMissionIds: ['poster-budget', 'bridge-design'], stars: 6, attempts: 2 },
    { version: 1, academyId: 'voltaire', gameId: 'atelier-des-mots', missionIndex: 1, completedMissionIds: ['accords-en-scene'], stars: 2, attempts: 1 }
  ];
  for (const value of invalidStates) {
    const storage = createMemoryStorage({ [key]: JSON.stringify(value) });
    assert.deepEqual(restoreFlagshipCampaignState('maths-anglais', storage), createFlagshipCampaignState('maths-anglais'));
  }
});

test('campaign restore rejects invalid counters and impossible mission indexes', () => {
  const key = getFlagshipCampaignStorageKey('voltaire');
  const invalidStates = [
    { version: 1, academyId: 'voltaire', gameId: 'atelier-des-mots', missionIndex: 0, completedMissionIds: [], stars: -1, attempts: 0 },
    { version: 1, academyId: 'voltaire', gameId: 'atelier-des-mots', missionIndex: 4, completedMissionIds: [], stars: 0, attempts: 0 },
    { version: 1, academyId: 'voltaire', gameId: 'atelier-des-mots', missionIndex: 0, completedMissionIds: [], stars: 0, attempts: Number.MAX_SAFE_INTEGER + 1 }
  ];
  for (const value of invalidStates) {
    const storage = createMemoryStorage({ [key]: JSON.stringify(value) });
    assert.deepEqual(restoreFlagshipCampaignState('voltaire', storage), createFlagshipCampaignState('voltaire'));
  }
});

test('campaign reset removes only the selected academy save', () => {
  const mathKey = getFlagshipCampaignStorageKey('maths-anglais');
  const frenchKey = getFlagshipCampaignStorageKey('voltaire');
  const storage = createMemoryStorage({ [mathKey]: 'math-save', [frenchKey]: 'french-save' });
  assert.equal(resetFlagshipCampaignState('maths-anglais', storage), true);
  assert.equal(storage.getItem(mathKey), null);
  assert.equal(storage.getItem(frenchKey), 'french-save');
});

test('campaign save and restore remain safe when storage is unavailable', () => {
  const brokenStorage = {
    getItem() { throw new Error('storage blocked'); },
    setItem() { throw new Error('storage blocked'); },
    removeItem() { throw new Error('storage blocked'); }
  };
  const state = createFlagshipCampaignState('voltaire');
  assert.equal(saveFlagshipCampaignState(state, brokenStorage), false);
  assert.deepEqual(restoreFlagshipCampaignState('voltaire', brokenStorage), state);
  assert.equal(resetFlagshipCampaignState('voltaire', brokenStorage), false);
});

test('fully completed campaigns restore at the campaign finale', () => {
  const state = {
    academyId: 'voltaire',
    gameId: 'atelier-des-mots',
    missionIndex: 3,
    completedMissionIds: ['accords-en-scene', 'ponctuation-enquete', 'argumentation-publique'],
    stars: 9,
    attempts: 5
  };
  const storage = createMemoryStorage();
  assert.equal(saveFlagshipCampaignState(state, storage), true);
  assert.deepEqual(restoreFlagshipCampaignState('voltaire', storage), state);
  assert.equal(advanceFlagshipMission(state).missionIndex, 3);
});

test('campaign save and restore preserve a just-completed mission before advancing', () => {
 const storage=createMemoryStorage();
 const completed={
  academyId:'maths-anglais',
  gameId:'equation-expedition',
  missionIndex:0,
  completedMissionIds:['poster-budget'],
  stars:3,
  attempts:1
 };
 assert.equal(saveFlagshipCampaignState(completed,storage),true);
 assert.deepEqual(restoreFlagshipCampaignState('maths-anglais',storage),completed);
});
