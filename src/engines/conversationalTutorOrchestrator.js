import { buildAiTutorIntervention } from './aiTutorPolicyEngine.js';

const SCHEMA_VERSION = '1.0.0';
const MAX_MESSAGES = 200;
const MAX_MESSAGE_LENGTH = 8000;
const SUPPORTED_ROLES = new Set(['user', 'assistant']);
const SUPPORTED_ACTIVITIES = new Set([
  'lesson', 'practice', 'assessment', 'simulation', 'lab',
  'project', 'discussion', 'creative', 'transfer'
]);

const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = (value) => typeof value === 'string' && value.trim().length > 0;
const isIsoDate = (value) =>
  typeof value === 'string' &&
  Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString() === value;
const clone = (value) => JSON.parse(JSON.stringify(value));

const rejected = (status, errors) => ({ status, errors });

function validateConversationInput(input) {
  if (!isRecord(input)) return ['conversation_input_required'];
  const errors = [];
  for (const field of ['conversationId', 'academyId', 'conceptId', 'learningObjective']) {
    if (!isText(input[field])) errors.push(field + '_required');
  }
  if (!SUPPORTED_ACTIVITIES.has(input.activityType)) errors.push('unsupported_activity_type');
  if (!['supported', 'independent'].includes(input.assessmentMode)) {
    errors.push('invalid_assessment_mode');
  }
  if (!isIsoDate(input.createdAt)) errors.push('invalid_created_at');
  return errors;
}

