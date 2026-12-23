import test from 'node:test';
import assert from 'node:assert/strict';
import { createPreparedTutorTurnLedger } from '../src/engines/preparedTutorTurnLedger.js';
import {
  createConversation,
  appendConversationMessage,
  prepareConversationalTutorTurn,
  acceptTutorProviderResult,
  acceptTutorProviderResultThroughGate
} from '../src/engines/conversationalTutorOrchestrator.js';
import { createTutorProviderResponseGate } from '../src/engines/tutorProviderResponseGate.js';

const conversationInput = {
  conversationId: 'conversation-1',
  academyId: 'maths',
  conceptId: 'fractions',
  learningObjective: 'Explain numerator and denominator',
  activityType: 'practice',
  assessmentMode: 'supported',
  createdAt: '2026-12-22T10:00:00.000Z'
};


function createTestLedger() {
  const records = new Map();
  const store = {
    async get(key) {
      const value = records.get(key);
      return value ? structuredClone(value) : null;
    },
    async putIfAbsent(key, value) {
      if (records.has(key)) return { created: false, record: structuredClone(records.get(key)) };
      records.set(key, structuredClone(value));
      return { created: true, record: structuredClone(value) };
    }
  };
  return createPreparedTutorTurnLedger({ store });
}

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

test('returns a structured rejection when a conversation loses required pedagogical context', async () => {
  const conversation = createConversation(conversationInput).conversation;
  delete conversation.conceptId;
  const result = await prepareConversationalTutorTurn({
    conversation,
    userMessage,
    ledger: createTestLedger()
  });
  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('concept_id_required'));
});

test('returns a structured rejection when pedagogical context is blank', async () => {
  const conversation = createConversation(conversationInput).conversation;
  conversation.learningObjective = '   ';
  const result = await prepareConversationalTutorTurn({
    conversation,
    userMessage,
    ledger: createTestLedger()
  });
  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('learning_objective_required'));
});

test('accepts every activity type supported by the canonical conversation core', async () => {
  for (const activityType of [
    'lesson', 'practice', 'assessment', 'simulation', 'lab',
    'project', 'discussion', 'creative', 'transfer'
  ]) {
    const conversation = createConversation({ ...conversationInput, activityType }).conversation;
    const result = await prepareConversationalTutorTurn({
      conversation,
      userMessage: { ...userMessage, messageId: 'message-' + activityType },
      ledger: createTestLedger()
    });
    assert.notEqual(result.status, 'rejected', 'activity type rejected: ' + activityType);
  }
});

test('rejects unsupported activity type before writing to the prepared-turn ledger', async () => {
  const conversation = createConversation(conversationInput).conversation;
  conversation.activityType = 'unknown-activity';
  let prepareCalls = 0;
  const ledger = { async prepare() { prepareCalls += 1; return { status: 'created' }; } };
  const result = await prepareConversationalTutorTurn({ conversation, userMessage, ledger });
  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('unsupported_activity_type'));
  assert.equal(prepareCalls, 0);
});

test('rejects invalid assessment mode before writing to the prepared-turn ledger', async () => {
  const conversation = createConversation(conversationInput).conversation;
  conversation.assessmentMode = 'unknown-mode';
  let prepareCalls = 0;
  const ledger = { async prepare() { prepareCalls += 1; return { status: 'created' }; } };
  const result = await prepareConversationalTutorTurn({ conversation, userMessage, ledger });
  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('invalid_assessment_mode'));
  assert.equal(prepareCalls, 0);
});

test('prepares a provider-neutral turn request without calling or selecting a provider', async () => {
  const conversation = createConversation(conversationInput).conversation;
  const result = await prepareConversationalTutorTurn({
    conversation,
    userMessage,
    learnerState: { attemptCount: 1 },
    ledger: createTestLedger()
  });
  assert.equal(result.status, 'prepared');
  assert.equal(result.conversation.messages.length, 1);
  assert.equal(result.providerRequest.provider, null);
  assert.equal(result.providerRequest.assessmentMode, 'supported');
  assert.equal(result.providerRequest.answerPolicy, 'withhold');
  assert.equal(result.providerRequest.masteryDecision, 'not_assessed');
  assert.equal(result.providerRequest.messages.length, 1);
});

