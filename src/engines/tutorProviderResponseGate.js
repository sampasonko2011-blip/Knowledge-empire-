const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = value => typeof value === 'string' && value.trim().length > 0;

const rejected = (...errors) => ({
  status: 'rejected',
  errors,
  renderable: false,
  learningEvidence: 'none',
  masteryDecision: 'not_assessed'
});

const identityFields = ['conversationId', 'messageId', 'turnId', 'contextFingerprint'];

function responsePayload(providerResult) {
  return JSON.stringify({
    requestId: providerResult.requestId,
    conversationId: providerResult.conversationId,
    messageId: providerResult.messageId,
    turnId: providerResult.turnId,
    contextFingerprint: providerResult.contextFingerprint,
    content: providerResult.content,
    outputKind: providerResult.outputKind,
    sourceRefs: providerResult.sourceRefs,
    uncertainty: providerResult.uncertainty
  });
}

export function createTutorProviderResponseGate({ store, turnAuthority } = {}) {
  if (!store || typeof store.putIfAbsentForActiveTurn !== 'function') {
    throw new TypeError('atomic_active_turn_receipt_store_required');
  }
  if (!turnAuthority || typeof turnAuthority.getActiveTurn !== 'function') {
    throw new TypeError('active_turn_authority_required');
  }

  return {
    async accept({ providerRequest, providerResult } = {}) {
      if (!isRecord(providerRequest) || !isRecord(providerResult)) {
        return rejected('invalid_provider_response_context');
      }

      if (!identityFields.every(field => isText(providerRequest[field]) &&
          providerResult[field] === providerRequest[field])) {
        return rejected('provider_response_identity_mismatch');
      }
      if (!isText(providerRequest.requestId) || providerResult.requestId !== providerRequest.requestId ||
          !isText(providerResult.content) || providerResult.content.length > 8000 ||
          providerResult.outputKind !== 'question' ||
          !Array.isArray(providerResult.sourceRefs) || providerResult.sourceRefs.length !== 0 ||
          !isText(providerResult.uncertainty)) {
        return rejected('invalid_or_untrusted_provider_result');
      }
      if (providerRequest.assessmentMode !== 'supported' || providerRequest.answerPolicy !== 'withhold') {
        return rejected('provider_output_not_allowed_by_policy');
      }

      let activeTurn;
      try {
        activeTurn = await turnAuthority.getActiveTurn(providerRequest.conversationId);
      } catch {
        return rejected('provider_response_turn_authority_unavailable');
      }
      if (!isRecord(activeTurn)) {
        return rejected('provider_response_turn_authority_unavailable');
      }
      if (activeTurn.status === 'conflict') {
        return rejected('provider_response_identity_conflict');
      }
      if (identityFields.slice(0, 3).some(field => activeTurn[field] !== providerRequest[field])) {
        return rejected('provider_response_stale_turn');
      }
      if (activeTurn.contextFingerprint !== providerRequest.contextFingerprint) {
        return rejected('provider_response_context_mismatch');
      }
      if (activeTurn.status !== 'active') {
        return rejected('provider_response_stale_turn');
      }

      const payload = responsePayload(providerResult);
      let receipt;
      try {
        receipt = await store.putIfAbsentForActiveTurn({
          requestId: providerRequest.requestId,
          expectedIdentity: Object.fromEntries(identityFields.map(field => [field, providerRequest[field]])),
          receipt: {
            requestId: providerRequest.requestId,
            payload,
            identity: Object.fromEntries(identityFields.map(field => [field, providerRequest[field]]))
          }
        });
      } catch {
        return rejected('provider_response_store_unavailable');
      }

      if (!isRecord(receipt) || !['created', 'duplicate', 'stale_turn', 'conflict'].includes(receipt.status)) {
        return rejected('provider_response_store_contract_invalid');
      }
      if (receipt.status === 'stale_turn') {
        return rejected('provider_response_stale_turn');
      }
      if (receipt.status === 'conflict') {
        return rejected('provider_response_identity_conflict');
      }
      if (receipt.status === 'duplicate') {
        if (receipt.record?.payload !== payload) {
          return rejected('provider_response_identity_conflict');
        }
        return {
          status: 'duplicate',
          requestId: providerRequest.requestId,
          renderable: false,
          learningEvidence: 'none',
          masteryDecision: 'not_assessed'
        };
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
  };
}
