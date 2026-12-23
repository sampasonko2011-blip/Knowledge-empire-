function clone(value) {
  return structuredClone(value);
}

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

function identityKey(conversationId, messageId) {
  return JSON.stringify([conversationId, messageId]);
}

function messageFingerprint(message) {
  return JSON.stringify({
    messageId: message.messageId,
    role: message.role,
    content: message.content,
    createdAt: message.createdAt,
    turnId: message.turnId ?? null
  });
}

export function createPedagogicalContextFingerprint(context) {
  if (context === undefined || context === null) throw new TypeError('valid_pedagogical_context_required');
  if (!context || typeof context !== 'object' || Array.isArray(context)) throw new TypeError('valid_pedagogical_context_required');
  const fields = [
    'academyId',
    'conceptId',
    'learningObjective',
    'activityType',
    'assessmentMode'
  ];
  const normalized = {};
  for (const field of fields) {
    if (typeof context[field] !== 'string' || !context[field].trim()) {
      throw new TypeError('valid_pedagogical_context_required');
    }
    normalized[field] = context[field].trim();
  }
  return JSON.stringify({ schemaVersion: 1, ...normalized });
}

function validateInput({ conversationId, message, createRequest, context }) {
  if (typeof conversationId !== 'string' || !conversationId.trim()) {
    throw new TypeError('conversation_id_required');
  }
  if (!message || typeof message !== 'object' ||
      typeof message.messageId !== 'string' || !message.messageId.trim() ||
      typeof message.role !== 'string' ||
      typeof message.content !== 'string' ||
      typeof message.createdAt !== 'string') {
    throw new TypeError('valid_message_required');
  }
  createPedagogicalContextFingerprint(context);
  if (typeof createRequest !== 'function') {
    throw new TypeError('create_request_required');
  }
}

export function createPreparedTutorTurnLedger({ store } = {}) {
  if (!store || typeof store.get !== 'function' || typeof store.putIfAbsent !== 'function') {
    throw new TypeError('prepared_turn_store_requires_get_and_putIfAbsent');
  }

  const inFlight = new Map();

  async function get(conversationId, messageId) {
    if (typeof conversationId !== 'string' || !conversationId.trim() ||
        typeof messageId !== 'string' || !messageId.trim()) {
      throw new TypeError('prepared_turn_identity_required');
    }
    const record = await store.get(identityKey(conversationId, messageId));
    return record ? deepFreeze(clone(record)) : null;
  }

  async function prepare(input) {
    validateInput(input);
    const { conversationId, message, createRequest, context } = input;
    const key = identityKey(conversationId, message.messageId);
    const fingerprint = messageFingerprint(message);
    const contextSignature = createPedagogicalContextFingerprint(context);

    const existing = await store.get(key);
    if (existing) {
      if (existing.messageFingerprint !== fingerprint ||
          (existing.contextFingerprint ?? null) !== contextSignature) {
        return { status: 'conflict' };
      }
      return { status: 'duplicate', record: deepFreeze(clone(existing)) };
    }

    const pending = inFlight.get(key);
    if (pending) {
      const result = await pending;
      if (result.record?.messageFingerprint !== fingerprint ||
          (result.record?.contextFingerprint ?? null) !== contextSignature) return { status: 'conflict' };
      return { status: 'duplicate', record: deepFreeze(clone(result.record)) };
    }

    const operation = (async () => {
      const request = await createRequest();
      const record = deepFreeze({
        conversationId,
        messageId: message.messageId,
        messageFingerprint: fingerprint,
        contextFingerprint: contextSignature,
        request: clone(request),
        status: 'prepared'
      });
      const result = await store.putIfAbsent(key, record);
      const winner = result?.record;
      if (!winner) throw new Error('prepared_turn_store_putIfAbsent_must_return_record');
      if (winner.messageFingerprint !== fingerprint ||
          (winner.contextFingerprint ?? null) !== contextSignature) return { status: 'conflict' };
      return {
        status: result.created ? 'prepared' : 'duplicate',
        record: deepFreeze(clone(winner))
      };
    })();

    inFlight.set(key, operation);
    try {
      return await operation;
    } finally {
      if (inFlight.get(key) === operation) inFlight.delete(key);
    }
  }

  return Object.freeze({ prepare, get });
}