test('does not create a provider request during independent assessment', async () => {
  const conversation = createConversation({
    ...conversationInput,
    activityType: 'assessment',
    assessmentMode: 'independent'
  }).conversation;
  const result = await prepareConversationalTutorTurn({
    conversation,
    userMessage,
    learnerState: { attemptCount: 2 },
    ledger: createTestLedger()
  });
  assert.equal(result.status, 'reflection_only');
  assert.equal(result.providerRequest, null);
  assert.equal(result.policy.answerPolicy, 'withhold');
  assert.equal(result.policy.masteryDecision, 'not_assessed');
});

test('keeps every activity in independent mode reflection-only with no provider request', async () => {
  for (const activityType of [
    'lesson', 'practice', 'assessment', 'simulation', 'lab',
    'project', 'discussion', 'creative', 'transfer'
  ]) {
    const conversation = createConversation({
      ...conversationInput,
      conversationId: 'independent-' + activityType,
      activityType,
      assessmentMode: 'independent'
    }).conversation;
    const result = await prepareConversationalTutorTurn({
      conversation,
      userMessage: { ...userMessage, messageId: 'independent-message-' + activityType },
      ledger: createTestLedger()
    });
    assert.equal(result.status, 'reflection_only', 'unexpected status for ' + activityType);
    assert.equal(result.providerRequest, null, 'provider request created for ' + activityType);
    assert.equal(result.learningEvidence, 'none');
    assert.equal(result.policy.masteryDecision, 'not_assessed');
  }
});

test('keeps supported assessment activity reflection-only without creating a provider request', async () => {
  const conversation = createConversation({
    ...conversationInput,
    activityType: 'assessment',
    assessmentMode: 'supported'
  }).conversation;
  const result = await prepareConversationalTutorTurn({
    conversation,
    userMessage,
    ledger: createTestLedger()
  });
  assert.equal(result.status, 'reflection_only');
  assert.equal(result.providerRequest, null);
  assert.equal(result.learningEvidence, 'none');
  assert.equal(result.policy.answerPolicy, 'withhold');
});

test('rejects provider output even if a caller fabricates a request for independent mode', () => {
  const result = acceptTutorProviderResult({
    providerRequest: {
      requestId: 'independent-request',
      assessmentMode: 'independent',
      answerPolicy: 'withhold'
    },
    providerResult: {
      requestId: 'independent-request',
      content: 'Indice de réflexion',
      outputKind: 'question',
      sourceRefs: [],
      uncertainty: 'unknown'
    }
  });
  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('provider_output_not_allowed_by_policy'));
});

test('rejects an assistant-authored message as a learner turn', async () => {
  const conversation = createConversation(conversationInput).conversation;
  const result = await prepareConversationalTutorTurn({
    conversation,
    userMessage: { ...userMessage, role: 'assistant' }
  });
  assert.equal(result.status, 'rejected');
});

