import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createConversation,
  appendConversationMessage,
  prepareConversationalTutorTurn,
  acceptTutorProviderResult
} from '../src/engines/conversationalTutorOrchestrator.js';

const conversationInput = {
  conversationId: 'conversation-1',
  academyId: 'maths',
  conceptId: 'fractions',
  learningObjective: 'Explain numerator and denominator',
  activityType: 'practice',
  assessmentMode: 'supported',
  createdAt: '2026-12-22T10:00:00.000Z'
};

const userMessage = {
  messageId: 'message-1',
  role: 'user',
  content: 'Je ne comprends pas la différence.',
  createdAt: '2026-12-22T10:00:01.000Z'
};

test('creates a versioned empty conversation with an explicit active state', () => {
  const result = createConversation(conversationInput);
  assert.equal(result.status, 'created');
  assert.equal(result.conversation.schemaVersion, '1.0.0');
  assert.equal(result.conversation.status, 'active');
  assert.deepEqual(result.conversation.messages, []);
  assert.equal(result.conversation.assessmentMode, 'supported');
});

test('rejects invalid timestamps and unsupported conversation modes', () => {
  assert.equal(createConversation({
    ...conversationInput,
    createdAt: 'yesterday'
  }).status, 'invalid_conversation');
  assert.equal(createConversation({
    ...conversationInput,
    assessmentMode: 'secret-answer-mode'
  }).status, 'invalid_conversation');
});

test('appends messages immutably and assigns monotonic sequence numbers', () => {
  const created = createConversation(conversationInput).conversation;
  const first = appendConversationMessage({ conversation: created, message: userMessage });
  assert.equal(first.status, 'accepted');
  assert.equal(first.conversation.messages.length, 1);
  assert.equal(first.conversation.messages[0].sequence, 1);
  assert.equal(created.messages.length, 0);
});

test('treats an identical repeated message idempotently and rejects conflicting reuse', () => {
  const created = createConversation(conversationInput).conversation;
  const first = appendConversationMessage({ conversation: created, message: userMessage });
  const duplicate = appendConversationMessage({ conversation: first.conversation, message: userMessage });
  assert.equal(duplicate.status, 'duplicate');
  const conflict = appendConversationMessage({
    conversation: first.conversation,
    message: { ...userMessage, content: 'A different message' }
  });
  assert.equal(conflict.status, 'rejected');
});

test('rejects unsupported roles, blank content and out-of-order timestamps', () => {
  const created = createConversation(conversationInput).conversation;
  assert.equal(appendConversationMessage({
    conversation: created,
    message: { ...userMessage, role: 'system' }
  }).status, 'rejected');
  assert.equal(appendConversationMessage({
    conversation: created,
    message: { ...userMessage, content: '   ' }
  }).status, 'rejected');
  const first = appendConversationMessage({ conversation: created, message: userMessage });
  assert.equal(appendConversationMessage({
    conversation: first.conversation,
    message: { ...userMessage, messageId: 'message-2', createdAt: '2026-12-22T09:59:00.000Z' }
  }).status, 'rejected');
});

test('prepares a provider-neutral turn request without calling or selecting a provider', () => {
  const conversation = createConversation(conversationInput).conversation;
  const result = prepareConversationalTutorTurn({
    conversation,
    userMessage,
    learnerState: { attemptCount: 1 }
  });
  assert.equal(result.status, 'prepared');
  assert.equal(result.conversation.messages.length, 1);
  assert.equal(result.providerRequest.provider, null);
  assert.equal(result.providerRequest.assessmentMode, 'supported');
  assert.equal(result.providerRequest.answerPolicy, 'withhold');
  assert.equal(result.providerRequest.masteryDecision, 'not_assessed');
  assert.equal(result.providerRequest.messages.length, 1);
});

test('does not create a provider request during independent assessment', () => {
  const conversation = createConversation({
    ...conversationInput,
    activityType: 'assessment',
    assessmentMode: 'independent'
  }).conversation;
  const result = prepareConversationalTutorTurn({
    conversation,
    userMessage,
    learnerState: { attemptCount: 2 }
  });
  assert.equal(result.status, 'reflection_only');
  assert.equal(result.providerRequest, null);
  assert.equal(result.policy.answerPolicy, 'withhold');
  assert.equal(result.policy.masteryDecision, 'not_assessed');
});

test('rejects an assistant-authored message as a learner turn', () => {
  const conversation = createConversation(conversationInput).conversation;
  const result = prepareConversationalTutorTurn({
    conversation,
    userMessage: { ...userMessage, role: 'assistant' }
  });
  assert.equal(result.status, 'rejected');
});

test('accepts provider output only as an unverified candidate, never as learning evidence', () => {
  const conversation = createConversation(conversationInput).conversation;
  const prepared = prepareConversationalTutorTurn({
    conversation,
    userMessage,
    learnerState: { attemptCount: 1 }
  });
  const accepted = acceptTutorProviderResult({
    providerRequest: prepared.providerRequest,
    providerResult: {
      requestId: prepared.providerRequest.requestId,
      content: 'Quelle différence observes-tu entre les deux nombres ?',
      outputKind: 'question',
      sourceRefs: [],
      uncertainty: 'not_applicable'
    }
  });
  assert.equal(accepted.status, 'candidate_unverified');
  assert.equal(accepted.renderable, false);
  assert.equal(accepted.learningEvidence, 'none');
  assert.equal(accepted.masteryDecision, 'not_assessed');
});

test('rejects mismatched, factual or malformed provider results', () => {
  const conversation = createConversation(conversationInput).conversation;
  const prepared = prepareConversationalTutorTurn({
    conversation,
    userMessage,
    learnerState: { attemptCount: 1 }
  });
  const mismatched = acceptTutorProviderResult({
    providerRequest: prepared.providerRequest,
    providerResult: {
      requestId: 'other-request',
      content: 'Question ?',
      outputKind: 'question',
      sourceRefs: [],
      uncertainty: 'unknown'
    }
  });
  assert.equal(mismatched.status, 'rejected');
  const factual = acceptTutorProviderResult({
    providerRequest: prepared.providerRequest,
    providerResult: {
      requestId: prepared.providerRequest.requestId,
      content: 'The answer is 3/4.',
      outputKind: 'factual_answer',
      sourceRefs: [],
      uncertainty: 'low'
    }
  });
  assert.equal(factual.status, 'rejected');
});


test('rejects reuse of a message id when the turn id differs', () => {
  const conversation = createConversation(conversationInput).conversation;
  const first = appendConversationMessage({
    conversation,
    message: { ...userMessage, turnId: 'turn-1' }
  });
  assert.equal(first.status, 'accepted');

  const conflictingReuse = appendConversationMessage({
    conversation: first.conversation,
    message: { ...userMessage, turnId: 'turn-2' }
  });

  assert.equal(conflictingReuse.status, 'rejected');
  assert.ok(conflictingReuse.errors.includes('message_id_conflict'));
});
