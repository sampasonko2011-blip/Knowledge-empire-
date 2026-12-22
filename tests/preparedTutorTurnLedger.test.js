import test from 'node:test';
import assert from 'node:assert/strict';
import { createPreparedTutorTurnLedger } from '../src/engines/preparedTutorTurnLedger.js';

function createMemoryStore() {
  const records = new Map();
  return {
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
}

const identity = {
  conversationId: 'conversation-1',
  message: {
    messageId: 'message-1',
    role: 'user',
    content: 'Help me understand fractions.',
    createdAt: '2026-12-22T10:00:01.000Z'
  }
};

test('stores one immutable prepared request and replays it when learner state changes', async () => {
  const store = createMemoryStore();
  const ledger = createPreparedTutorTurnLedger({ store });
  const context = {
    academyId: 'academy-a',
    conceptId: 'fractions',
    learningObjective: 'compare-fractions',
    activityType: 'practice',
    assessmentMode: 'supported'
  };
  const first = await ledger.prepare({
    ...identity,
    context,
    createRequest: async () => ({ requestId: 'request-1', supportLevel: 'guided', learningEvidence: 'none' })
  });
  const retry = await ledger.prepare({
    ...identity,
    context,
    createRequest: async () => ({ requestId: 'request-2', supportLevel: 'direct', learningEvidence: 'none' })
  });

  assert.equal(first.status, 'prepared');
  assert.equal(retry.status, 'duplicate');
  assert.deepEqual(retry.record.request, first.record.request);
  assert.equal(retry.record.request.requestId, 'request-1');
});

test('rejects reuse of the same conversation and message identity with different message content', async () => {
  const ledger = createPreparedTutorTurnLedger({ store: createMemoryStore() });
  await ledger.prepare({
    ...identity,
    context: {
      academyId: 'academy-a',
      conceptId: 'fractions',
      learningObjective: 'compare-fractions',
      activityType: 'practice',
      assessmentMode: 'supported'
    },
    createRequest: async () => ({ requestId: 'request-1' })
  });
  const conflict = await ledger.prepare({
    ...identity,
    context: {
      academyId: 'academy-a',
      conceptId: 'fractions',
      learningObjective: 'compare-fractions',
      activityType: 'practice',
      assessmentMode: 'supported'
    },
    message: { ...identity.message, content: 'A different request.' },
    createRequest: async () => ({ requestId: 'request-2' })
  });

  assert.equal(conflict.status, 'conflict');
  assert.equal(conflict.record, undefined);
});

test('concurrent preparations persist exactly one winning request', async () => {
  const ledger = createPreparedTutorTurnLedger({ store: createMemoryStore() });
  let sequence = 0;
  const prepare = () => ledger.prepare({
    ...identity,
    context: {
      academyId: 'academy-a',
      conceptId: 'fractions',
      learningObjective: 'compare-fractions',
      activityType: 'practice',
      assessmentMode: 'supported'
    },
    createRequest: async () => {
      const requestId = 'request-' + (++sequence);
      await new Promise(resolve => setTimeout(resolve, 5));
      return { requestId, learningEvidence: 'none' };
    }
  });
  const [left, right] = await Promise.all([prepare(), prepare()]);

  assert.deepEqual([left.status, right.status].sort(), ['duplicate', 'prepared']);
  assert.deepEqual(left.record.request, right.record.request);
});

test('replays a prepared request from a reused storage adapter after ledger recreation', async () => {
  const store = createMemoryStore();
  const firstLedger = createPreparedTutorTurnLedger({ store });
  const first = await firstLedger.prepare({
    ...identity,
    context: {
      academyId: 'academy-a',
      conceptId: 'fractions',
      learningObjective: 'compare-fractions',
      activityType: 'practice',
      assessmentMode: 'supported'
    },
    createRequest: async () => ({ requestId: 'durable-request', learningEvidence: 'none' })
  });

  const restartedLedger = createPreparedTutorTurnLedger({ store });
  const resumed = await restartedLedger.get(identity.conversationId, identity.message.messageId);

  assert.equal(first.status, 'prepared');
  assert.deepEqual(resumed.request, first.record.request);
});

test('rejects reuse of the same message identity when one pedagogical context field changes', async () => {
  const ledger = createPreparedTutorTurnLedger({ store: createMemoryStore() });
  const context = {
    academyId: 'academy-a',
    conceptId: 'fractions',
    learningObjective: 'compare-fractions',
    activityType: 'practice',
    assessmentMode: 'supported'
  };
  await ledger.prepare({
    ...identity,
    context,
    createRequest: async () => ({ requestId: 'request-context-a' })
  });
  const conflict = await ledger.prepare({
    ...identity,
    context: { ...context, assessmentMode: 'independent' },
    createRequest: async () => ({ requestId: 'request-context-b' })
  });
  assert.equal(conflict.status, 'conflict');
});

test('rejects reuse across two ledger instances sharing an atomic store', async () => {
  const store = createMemoryStore();
  const firstLedger = createPreparedTutorTurnLedger({ store });
  const secondLedger = createPreparedTutorTurnLedger({ store });
  const contextA = {
    academyId: 'academy-a',
    conceptId: 'fractions',
    learningObjective: 'compare-fractions',
    activityType: 'practice',
    assessmentMode: 'supported'
  };
  const contextB = { ...contextA, conceptId: 'decimals' };
  const [first, second] = await Promise.all([
    firstLedger.prepare({
      ...identity,
      context: contextA,
      createRequest: async () => ({ requestId: 'instance-a' })
    }),
    secondLedger.prepare({
      ...identity,
      context: contextB,
      createRequest: async () => ({ requestId: 'instance-b' })
    })
  ]);
  assert.deepEqual([first.status, second.status].sort(), ['conflict', 'prepared']);
});

test('rejects a missing pedagogical context instead of creating an unscoped prepared turn', async () => {
  const ledger = createPreparedTutorTurnLedger({ store: createMemoryStore() });
  await assert.rejects(
    ledger.prepare({
      ...identity,
      createRequest: async () => ({ requestId: 'unscoped-request' })
    }),
    /valid_pedagogical_context_required/
  );
});

test('rejects a null pedagogical context instead of creating an unscoped prepared turn', async () => {
  const ledger = createPreparedTutorTurnLedger({ store: createMemoryStore() });
  await assert.rejects(
    ledger.prepare({
      ...identity,
      context: null,
      createRequest: async () => ({ requestId: 'null-context-request' })
    }),
    /valid_pedagogical_context_required/
  );
});

test('rejects incomplete pedagogical context rather than silently omitting identity fields', async () => {
  const ledger = createPreparedTutorTurnLedger({ store: createMemoryStore() });
  await assert.rejects(
    ledger.prepare({
      ...identity,
      context: { academyId: 'academy-a' },
      createRequest: async () => ({ requestId: 'invalid-context' })
    }),
    /valid_pedagogical_context_required/
  );
});

test('rejects reuse of the same message identity across different pedagogical contexts', async () => {
  const ledger = createPreparedTutorTurnLedger({ store: createMemoryStore() });
  await ledger.prepare({
    ...identity,
    context: {
      academyId: 'academy-a',
      conceptId: 'fractions',
      learningObjective: 'compare-fractions',
      activityType: 'practice',
      assessmentMode: 'supported'
    },
    createRequest: async () => ({ requestId: 'request-context-a' })
  });

  const conflict = await ledger.prepare({
    ...identity,
    context: {
      academyId: 'academy-b',
      conceptId: 'decimals',
      learningObjective: 'convert-decimals',
      activityType: 'assessment',
      assessmentMode: 'independent'
    },
    createRequest: async () => ({ requestId: 'request-context-b' })
  });

  assert.equal(conflict.status, 'conflict');
  assert.equal(conflict.record, undefined);
});