test('accepts provider output only as an unverified candidate, never as learning evidence', async () => {
  const conversation = createConversation(conversationInput).conversation;
  const prepared = await prepareConversationalTutorTurn({
    conversation,
    userMessage,
    learnerState: { attemptCount: 1 },
    ledger: createTestLedger()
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

test('rejects mismatched, factual or malformed provider results', async () => {
  const conversation = createConversation(conversationInput).conversation;
  const prepared = await prepareConversationalTutorTurn({
    conversation,
    userMessage,
    learnerState: { attemptCount: 1 },
    ledger: createTestLedger()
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


test('keeps an omitted-turnId retry idempotent within its auto-derived user turn', () => {
  const conversation = createConversation(conversationInput).conversation;
  const first = appendConversationMessage({ conversation, message: userMessage });
  const retry = appendConversationMessage({ conversation: first.conversation, message: userMessage });

  assert.equal(first.status, 'accepted');
  assert.equal(retry.status, 'duplicate');
  assert.equal(retry.conversation.messages.length, 1);
  assert.equal(retry.conversation.messages[0].turnId, 'turn-1');
});

test('derives the next turn after an assistant continuation and rejects cross-turn message id reuse', () => {
  const conversation = createConversation(conversationInput).conversation;
  const firstUser = appendConversationMessage({ conversation, message: userMessage });
  const assistant = appendConversationMessage({
    conversation: firstUser.conversation,
    message: {
      messageId: 'assistant-1',
      role: 'assistant',
      content: 'Reprenons ensemble.',
      createdAt: '2026-12-22T10:00:02.000Z'
    }
  });
  assert.equal(assistant.status, 'accepted');
  assert.equal(assistant.conversation.messages[1].turnId, 'turn-1');

  const nextUser = appendConversationMessage({
    conversation: assistant.conversation,
    message: {
      ...userMessage,
      messageId: 'message-2',
      content: 'J’ai une autre question.',
      createdAt: '2026-12-22T10:00:03.000Z'
    }
  });
  assert.equal(nextUser.status, 'accepted');
  assert.equal(nextUser.conversation.messages[2].turnId, 'turn-2');

  const reusedId = appendConversationMessage({
    conversation: nextUser.conversation,
    message: { ...userMessage, turnId: 'turn-2' }
  });
  assert.equal(reusedId.status, 'rejected');
  assert.ok(reusedId.errors.includes('message_id_conflict'));
});

test('requires assistant continuation in the same derived turn before accepting another learner turn', () => {
  const conversation = createConversation(conversationInput).conversation;
  const firstUser = appendConversationMessage({ conversation, message: userMessage });
  const wrongAssistant = appendConversationMessage({
    conversation: firstUser.conversation,
    message: {
      messageId: 'assistant-wrong',
      role: 'assistant',
      turnId: 'turn-2',
      content: 'Réponse.',
      createdAt: '2026-12-22T10:00:02.000Z'
    }
  });
  assert.equal(wrongAssistant.status, 'rejected');
  assert.ok(wrongAssistant.errors.includes('assistant_turn_mismatch'));

  const correctAssistant = appendConversationMessage({
    conversation: firstUser.conversation,
    message: {
      messageId: 'assistant-correct',
      role: 'assistant',
      content: 'Réponse.',
      createdAt: '2026-12-22T10:00:02.000Z'
    }
  });
  assert.equal(correctAssistant.status, 'accepted');
  assert.equal(correctAssistant.conversation.messages[1].turnId, 'turn-1');

  const repeatedTurn = appendConversationMessage({
    conversation: correctAssistant.conversation,
    message: {
      messageId: 'message-2',
      role: 'user',
      turnId: 'turn-1',
      content: 'Encore une question.',
      createdAt: '2026-12-22T10:00:03.000Z'
    }
  });
  assert.equal(repeatedTurn.status, 'rejected');
  assert.ok(repeatedTurn.errors.includes('turn_already_completed'));
});


test('preparing the same learner turn twice replays the original policy and provider request', async () => {
  const records = new Map();
  const store = {
    async get(key) {
      const value = records.get(key);
      return value ? structuredClone(value) : null;
    },
    async putIfAbsent(key, value) {
      if (records.has(key)) return { created: false, record: structuredClone(records.get(key)) };
      records.set(key, structuredClone(value));
      return { created: true, record: structuredClone(value) };
    }
  };
  const ledger = createPreparedTutorTurnLedger({ store });
  const conversation = createConversation(conversationInput).conversation;
  const first = await prepareConversationalTutorTurn({
    conversation,
    userMessage,
    learnerState: { attemptCount: 1 },
    ledger
  });
  const retry = await prepareConversationalTutorTurn({
    conversation: first.conversation,
    userMessage,
    learnerState: { attemptCount: 99 },
    ledger
  });

  assert.equal(first.status, 'prepared');
  assert.equal(retry.status, 'duplicate');
  assert.equal(retry.conversation.messages.length, 1);
  assert.equal(retry.providerRequest.requestId, first.providerRequest.requestId);
  assert.deepEqual(retry.providerRequest, first.providerRequest);
  assert.deepEqual(retry.policy, first.policy);
  assert.equal(retry.learningEvidence, 'none');
});


test('prepares provider requests with the complete identity required by the stale-response gate', async () => {
  const conversation = createConversation(conversationInput).conversation;
  const prepared = await prepareConversationalTutorTurn({
    conversation,
    userMessage,
    learnerState: { attemptCount: 1 },
    ledger: createTestLedger()
  });

  assert.equal(prepared.status, 'prepared');
  assert.equal(prepared.providerRequest.conversationId, conversation.conversationId);
  assert.equal(prepared.providerRequest.messageId, userMessage.messageId);
  assert.equal(prepared.providerRequest.turnId, 'turn-1');
  assert.equal(
    prepared.providerRequest.contextFingerprint,
    JSON.stringify({
      schemaVersion: 1,
      academyId: conversationInput.academyId,
      conceptId: conversationInput.conceptId,
      learningObjective: conversationInput.learningObjective,
      activityType: conversationInput.activityType,
      assessmentMode: conversationInput.assessmentMode
    })
  );
});


test('routes an orchestrator-prepared provider response through the active-turn gate', async () => {
  const conversation = createConversation(conversationInput).conversation;
  const prepared = await prepareConversationalTutorTurn({
    conversation,
    userMessage,
    learnerState: { attemptCount: 1 },
    ledger: createTestLedger()
  });
  const providerResult = {
    requestId: prepared.providerRequest.requestId,
    conversationId: prepared.providerRequest.conversationId,
    messageId: prepared.providerRequest.messageId,
    turnId: prepared.providerRequest.turnId,
    contextFingerprint: prepared.providerRequest.contextFingerprint,
    content: 'Quelle différence observes-tu entre les deux nombres ?',
    outputKind: 'question',
    sourceRefs: [],
    uncertainty: 'not_applicable'
  };
  const gate = createTutorProviderResponseGate({
    store: {
      async putIfAbsentForActiveTurn({ requestId, expectedIdentity, receipt }) {
        assert.equal(requestId, prepared.providerRequest.requestId);
        assert.deepEqual(expectedIdentity, {
          conversationId: prepared.providerRequest.conversationId,
          messageId: prepared.providerRequest.messageId,
          turnId: prepared.providerRequest.turnId,
          contextFingerprint: prepared.providerRequest.contextFingerprint
        });
        return { status: 'created', record: receipt };
      }
    },
    turnAuthority: {
      async getActiveTurn() {
        return {
          conversationId: prepared.providerRequest.conversationId,
          messageId: prepared.providerRequest.messageId,
          turnId: prepared.providerRequest.turnId,
          contextFingerprint: prepared.providerRequest.contextFingerprint,
          status: 'active'
        };
      }
    }
  });

  const accepted = await acceptTutorProviderResultThroughGate({
    providerRequest: prepared.providerRequest,
    providerResult,
    responseGate: gate
  });
  assert.equal(accepted.status, 'candidate_unverified');
  assert.equal(accepted.renderable, false);
  assert.equal(accepted.learningEvidence, 'none');
  assert.equal(accepted.masteryDecision, 'not_assessed');
});


test('fails closed when the response gate is missing or unavailable', async () => {
  const missing = await acceptTutorProviderResultThroughGate({
    providerRequest: {},
    providerResult: {}
  });
  assert.equal(missing.status, 'rejected');
  assert.ok(missing.errors.includes('provider_response_gate_required'));
  assert.equal(missing.renderable, false);
  assert.equal(missing.learningEvidence, 'none');

  const unavailable = await acceptTutorProviderResultThroughGate({
    providerRequest: {},
    providerResult: {},
    responseGate: {
      async accept() {
        throw new Error('store unavailable');
      }
    }
  });
  assert.equal(unavailable.status, 'rejected');
  assert.ok(unavailable.errors.includes('provider_response_gate_unavailable'));
  assert.equal(unavailable.renderable, false);
  assert.equal(unavailable.learningEvidence, 'none');
});

test('preserves stale-turn rejection from the response gate without local fallback', async () => {
  let gateCalls = 0;
  const stale = await acceptTutorProviderResultThroughGate({
    providerRequest: { requestId: 'request-old' },
    providerResult: { requestId: 'request-old' },
    responseGate: {
      async accept() {
        gateCalls += 1;
        return {
          status: 'rejected',
          errors: ['provider_response_stale_turn'],
          renderable: false,
          learningEvidence: 'none',
          masteryDecision: 'not_assessed'
        };
      }
    }
  });

  assert.equal(gateCalls, 1);
  assert.equal(stale.status, 'rejected');
  assert.ok(stale.errors.includes('provider_response_stale_turn'));
  assert.equal(stale.renderable, false);
  assert.equal(stale.learningEvidence, 'none');
});

test('rejects unknown response-gate outcomes', async () => {
  const invalid = await acceptTutorProviderResultThroughGate({
    providerRequest: {},
    providerResult: {},
    responseGate: {
      async accept() {
        return { status: 'accepted', renderable: true };
      }
    }
  });

  assert.equal(invalid.status, 'rejected');
  assert.ok(invalid.errors.includes('provider_response_gate_contract_invalid'));
  assert.equal(invalid.renderable, false);
  assert.equal(invalid.learningEvidence, 'none');
});
