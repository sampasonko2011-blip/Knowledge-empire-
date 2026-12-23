import { buildAiTutorIntervention } from './aiTutorPolicyEngine.js';
import { createPedagogicalContextFingerprint } from './preparedTutorTurnLedger.js';
import {
  createTutorConversation,
  appendTutorMessage,
  getTutorConversationSnapshot
} from './tutorConversationCore.js';

const MAX_MESSAGE_LENGTH = 8000;
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = value => typeof value === 'string' && value.trim().length > 0;
const rejected = (status, errors) => ({ status, errors });

/**
 * Compatibility facade over the canonical conversation core.
 * All turn ordering, validation and immutable state transitions live there.
 */
export function createConversation(input = {}) {
  const result = createTutorConversation(input);
  if (result.status !== 'created') return rejected('invalid_conversation', result.errors);
  return result;
}

export function appendConversationMessage({ conversation, message } = {}) {
  if (!isRecord(conversation) || !Array.isArray(conversation.messages)) {
    return rejected('rejected', ['conversation_required']);
  }
  const turnId = message?.turnId ??
    (message?.role === 'user'
      ? 'turn-' + (conversation.messages.filter(item => item.role === 'assistant').length + 1)
      : conversation.messages.at(-1)?.turnId);
  const existing = conversation.messages.find(item => item.messageId === message?.messageId);
  if (existing) {
    const identical = existing.role === message.role &&
      existing.content === message.content &&
      existing.createdAt === message.createdAt &&
      existing.turnId === turnId;
    return identical
      ? { status: 'duplicate', conversation: getTutorConversationSnapshot(conversation) }
      : rejected('rejected', ['message_id_conflict']);
  }
  const result = appendTutorMessage({
    conversation,
    message: { ...message, turnId }
  });
  return result.status === 'accepted'
    ? { status: 'accepted', conversation: result.conversation }
    : rejected('rejected', result.errors);
}

/**
 * Prepares one immutable tutor decision per conversation/message identity.
 * The caller supplies a ledger backed by an adapter with atomic putIfAbsent.
 * No provider is invoked here.
 */
export async function prepareConversationalTutorTurn({
  conversation,
  userMessage,
  learnerState = {},
  ledger
} = {}) {
  if (!isRecord(conversation) || !Array.isArray(conversation.messages)) {
    return rejected('rejected', ['conversation_required']);
  }
  if (!isRecord(userMessage) || userMessage.role !== 'user') {
    return rejected('rejected', ['learner_user_message_required']);
  }
  if (!ledger || typeof ledger.prepare !== 'function') {
    return rejected('rejected', ['prepared_turn_ledger_required']);
  }

  const contextErrors = [];
  if (!isText(conversation.academyId)) contextErrors.push('academy_id_required');
  if (!isText(conversation.conceptId)) contextErrors.push('concept_id_required');
  if (!isText(conversation.learningObjective)) contextErrors.push('learning_objective_required');
  if (!['lesson', 'practice', 'assessment', 'simulation', 'lab', 'project', 'discussion', 'creative', 'transfer'].includes(conversation.activityType)) {
    contextErrors.push('unsupported_activity_type');
  }
  if (!['supported', 'independent'].includes(conversation.assessmentMode)) {
    contextErrors.push('invalid_assessment_mode');
  }
  if (contextErrors.length) return rejected('rejected', contextErrors);

  const turnId = userMessage.turnId ??
    'turn-' + (conversation.messages.filter(item => item.role === 'assistant').length + 1);
  const normalizedMessage = { ...userMessage, turnId };

  const pedagogicalContext = {
    academyId: conversation.academyId,
    conceptId: conversation.conceptId,
    learningObjective: conversation.learningObjective,
    activityType: conversation.activityType,
    assessmentMode: conversation.assessmentMode
  };

  const ledgerResult = await ledger.prepare({
    conversationId: conversation.conversationId,
    message: normalizedMessage,
    context: pedagogicalContext,
    createRequest: async () => {
      const appended = appendTutorMessage({
        conversation,
        message: normalizedMessage
      });
      if (appended.status !== 'accepted') {
        throw new Error('conversation_append_failed:' + appended.errors.join(','));
      }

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
          outcomeStatus: 'reflection_only',
          conversation: appended.conversation,
          policy,
          providerRequest: null,
          learningEvidence: 'none'
        };
      }

      if (policy.status !== 'ready') {
        return {
          outcomeStatus: 'policy_withheld',
          conversation: appended.conversation,
          policy,
          providerRequest: null,
          learningEvidence: 'none'
        };
      }

      const requestId = conversation.conversationId + ':' + userMessage.messageId;
      const providerRequest = {
        requestId,
        conversationId: conversation.conversationId,
        messageId: normalizedMessage.messageId,
        turnId: normalizedMessage.turnId,
        contextFingerprint: createPedagogicalContextFingerprint(pedagogicalContext),
        context: { ...pedagogicalContext },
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
        answerPolicy: policy.answerPolicy,
        messages: appended.conversation.messages.map(({ role, content }) => ({ role, content })),
        sourceRefs: [],
        masteryDecision: 'not_assessed',
        learningEvidence: 'none'
      };

      return {
        outcomeStatus: 'prepared',
        conversation: appended.conversation,
        policy,
        providerRequest,
        learningEvidence: 'none'
      };
    }
  });

  if (ledgerResult.status === 'conflict') {
    return rejected('rejected', ['prepared_turn_identity_conflict']);
  }
  if (!ledgerResult.record?.request) {
    return rejected('rejected', ['prepared_turn_record_unavailable']);
  }

  const original = ledgerResult.record.request;
  return {
    status: ledgerResult.status === 'duplicate' ? 'duplicate' : original.outcomeStatus,
    conversation: original.conversation,
    policy: original.policy,
    providerRequest: original.providerRequest,
    learningEvidence: original.learningEvidence
  };
}

/**
 * Quarantines all model output. This first slice intentionally has no
 * renderable result path; only a future independently reviewed postflight
 * gate may authorize rendering or source-grounded factual content.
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
      providerRequest.answerPolicy !== 'withhold') {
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


/**
 * Accepts provider output only after the dedicated response gate has checked
 * the request identity, active turn and receipt store. This wrapper deliberately
 * fails closed; it never falls back to local-only validation.
 */
export async function acceptTutorProviderResultThroughGate({
  providerRequest,
  providerResult,
  responseGate
} = {}) {
  const failClosed = (errors) => ({
    status: 'rejected',
    errors,
    renderable: false,
    learningEvidence: 'none',
    masteryDecision: 'not_assessed'
  });

  if (!responseGate || typeof responseGate.accept !== 'function') {
    return failClosed(['provider_response_gate_required']);
  }

  try {
    const result = await responseGate.accept({ providerRequest, providerResult });
    if (!isRecord(result) ||
        !['candidate_unverified', 'duplicate', 'rejected'].includes(result.status)) {
      return failClosed(['provider_response_gate_contract_invalid']);
    }
    if (result.status === 'rejected') {
      return failClosed(Array.isArray(result.errors) && result.errors.length
        ? result.errors
        : ['provider_response_gate_rejected']);
    }
    if (result.renderable !== false || result.learningEvidence !== 'none') {
      return failClosed(['provider_response_gate_safety_contract_invalid']);
    }
    return result;
  } catch {
    return failClosed(['provider_response_gate_unavailable']);
  }
}
