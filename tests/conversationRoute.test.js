import test from 'node:test';
import assert from 'node:assert/strict';
import {
  listConversationRouteScenarios,
  evaluateConversationTurn,
  getConversationScaffold
} from '../src/games/conversationRoute.js';

test('Conversation Route presents distinct communicative scenarios with contextual branches', () => {
  const scenarios = listConversationRouteScenarios();
  assert.deepEqual(scenarios.map(item => item.id), ['station-directions', 'cafe-order', 'school-project']);
  assert.equal(new Set(scenarios.map(item => item.communicativeGoal)).size, 3);
  assert.ok(scenarios.every(item => item.options.length >= 3));
  assert.ok(scenarios.every(item => item.options.some(option => option.nextTurn)));
});

test('Conversation Route evaluates meaning, grammar and register with explanatory feedback', () => {
  const result = evaluateConversationTurn({
    scenarioId: 'cafe-order',
    optionId: 'polite-request'
  });
  assert.equal(result.status, 'evaluated');
  assert.equal(result.communicativeOutcome, 'success');
  assert.equal(result.dimensions.meaning, 'met');
  assert.equal(result.dimensions.register, 'appropriate');
  assert.match(result.feedback, /por favor|cortesía|petición/i);
  assert.equal(result.learningEvidence, 'practice_only');
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('Conversation Route identifies a grammatically weak but understandable response', () => {
  const result = evaluateConversationTurn({
    scenarioId: 'cafe-order',
    optionId: 'understandable-error'
  });
  assert.equal(result.communicativeOutcome, 'partial');
  assert.equal(result.dimensions.meaning, 'met');
  assert.equal(result.dimensions.grammar, 'needs_revision');
  assert.match(result.feedback, /gramatical|conjugación|forma/i);
});

test('Conversation Route rejects unknown scenarios and forged response identifiers', () => {
  assert.equal(evaluateConversationTurn({ scenarioId: 'unknown', optionId: 'x' }).status, 'invalid_input');
  assert.equal(evaluateConversationTurn({ scenarioId: 'cafe-order', optionId: 'forged' }).status, 'invalid_input');
});

test('Conversation Route fades hints only after repeated successful turns', () => {
  assert.equal(getConversationScaffold({ consecutiveSuccesses: 0 }).level, 'guided');
  assert.equal(getConversationScaffold({ consecutiveSuccesses: 1 }).level, 'prompt');
  assert.equal(getConversationScaffold({ consecutiveSuccesses: 2 }).level, 'minimal');
  assert.equal(getConversationScaffold({ consecutiveSuccesses: 4 }).level, 'independent');
  assert.equal(getConversationScaffold({ consecutiveSuccesses: 1, lastOutcome: 'partial' }).level, 'guided');
});
