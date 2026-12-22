import test from 'node:test';
import assert from 'node:assert/strict';

import {
  createTutorConversation,
  appendTutorMessage,
  getTutorConversationSnapshot
} from '../src/engines/tutorConversationCore.js';

const conversationInput = {
  conversationId: 'conversation-1',
  academyId: 'maths',
  conceptId: 'fractions',
  learningObjective: 'Explain equivalent fractions',
  activityType: 'lesson',
  assessmentMode: 'supported',
  createdAt: '2026-12-22T10:00:00.000Z'
};

test('creates a validated empty conversation with explicit learning scope', () => {
  const result = createTutorConversation(conversationInput);

  assert.equal(result.status, 'created');
  assert.equal(result.conversation.conversationId, 'conversation-1');
  assert.equal(result.conversation.messages.length, 0);
  assert.equal(result.conversation.assessmentMode, 'supported');
});

test('rejects missing or invalid conversation scope instead of inventing defaults', () => {
  const result = createTutorConversation({
    ...conversationInput,
    learningObjective: '   '
  });

  assert.equal(result.status, 'rejected');
  assert.ok(result.errors.includes('learning_objective_required'));
});

test('appends an ordered user message and then an assistant message', () => {
  const initial = createTutorConversation(conversationInput).conversation;
  const user = appendTutorMessage({
    conversation: initial,
    message: {
      messageId: 'message-1',
      turnId: 'turn-1',
      role: 'user',
      content: 'Je ne comprends pas les fractions équivalentes.',
      createdAt: '2026-12-22T10:00:01.000Z'
    }
  });

  assert.equal(user.status, 'accepted');
  assert.equal(user.conversation.messages.length, 1);

  const assistant = appendTutorMessage({
    conversation: user.conversation,
    message: {
      messageId: 'message-2',
      turnId: 'turn-1',
      role: 'assistant',
      content: 'Commençons par comparer deux représentations du même tout.',
      createdAt: '2026-12-22T10:00:02.000Z'
    }
  });

  assert.equal(assistant.status, 'accepted');
  assert.deepEqual(
    assistant.conversation.messages.map(message => message.role),
    ['user', 'assistant']
  );
});

test('rejects duplicate message identifiers and duplicate completed turn identifiers', () => {
  const initial = createTutorConversation(conversationInput).conversation;
  const user = appendTutorMessage({
    conversation: initial,
    message: {
      messageId: 'same-id',
      turnId: 'turn-1',
      role: 'user',
      content: 'Question',
      createdAt: '2026-12-22T10:00:01.000Z'
    }
  }).conversation;
  const assistant = appendTutorMessage({
    conversation: user,
    message: {
      messageId: 'assistant-id',
      turnId: 'turn-1',
      role: 'assistant',
      content: 'Réponse',
      createdAt: '2026-12-22T10:00:02.000Z'
    }
  }).conversation;

  const duplicate = appendTutorMessage({
    conversation: assistant,
    message: {
      messageId: 'same-id',
      turnId: 'turn-2',
      role: 'user',
      content: 'Autre question',
      createdAt: '2026-12-22T10:00:03.000Z'
    }
  });

  assert.equal(duplicate.status, 'rejected');
  assert.ok(duplicate.errors.includes('duplicate_message_id'));

  const repeatedTurn = appendTutorMessage({
    conversation: assistant,
    message: {
      messageId: 'message-3',
      turnId: 'turn-1',
      role: 'user',
      content: 'Question répétée',
      createdAt: '2026-12-22T10:00:03.000Z'
    }
  });

  assert.equal(repeatedTurn.status, 'rejected');
  assert.ok(repeatedTurn.errors.includes('turn_already_completed'));
});

test('enforces user-assistant alternation and monotonic timestamps', () => {
  const initial = createTutorConversation(conversationInput).conversation;
  const first = appendTutorMessage({
    conversation: initial,
    message: {
      messageId: 'message-1',
      turnId: 'turn-1',
      role: 'user',
      content: 'Question',
      createdAt: '2026-12-22T10:00:02.000Z'
    }
  }).conversation;

  const secondUser = appendTutorMessage({
    conversation: first,
    message: {
      messageId: 'message-2',
      turnId: 'turn-2',
      role: 'user',
      content: 'Deuxième question avant réponse',
      createdAt: '2026-12-22T10:00:03.000Z'
    }
  });

  assert.equal(secondUser.status, 'rejected');
  assert.ok(secondUser.errors.includes('assistant_response_required'));

  const backwardsTime = appendTutorMessage({
    conversation: first,
    message: {
      messageId: 'message-3',
      turnId: 'turn-1',
      role: 'assistant',
      content: 'Réponse',
      createdAt: '2026-12-22T10:00:01.000Z'
    }
  });

  assert.equal(backwardsTime.status, 'rejected');
  assert.ok(backwardsTime.errors.includes('message_timestamp_not_monotonic'));
});

test('returns defensive snapshots that cannot mutate stored conversation state', () => {
  const initial = createTutorConversation(conversationInput).conversation;
  const snapshot = getTutorConversationSnapshot(initial);

  snapshot.messages.push({ messageId: 'external', role: 'assistant' });
  snapshot.scope.conceptId = 'forged-concept';

  const fresh = getTutorConversationSnapshot(initial);
  assert.equal(fresh.messages.length, 0);
  assert.equal(fresh.scope.conceptId, 'fractions');
});


test('rejects a conversation whose updatedAt does not match its latest message', () => {
  const initial = createTutorConversation(conversationInput).conversation;
  const user = appendTutorMessage({
    conversation: initial,
    message: {
      messageId: 'message-1',
      turnId: 'turn-1',
      role: 'user',
      content: 'Question',
      createdAt: '2026-12-22T10:00:01.000Z'
    }
  }).conversation;
  const assistant = appendTutorMessage({
    conversation: user,
    message: {
      messageId: 'message-2',
      turnId: 'turn-1',
      role: 'assistant',
      content: 'Réponse',
      createdAt: '2026-12-22T10:00:02.000Z'
    }
  }).conversation;

  const tampered = { ...assistant, updatedAt: '2026-12-22T10:00:01.000Z' };
  const snapshot = getTutorConversationSnapshot(tampered);
  assert.equal(snapshot.status, 'rejected');
  assert.ok(snapshot.errors.includes('invalid_updated_at'));
});

test('rejects histories with missing, duplicated or non-contiguous message sequences', () => {
  const initial = createTutorConversation(conversationInput).conversation;
  const user = appendTutorMessage({
    conversation: initial,
    message: {
      messageId: 'message-1',
      turnId: 'turn-1',
      role: 'user',
      content: 'Question',
      createdAt: '2026-12-22T10:00:01.000Z'
    }
  }).conversation;
  const assistant = appendTutorMessage({
    conversation: user,
    message: {
      messageId: 'message-2',
      turnId: 'turn-1',
      role: 'assistant',
      content: 'Réponse',
      createdAt: '2026-12-22T10:00:02.000Z'
    }
  }).conversation;

  const tampered = {
    ...assistant,
    messages: assistant.messages.map((message, index) => ({
      ...message,
      sequence: index === 1 ? 3 : message.sequence
    }))
  };
  const snapshot = getTutorConversationSnapshot(tampered);
  assert.equal(snapshot.status, 'rejected');
  assert.ok(snapshot.errors.includes('invalid_message_sequence'));
});
