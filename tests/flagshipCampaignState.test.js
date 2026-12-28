import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createFlagshipCampaignState,
  submitFlagshipMission,
  advanceFlagshipMission
} from '../src/games/flagshipCampaignState.js';

test('flagship campaigns unlock the next chapter only after a correct mission', () => {
 const initial=createFlagshipCampaignState('maths-anglais');
 const wrong=submitFlagshipMission(initial,{missionId:'poster-budget',modelId:'four-packs-minus-delivery',answer:'29',explanationId:'multiply-then-add'});
 assert.equal(wrong.status,'retry');
 assert.equal(wrong.state.missionIndex,0);
 const correct=submitFlagshipMission(initial,{missionId:'poster-budget',modelId:'four-packs-plus-delivery',answer:'29',explanationId:'multiply-then-add'});
 assert.equal(correct.status,'mission_complete');
 assert.equal(correct.state.missionIndex,0);
 const advanced=advanceFlagshipMission(correct.state);
 assert.equal(advanced.missionIndex,1);
 assert.equal(correct.state.completedMissionIds.length,1);
});

test('flagship campaigns award stars once per chapter and complete after three chapters', () => {
 let state=createFlagshipCampaignState('maths-anglais');
 const attempts=[
  {missionId:'poster-budget',modelId:'four-packs-plus-delivery',answer:'29',explanationId:'multiply-then-add'},
  {missionId:'sensor-calibration',modelId:'rate-times-time',answer:'42',explanationId:'unit-rate'},
  {missionId:'bridge-design',modelId:'twelve-plus-two-x',answer:'9',explanationId:'isolate-x'}
 ];
 for(const attempt of attempts){
  const outcome=submitFlagshipMission(state,attempt);
  assert.equal(outcome.status,'mission_complete');
  state=advanceFlagshipMission(outcome.state);
 }
 assert.equal(state.missionIndex,3);
 assert.equal(state.completedMissionIds.length,3);
 assert.equal(state.stars,9);
 assert.equal(submitFlagshipMission(state,{}).status,'campaign_complete');
});

test('Voltaire campaign checks contextual edits before unlocking a chapter', () => {
 const initial=createFlagshipCampaignState('voltaire');
 const wrong=submitFlagshipMission(initial,{missionId:'accords-en-scene',edits:{verb:'est',participle:'arrivées'}});
 assert.equal(wrong.status,'retry');
 const correct=submitFlagshipMission(initial,{missionId:'accords-en-scene',edits:{verb:'sont',participle:'arrivées'}});
 assert.equal(correct.status,'mission_complete');
 assert.equal(correct.state.missionIndex,0);
 assert.equal(advanceFlagshipMission(correct.state).missionIndex,1);
});

test('campaign state fails closed for unsupported academies', () => {
 assert.equal(createFlagshipCampaignState('unknown'),null);
 assert.equal(submitFlagshipMission(null,{}).status,'invalid_state');
});

test('flagship campaign cannot skip a chapter before it is completed', () => {
 const state=createFlagshipCampaignState('voltaire');
 assert.equal(advanceFlagshipMission(state).missionIndex,0);
});

test('attempt payload cannot override the active campaign chapter identity', () => {
 const state=createFlagshipCampaignState('maths-anglais');
 const outcome=submitFlagshipMission(state,{
  missionId:'bridge-design',
  modelId:'four-packs-plus-delivery',
  answer:'29',
  explanationId:'multiply-then-add'
 });
 assert.equal(outcome.status,'mission_complete');
 assert.deepEqual(outcome.state.completedMissionIds,['poster-budget']);
});


test('Voltaire campaign accepts the flat edit selections produced by its live experience UI', () => {
 const state=createFlagshipCampaignState('voltaire');
 const outcome=submitFlagshipMission(state,{verb:'sont',participle:'arrivées'});
 assert.equal(outcome.status,'mission_complete');
 assert.equal(outcome.result.score,100);
 assert.deepEqual(outcome.state.completedMissionIds,['accords-en-scene']);
});


test('flagship campaign rejects forged progress that skips the completed mission prefix', () => {
 const forged={
  ...createFlagshipCampaignState('maths-anglais'),
  missionIndex:1,
  completedMissionIds:[],
  attempts:0,
  stars:0
 };
 const outcome=submitFlagshipMission(forged,{
  modelId:'rate-times-time',
  answer:'42',
  explanationId:'unit-rate'
 });
 assert.equal(outcome.status,'invalid_state');
 assert.deepEqual(outcome.state,forged);
 assert.equal(advanceFlagshipMission(forged),forged);
});

test('flagship campaign rejects impossible counters and duplicate completion history', () => {
 const base=createFlagshipCampaignState('voltaire');
 const invalidStates=[
  {...base,attempts:-1},
  {...base,stars:1},
  {...base,completedMissionIds:['accords-en-scene']},
  {...base,completedMissionIds:['accords-en-scene','accords-en-scene']}
 ];
 for(const forged of invalidStates){
  assert.equal(submitFlagshipMission(forged,{verb:'sont',participle:'arrivées'}).status,'invalid_state');
  assert.equal(advanceFlagshipMission(forged),forged);
 }
});
