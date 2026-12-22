const SUPPORTED_ACTIVITIES = new Set([
  'lesson', 'practice', 'assessment', 'simulation', 'lab',
  'project', 'discussion', 'creative', 'transfer'
]);
const SUPPORTED_ASSESSMENT_MODES = new Set(['supported', 'independent']);
const SUPPORTED_ROLES = new Set(['user', 'assistant']);
const MAX_MESSAGES = 200;
const MAX_CONTENT_LENGTH = 8000;

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isNonEmptyString = value => typeof value === 'string' && value.trim().length > 0;
const isIsoDate = value =>
  typeof value === 'string' &&
  Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString() === value;
const clone = value => JSON.parse(JSON.stringify(value));

function validateScope(input) {
  const errors = [];
  const requiredFields = {
    conversationId: 'conversation_id_required',
    academyId: 'academy_id_required',
    conceptId: 'concept_id_required',
    learningObjective: 'learning_objective_required'
  };
  for (const [field, errorCode] of Object.entries(requiredFields)) {
    if (!isNonEmptyString(input?.[field])) errors.push(errorCode);
  }
  if (!SUPPORTED_ACTIVITIES.has(input?.activityType)) errors.push('unsupported_activity_type');
  if (!SUPPORTED_ASSESSMENT_MODES.has(input?.assessmentMode)) errors.push('invalid_assessment_mode');
  if (!isIsoDate(input?.createdAt)) errors.push('invalid_created_at');
  return errors;
}

function validateConversation(conversation) {
  if (!isRecord(conversation)) return ['conversation_required'];
  const errors = validateScope(conversation);
  if (!Array.isArray(conversation.messages) || conversation.messages.length > MAX_MESSAGES) {
    errors.push('invalid_message_history');
    return errors;
  }
  if (!['active', 'closed'].includes(conversation.status)) errors.push('invalid_conversation_status');
  const expectedUpdatedAt = conversation.messages.length
    ? conversation.messages.at(-1)?.createdAt
    : conversation.createdAt;
  if (!isIsoDate(conversation.updatedAt) || conversation.updatedAt !== expectedUpdatedAt) {
    errors.push('invalid_updated_at');
  }

  const ids = new Set();
  const completedTurns = new Set();
  let pendingTurnId = null;
  let previousTime = Date.parse(conversation.createdAt);
  for (const message of conversation.messages) {
    if (!isRecord(message) || !isNonEmptyString(message.messageId) ||
        !isNonEmptyString(message.turnId) || !SUPPORTED_ROLES.has(message.role) ||
        !isNonEmptyString(message.content) || message.content.length > MAX_CONTENT_LENGTH ||
        !isIsoDate(message.createdAt)) {
      errors.push('invalid_existing_message');
      break;
    }
    if (ids.has(message.messageId)) {
      errors.push('duplicate_message_id');
      break;
    }
    ids.add(message.messageId);
    if (message.sequence !== ids.size) {
      errors.push('invalid_message_sequence');
      break;
    }
    const timestamp = Date.parse(message.createdAt);
    if (timestamp < previousTime) {
      errors.push('message_timestamp_not_monotonic');
      break;
    }
    previousTime = timestamp;
    if (message.role === 'user') {
      if (pendingTurnId !== null) {
        errors.push('assistant_response_required');
        break;
      }
      if (completedTurns.has(message.turnId)) {
        errors.push('turn_already_completed');
        break;
      }
      pendingTurnId = message.turnId;
    } else {
      if (pendingTurnId === null || pendingTurnId !== message.turnId) {
        errors.push('assistant_turn_mismatch');
        break;
      }
      completedTurns.add(pendingTurnId);
      pendingTurnId = null;
    }
  }
  return errors;
}

export function createTutorConversation(input = {}) {
  if (!isRecord(input)) return { status: 'rejected', errors: ['conversation_input_required'] };
  const errors = validateScope(input);
  if (errors.length) return { status: 'rejected', errors };
  return {
    status: 'created',
    conversation: {
      schemaVersion: '1.0.0',
      conversationId: input.conversationId.trim(),
      academyId: input.academyId.trim(),
      conceptId: input.conceptId.trim(),
      learningObjective: input.learningObjective.trim(),
      activityType: input.activityType,
      assessmentMode: input.assessmentMode,
      status: 'active',
      createdAt: input.createdAt,
      updatedAt: input.createdAt,
      messages: []
    }
  };
}

export function appendTutorMessage({ conversation, message } = {}) {
  const errors = validateConversation(conversation);
  if (errors.length) return { status: 'rejected', errors };
  if (conversation.status !== 'active') {
    return { status: 'rejected', errors: ['conversation_not_active'] };
  }
  if (!isRecord(message) || !isNonEmptyString(message.messageId) ||
      !isNonEmptyString(message.turnId) || !SUPPORTED_ROLES.has(message.role) ||
      !isNonEmptyString(message.content) || message.content.length > MAX_CONTENT_LENGTH ||
      !isIsoDate(message.createdAt)) {
    return { status: 'rejected', errors: ['invalid_message'] };
  }
  if (conversation.messages.some(item => item.messageId === message.messageId)) {
    return { status: 'rejected', errors: ['duplicate_message_id'] };
  }
  if (conversation.messages.length >= MAX_MESSAGES) {
    return { status: 'rejected', errors: ['message_limit_reached'] };
  }
  const last = conversation.messages.at(-1);
  const lastTimestamp = Date.parse(last?.createdAt ?? conversation.createdAt);
  if (Date.parse(message.createdAt) < lastTimestamp) {
    return { status: 'rejected', errors: ['message_timestamp_not_monotonic'] };
  }

  const pending = last?.role === 'user' ? last.turnId : null;
  if (message.role === 'user') {
    if (pending !== null) return { status: 'rejected', errors: ['assistant_response_required'] };
    const completed = new Set(
      conversation.messages.filter(item => item.role === 'assistant').map(item => item.turnId)
    );
    if (completed.has(message.turnId)) {
      return { status: 'rejected', errors: ['turn_already_completed'] };
    }
  } else if (pending === null || pending !== message.turnId) {
    return { status: 'rejected', errors: ['assistant_turn_mismatch'] };
  }

  const next = clone(conversation);
  next.messages.push({
    messageId: message.messageId.trim(),
    turnId: message.turnId.trim(),
    role: message.role,
    content: message.content.trim(),
    createdAt: message.createdAt,
    sequence: next.messages.length + 1
  });
  next.updatedAt = message.createdAt;
  return { status: 'accepted', conversation: next };
}

export function getTutorConversationSnapshot(conversation) {
  const errors = validateConversation(conversation);
  if (errors.length) return { status: 'rejected', errors };
  return {
    conversationId: conversation.conversationId,
    status: conversation.status,
    scope: {
      academyId: conversation.academyId,
      conceptId: conversation.conceptId,
      learningObjective: conversation.learningObjective,
      activityType: conversation.activityType
    },
    assessmentMode: conversation.assessmentMode,
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
    messages: clone(conversation.messages)
  };
}