export function createConversation(input = {}) {
  const errors = validateConversationInput(input);
  if (errors.length) return rejected('invalid_conversation', errors);
  return {
    status: 'created',
    conversation: {
      schemaVersion: SCHEMA_VERSION,
      conversationId: input.conversationId,
      academyId: input.academyId,
      conceptId: input.conceptId,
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

function validateConversation(conversation) {
  if (!isRecord(conversation) || conversation.schemaVersion !== SCHEMA_VERSION) {
    return ['unsupported_conversation_schema'];
  }
  const errors = validateConversationInput(conversation);
  if (!Array.isArray(conversation.messages) || conversation.messages.length > MAX_MESSAGES) {
    errors.push('invalid_message_history');
  }
  if (!['active', 'closed'].includes(conversation.status)) errors.push('invalid_conversation_status');
  if (errors.length) return errors;

  let previousTime = Date.parse(conversation.createdAt);
  const ids = new Set();
  for (const message of conversation.messages) {
    if (!isRecord(message) || !isText(message.messageId) ||
        !SUPPORTED_ROLES.has(message.role) || !isText(message.content) ||
        message.content.length > MAX_MESSAGE_LENGTH || !isIsoDate(message.createdAt) ||
        !Number.isInteger(message.sequence) || message.sequence < 1) {
      errors.push('invalid_existing_message');
      break;
    }
    if (ids.has(message.messageId)) {
      errors.push('duplicate_existing_message_id');
      break;
    }
    ids.add(message.messageId);
    const timestamp = Date.parse(message.createdAt);
    if (timestamp < previousTime) {
      errors.push('message_history_out_of_order');
      break;
    }
    previousTime = timestamp;
  }
  if (conversation.updatedAt !== conversation.messages.at(-1)?.createdAt &&
      (conversation.messages.length === 0 && conversation.updatedAt !== conversation.createdAt)) {
    errors.push('invalid_conversation_updated_at');
  }
  return errors;
}

export function appendConversationMessage({ conversation, message } = {}) {
  const conversationErrors = validateConversation(conversation);
  if (conversationErrors.length) return rejected('rejected', conversationErrors);
  if (conversation.status !== 'active') return rejected('rejected', ['conversation_not_active']);
  if (!isRecord(message) || !isText(message.messageId) ||
      !SUPPORTED_ROLES.has(message.role) || !isText(message.content) ||
      message.content.length > MAX_MESSAGE_LENGTH || !isIsoDate(message.createdAt)) {
    return rejected('rejected', ['invalid_message']);
  }

  const existing = conversation.messages.find((item) => item.messageId === message.messageId);
  if (existing) {
    const identical = existing.role === message.role &&
      existing.content === message.content &&
      existing.createdAt === message.createdAt;
    return identical
      ? { status: 'duplicate', conversation: clone(conversation) }
      : rejected('rejected', ['message_id_conflict']);
  }
  if (conversation.messages.length >= MAX_MESSAGES) {
    return rejected('rejected', ['conversation_message_limit_reached']);
  }
  const lastTime = Date.parse(conversation.messages.at(-1)?.createdAt ?? conversation.createdAt);
  if (Date.parse(message.createdAt) < lastTime) {
    return rejected('rejected', ['message_timestamp_out_of_order']);
  }

  const next = clone(conversation);
  next.messages.push({
    messageId: message.messageId,
    role: message.role,
    content: message.content.trim(),
    createdAt: message.createdAt,
    sequence: next.messages.length + 1
  });
  next.updatedAt = message.createdAt;
  return { status: 'accepted', conversation: next };
}

/**
 * Builds a provider-neutral request. It never invokes a model and never
 * turns conversation history or assistant output into learning evidence.
 */
export function prepareConversationalTutorTurn({
  conversation,
  userMessage,
  learnerState = {}
} = {}) {
  const conversationErrors = validateConversation(conversation);
  if (conversationErrors.length) return rejected('rejected', conversationErrors);
  if (conversation.status !== 'active') return rejected('rejected', ['conversation_not_active']);
  if (!isRecord(userMessage) || userMessage.role !== 'user') {
    return rejected('rejected', ['learner_user_message_required']);
  }

  const appended = appendConversationMessage({ conversation, message: userMessage });
  if (appended.status !== 'accepted') return appended;

  const assessmentMode = conversation.assessmentMode;
  const policy = buildAiTutorIntervention({
    context: {
      academyId: conversation.academyId,
      conceptId: conversation.conceptId,
      learningObjective: conversation.learningObjective,
      activityType: conversation.activityType,
      sourceRefs: []
    },
    learnerState,
    assessmentMode,
    request: 'help'
  });

  if (assessmentMode === 'independent' || conversation.activityType === 'assessment') {
    return {
      status: 'reflection_only',
      conversation: appended.conversation,
      policy,
      providerRequest: null,
      learningEvidence: 'none'
    };
  }

  if (policy.status !== 'ready') {
    return {
      status: 'policy_withheld',
      conversation: appended.conversation,
      policy,
      providerRequest: null,
      learningEvidence: 'none'
    };
  }

  return {
    status: 'prepared',
    conversation: appended.conversation,
    policy,
    providerRequest: {
      requestId: conversation.conversationId + ':' + userMessage.messageId,
      provider: null,
      academyId: conversation.academyId,
      conceptId: conversation.conceptId,
      learningObjective: conversation.learningObjective,
      activityType: conversation.activityType,
      assessmentMode,
      intervention: {
        mode: policy.mode,
        supportLevel: policy.supportLevel,
        nextAction: policy.nextAction,
        answerPolicy: policy.answerPolicy
      },
      messages: appended.conversation.messages.map(({ role, content }) => ({ role, content })),
      sourceRefs: [],
      masteryDecision: 'not_assessed',
      learningEvidence: 'none'
    },
    learningEvidence: 'none'
  };
}

/**
 * Provider output is deliberately quarantined as an unverified candidate.
 * This first slice has no rendering/approval path and accepts only prompts,
 * never factual answers or solution content.
 */
export function acceptTutorProviderResult({ providerRequest, providerResult } = {}) {
  if (!isRecord(providerRequest) || !isText(providerRequest.requestId) ||
      !isRecord(providerResult) || providerResult.requestId !== providerRequest.requestId ||
      !isText(providerResult.content) || providerResult.content.length > MAX_MESSAGE_LENGTH ||
      providerResult.outputKind !== 'question' ||
      !Array.isArray(providerResult.sourceRefs) ||
      providerResult.sourceRefs.length !== 0 ||
      !isText(providerResult.uncertainty)) {
    return rejected('rejected', ['invalid_or_untrusted_provider_result']);
  }
  if (providerRequest.assessmentMode !== 'supported' ||
      providerRequest.intervention?.answerPolicy !== 'withhold') {
    return rejected('rejected', ['provider_output_not_allowed_by_policy']);
  }
  return {
    status: 'candidate_unverified',
    requestId: providerRequest.requestId,
    content: providerResult.content.trim(),
    renderable: false,
    learningEvidence: 'none',
    masteryDecision: 'not_assessed',
    sourceRefs: [],
    uncertainty: providerResult.uncertainty
  };
}
