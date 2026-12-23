import test from 'node:test';
import assert from 'node:assert/strict';
import { createTutorProviderResponseGate } from '../src/engines/tutorProviderResponseGate.js';

const request = {
  requestId: 'conversation-1:message-1',
  conversationId: 'conversation-1',
  messageId: 'message-1',
  turnId: 'turn-1',
  contextFingerprint: 'ctx-v1',
  assessmentMode: 'supported',
  answerPolicy: 'withhold'
};
const result = {
  requestId: request.requestId,
  conversationId: request.conversationId,
  messageId: request.messageId,
  turnId: request.turnId,
  contextFingerprint: request.contextFingerprint,
  content: 'Quelle différence observes-tu ?',
  outputKind: 'question',
  sourceRefs: [],
  uncertainty: 'not_applicable'
};
const active = { ...request, status: 'active' };

function createStore() {
  const records = new Map();
  let activeTurn = structuredClone({ ...request, status: 'active' });
  return {
    async get(key) { return records.has(key) ? structuredClone(records.get(key)) : null; },
    async putIfAbsentForActiveTurn({ requestId, expectedIdentity, receipt }) {
      const matches = ['conversationId', 'messageId', 'turnId', 'contextFingerprint']
        .every(field => activeTurn[field] === expectedIdentity[field]) &&
        activeTurn.status === 'active';
      if (!matches) return { status: activeTurn.status === 'conflict' ? 'conflict' : 'stale_turn' };
      if (records.has(requestId)) return { status: 'duplicate', record: structuredClone(records.get(requestId)) };
      records.set(requestId, structuredClone(receipt));
      return { status: 'created', record: structuredClone(receipt) };
    },
    setActiveTurn(value) { activeTurn = structuredClone(value); }
  };
}

function createGate(store, authoritativeTurn = active) {
  return createTutorProviderResponseGate({
    store,
    turnAuthority: { async getActiveTurn() { return structuredClone(authoritativeTurn); } }
  });
}

test('rejects a response after the pedagogical context changes', async () => {
  const gate = createGate(createStore(), { ...active, contextFingerprint: 'ctx-v2' });
  const accepted = await gate.accept({ providerRequest: request, providerResult: result });
  assert.equal(accepted.status, 'rejected');
  assert.ok(accepted.errors.includes('provider_response_context_mismatch'));
});

test('rejects a response belonging to a superseded turn', async () => {
  const gate = createGate(createStore(), { ...active, turnId: 'turn-2', messageId: 'message-2' });
  const accepted = await gate.accept({ providerRequest: request, providerResult: result });
  assert.equal(accepted.status, 'rejected');
  assert.ok(accepted.errors.includes('provider_response_stale_turn'));
});

test('rejects a response after the active identity enters conflict', async () => {
  const gate = createGate(createStore(), { ...active, status: 'conflict' });
  const accepted = await gate.accept({ providerRequest: request, providerResult: result });
  assert.equal(accepted.status, 'rejected');
  assert.ok(accepted.errors.includes('provider_response_identity_conflict'));
});

test('treats an identical repeated response idempotently', async () => {
  const gate = createGate(createStore());
  const first = await gate.accept({ providerRequest: request, providerResult: result });
  const retry = await gate.accept({ providerRequest: request, providerResult: result });
  assert.equal(first.status, 'candidate_unverified');
  assert.equal(retry.status, 'duplicate');
  assert.equal(retry.renderable, false);
  assert.equal(retry.learningEvidence, 'none');
});

test('rejects a different payload reusing an already received response identity', async () => {
  const gate = createGate(createStore());
  await gate.accept({ providerRequest: request, providerResult: result });
  const changed = await gate.accept({ providerRequest: request, providerResult: { ...result, content: 'Une autre réponse.' } });
  assert.equal(changed.status, 'rejected');
  assert.ok(changed.errors.includes('provider_response_identity_conflict'));
});

test('uses the store atomic putIfAbsent contract across two gate instances', async () => {
  const store = createStore();
  const firstGate = createGate(store);
  const secondGate = createGate(store);
  const [first, second] = await Promise.all([
    firstGate.accept({ providerRequest: request, providerResult: result }),
    secondGate.accept({ providerRequest: request, providerResult: result })
  ]);
  assert.ok(['candidate_unverified', 'duplicate'].includes(first.status));
  assert.ok(['candidate_unverified', 'duplicate'].includes(second.status));
  assert.notEqual(first.status, second.status);
});

test('rejects out-of-order arrival when a newer turn is active', async () => {
  const gate = createGate(createStore(), { ...active, turnId: 'turn-3', messageId: 'message-3' });
  const accepted = await gate.accept({ providerRequest: request, providerResult: result });
  assert.equal(accepted.status, 'rejected');
  assert.ok(accepted.errors.includes('provider_response_stale_turn'));
});

test('requires an authoritative active-turn reader instead of caller-supplied state', async () => {
  assert.throws(
    () => createTutorProviderResponseGate({ store: createStore() }),
    /active_turn_authority_required/
  );
});

test('rejects a forged caller activeTurn when authority reports a newer turn', async () => {
  const gate = createTutorProviderResponseGate({
    store: createStore(),
    turnAuthority: {
      async getActiveTurn(conversationId) {
        assert.equal(conversationId, request.conversationId);
        return { ...active, turnId: 'turn-2', messageId: 'message-2' };
      }
    }
  });
  const accepted = await gate.accept({
    providerRequest: request,
    providerResult: result
  });
  assert.equal(accepted.status, 'rejected');
  assert.ok(accepted.errors.includes('provider_response_stale_turn'));
});


test('uses one atomic active-turn compare-and-receipt operation instead of a separate read and write', async () => {
  const records = new Map();
  let activeTurn = structuredClone(active);
  const store = {
    async putIfAbsentForActiveTurn({ requestId, expectedIdentity, receipt }) {
    async putIfAbsentForActiveTurn({ requestId, expectedIdentity, receipt }) {
      const matches = ['conversationId', 'messageId', 'turnId', 'contextFingerprint']
        .every(field => activeTurn[field] === expectedIdentity[field]) && activeTurn.status === 'active';
      if (!matches) return { status: 'stale_turn' };
      if (records.has(requestId)) return { status: 'duplicate', record: records.get(requestId) };
      records.set(requestId, receipt);
      return { status: 'created', record: receipt };
    },
    setActiveTurn(value) { activeTurn = structuredClone(value); }
  };
  const gate = createTutorProviderResponseGate({
    store,
    turnAuthority: {
      async getActiveTurn() {
        const snapshot = structuredClone(activeTurn);
        store.setActiveTurn({ ...activeTurn, turnId: 'turn-new', messageId: 'message-new' });
        return snapshot;
      }
    }
  });
  const accepted = await gate.accept({ providerRequest: request, providerResult: result });
  assert.equal(accepted.status, 'rejected');
  assert.ok(accepted.errors.includes('provider_response_stale_turn'));
});

test('fails closed when atomic active-turn receipt transaction reports an unknown outcome', async () => {
  const store = {
    async putIfAbsentForActiveTurn() { return { status: 'unknown' }; },
    async putIfAbsentForActiveTurn() { return { status: 'unknown' }; }
  };
  const gate = createTutorProviderResponseGate({
    store,
    turnAuthority: { async getActiveTurn() { return structuredClone(active); } }
  });
  const accepted = await gate.accept({ providerRequest: request, providerResult: result });
  assert.equal(accepted.status, 'rejected');
  assert.ok(accepted.errors.includes('provider_response_store_contract_invalid'));
});
