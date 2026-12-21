import { isTrustedEvidenceResult } from './evidenceResolver.js';
import { isTrustedClaimSupportAttestation } from './claimSupportAttestationVerifier.js';

const SUPPORTED_ACTIVITIES = new Set([
  'lesson',
  'practice',
  'assessment',
  'simulation',
  'lab',
  'project',
  'discussion',
  'creative',
  'transfer'
]);

const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const invalid = (status, errors) => ({
  status,
  errors,
  mode: null,
  supportLevel: null,
  nextAction: 'clarify_context',
  answerPolicy: 'withhold',
  masteryDecision: 'not_assessed'
});

/**
 * Selects a pedagogical intervention; it does not generate factual content,
 * grade a learner, or update mastery. A model/UI layer may render the selected
 * action only after resolving the referenced curriculum material.
 */
export function buildAiTutorIntervention({
  context,
  learnerState = {},
  assessmentMode = 'supported',
  request = 'help'
} = {}) {
  if (!isRecord(context)) return invalid('invalid_context', ['context_required']);

  const contextErrors = [];
  if (!isNonEmptyString(context.academyId)) contextErrors.push('academy_id_required');
  if (!isNonEmptyString(context.conceptId)) contextErrors.push('concept_id_required');
  if (!isNonEmptyString(context.learningObjective)) contextErrors.push('learning_objective_required');
  if (!SUPPORTED_ACTIVITIES.has(context.activityType)) contextErrors.push('unsupported_activity_type');
  if (context.sourceRefs !== undefined &&
      (!Array.isArray(context.sourceRefs) || !context.sourceRefs.every(isNonEmptyString))) {
    contextErrors.push('invalid_source_refs');
  }
  if (contextErrors.length) return invalid('invalid_context', contextErrors);

  if (!isRecord(learnerState)) {
    return invalid('invalid_learner_state', ['learner_state_must_be_object']);
  }
  const attemptCount = learnerState.attemptCount ?? 0;
  if (!Number.isInteger(attemptCount) || attemptCount < 0) {
    return invalid('invalid_learner_state', ['attempt_count_must_be_non_negative_integer']);
  }
  if (assessmentMode !== 'supported' && assessmentMode !== 'independent') {
    return invalid('invalid_context', ['invalid_assessment_mode']);
  }

  const base = {
    status: 'ready',
    errors: [],
    academyId: context.academyId,
    conceptId: context.conceptId,
    activityType: context.activityType,
    mode: 'socratic_coach',
    supportLevel: 'orientation',
    nextAction: 'invite_first_attempt',
    answerPolicy: 'withhold',
    masteryDecision: 'not_assessed',
    groundingPolicy: 'use_contextual_learning_sources',
    sourceRefs: [...(context.sourceRefs ?? [])],
    rationale: 'Elicit learner thinking before escalating assistance.'
  };

  // Independent assessments must preserve evidence of unaided performance.
  if (assessmentMode === 'independent' || context.activityType === 'assessment') {
    return {
      ...base,
      mode: 'metacognitive_coach',
      supportLevel: 'reflection_only',
      nextAction: 'ask_learner_to_explain_reasoning',
      answerPolicy: 'withhold',
      rationale: 'Protect independent evidence; offer reflection prompts, not solution help.'
    };
  }

  // Raw source references are identifiers, not resolved evidence.
  // Factual explanations require a resolved, claim-linked evidence item whose
  // semantic support has been assessed. The resolver alone cannot infer support.
  const hasSupportedEvidence = Array.isArray(context.resolvedEvidence) &&
    Array.isArray(context.claimSupportAttestations) &&
    context.resolvedEvidence.some((item) =>
      isTrustedEvidenceResult(item) &&
      item.status === 'resolved' &&
      item.freshnessStatus === 'fresh' &&
      item.excerptIntegrity === 'verified' &&
      isNonEmptyString(item.sourceId) &&
      isNonEmptyString(item.versionId) &&
      isNonEmptyString(item.claimId) &&
      item.academyId === context.academyId &&
      item.conceptId === context.conceptId &&
      context.claimSupportAttestations.some((attestation) =>
        isTrustedClaimSupportAttestation(attestation) &&
        Number.isFinite(Date.parse(attestation.issuedAt)) &&
        Date.parse(attestation.issuedAt) <= Date.now() &&
        Number.isFinite(Date.parse(attestation.expiresAt)) &&
        Date.parse(attestation.expiresAt) > Date.now() &&
        attestation.assessment === 'supported' &&
        attestation.sourceId === item.sourceId &&
        attestation.versionId === item.versionId &&
        attestation.claimId === item.claimId &&
        attestation.academyId === item.academyId &&
        attestation.conceptId === item.conceptId &&
        attestation.excerptDigest === item.excerptDigest &&
        attestation.excerptSelectorDigest === item.excerptSelectorDigest
      )
    );

  if (request === 'explain' && !hasSupportedEvidence) {
    return {
      ...base,
      status: 'grounding_required',
      mode: 'source_aware_coach',
      supportLevel: 'reflection_only',
      nextAction: 'request_verified_learning_source',
      answerPolicy: 'withhold',
      rationale: 'A factual explanation requires resolved evidence with assessed claim support.'
    };
  }

  const activityPolicies = {
    simulation: {
      mode: 'simulation_coach',
      nextAction: 'predict_then_compare',
      rationale: 'Ask for a prediction before running or interpreting the model.'
    },
    lab: {
      mode: 'inquiry_guide',
      nextAction: 'form_testable_hypothesis',
      rationale: 'Guide observation, hypothesis, controlled test and evidence.'
    },
    project: {
      mode: 'project_mentor',
      nextAction: 'review_design_decisions',
      rationale: 'Coach planning, constraints, iteration and evidence of decisions.'
    },
    discussion: {
      mode: 'argumentation_coach',
      nextAction: 'test_claim_and_counterargument',
      rationale: 'Examine claims, warrants, evidence and counterarguments.'
    },
    creative: {
      mode: 'creative_mentor',
      nextAction: 'explore_alternatives',
      rationale: 'Support deliberate exploration without prescribing one creative answer.'
    },
    transfer: {
      mode: 'transfer_coach',
      nextAction: 'identify_shared_structure',
      rationale: 'Help identify the underlying principle in a new context.'
    },
    lesson: {
      mode: 'explanatory_tutor',
      nextAction: 'connect_explanation_to_example',
      rationale: 'Connect an explanation to a worked example and check understanding.'
    }
  };

  if (activityPolicies[context.activityType]) {
    return { ...base, ...activityPolicies[context.activityType] };
  }

  if (attemptCount >= 3) {
    return {
      ...base,
      supportLevel: 'unblock',
      nextAction: 'offer_one_partial_step',
      answerPolicy: 'partial',
      rationale: 'Repeated difficulty justifies one explicit step, then a fresh learner attempt.'
    };
  }
  if (attemptCount === 2) {
    return {
      ...base,
      supportLevel: 'method',
      nextAction: 'offer_method_hint',
      rationale: 'A second attempt supports a more explicit method hint.'
    };
  }
  if (attemptCount === 1) {
    return {
      ...base,
      supportLevel: 'orientation',
      nextAction: 'offer_orientation_hint',
      rationale: 'One attempt supports a small directional hint.'
    };
  }
  return base;
}
