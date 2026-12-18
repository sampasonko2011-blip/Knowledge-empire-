import { planAcademyExecutionOrder } from './academyExecutionPlanner.js';

import { planIntegratedIntelligenceRoutes } from './integratedIntelligenceEngine.js';
import { createCanonicalAcademyExpertRegistry } from './canonicalAcademyExperts.js';
import { createAcademyReasoningProtocolRegistry } from './academyReasoningProtocols.js';
import { reconcileAcademyConclusions } from './academyReasoningReconciliation.js';
import { buildAcademyArbitrationPlan } from './academyArbitrationPlanner.js';

const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const invalidResult = (status, errors, routedAcademies = 0) => ({
  status,
  errors,
  results: [],
  coverage: {
    routedAcademies,
    completedAcademies: 0,
    failedAcademies: 0,
    blockedAcademies: 0
  }
});

const normalizeExecutionResult = (academyId, value) => {
  if (!isRecord(value) || value.academyId !== academyId) {
    return {
      academyId,
      status: 'failed',
      errors: ['execution_result_identity_mismatch'],
      output: null,
      evidence: [],
      verification: { passed: false }
    };
  }

  const errors = [];
  if (value.status !== 'completed') errors.push('academy_execution_not_completed');
  if (!Object.hasOwn(value, 'output')) errors.push('academy_output_missing');
  if (!Array.isArray(value.evidence) || value.evidence.length === 0) {
    errors.push('academy_evidence_missing');
  }
  if (!isRecord(value.verification) || value.verification.passed !== true) {
    errors.push('academy_verification_not_passed');
  }

  return {
    academyId,
    status: errors.length === 0 ? 'completed' : 'failed',
    errors,
    output: Object.hasOwn(value, 'output') ? value.output : null,
    evidence: Array.isArray(value.evidence) ? value.evidence : [],
    verification: isRecord(value.verification) ? value.verification : { passed: false }
  };
};

/**
 * Executes a routed interdisciplinary mission using registered academy experts
 * and versioned reasoning protocols. Only verified outputs are made available
 * to dependent academies. Academies in the same dependency wave run concurrently.
 */
export async function executeInterdisciplinaryMission({
  routePlan,
  dependencies = [],
  expertRegistry,
  protocolRegistry,
  executeAcademy,
  synthesizeMission
} = {}) {
  if (!isRecord(routePlan) || !Array.isArray(routePlan.routes)) {
    return invalidResult('invalid_request', ['route_plan_must_contain_routes_array']);
  }
  if (routePlan.status !== 'routed' && routePlan.status !== 'partially_routed') {
    if (routePlan.status === 'no_matching_routes' && routePlan.routes.length === 0) {
      return invalidResult('no_work', []);
    }
    return invalidResult('invalid_request', [`invalid_route_plan_status:${String(routePlan.status ?? 'missing')}`]);
  }
  if (!Array.isArray(dependencies)) {
    return invalidResult('invalid_request', ['dependencies_must_be_array'], routePlan.routes.length);
  }
  if (!expertRegistry || typeof expertRegistry.get !== 'function') {
    return invalidResult('invalid_configuration', ['expert_registry_required'], routePlan.routes.length);
  }
  if (!protocolRegistry || typeof protocolRegistry.get !== 'function') {
    return invalidResult('invalid_configuration', ['protocol_registry_required'], routePlan.routes.length);
  }
  if (typeof executeAcademy !== 'function') {
    return invalidResult('invalid_configuration', ['academy_executor_required'], routePlan.routes.length);
  }

  const routedIds = routePlan.routes.map((route) => route?.academyId);
  const configurationErrors = [];
  if (routedIds.some((id) => typeof id !== 'string' || id.trim().length === 0)) {
    configurationErrors.push('invalid_routed_academy_id');
  }
  if (new Set(routedIds).size !== routedIds.length) {
    configurationErrors.push('duplicate_routed_academy');
  }

  const experts = new Map();
  const protocols = new Map();
  for (const academyId of routedIds) {
    if (typeof academyId !== 'string' || academyId.trim().length === 0) continue;
    const expert = expertRegistry.get(academyId);
    const protocol = protocolRegistry.get(academyId);
    if (!expert) {
      configurationErrors.push(`missing_academy_expert:${academyId}`);
    } else if (expert.academyId !== academyId) {
      configurationErrors.push(`academy_expert_identity_mismatch:${academyId}`);
    } else {
      experts.set(academyId, expert);
    }

    if (!protocol) {
      configurationErrors.push(`missing_reasoning_protocol:${academyId}`);
    } else if (
      protocol.academyId !== academyId ||
      typeof protocol.protocolVersion !== 'string' ||
      protocol.protocolVersion.trim().length === 0 ||
      !Array.isArray(protocol.methods) || protocol.methods.length === 0 ||
      !protocol.methods.every((method) => typeof method === 'string' && method.trim().length > 0)
    ) {
      configurationErrors.push(`invalid_reasoning_protocol:${academyId}`);
    } else {
      protocols.set(academyId, protocol);
    }
  }

  if (configurationErrors.length) {
    return invalidResult('invalid_configuration', [...new Set(configurationErrors)], routePlan.routes.length);
  }

  const plan = planAcademyExecutionOrder({ routePlan, dependencies });
  if (plan.status !== 'scheduled' && plan.status !== 'no_work') {
    return invalidResult('invalid_request', plan.errors, routePlan.routes.length);
  }
  if (plan.status === 'no_work') return invalidResult('no_work', [], 0);

  const dependencyMap = new Map(routedIds.map((id) => [id, []]));
  for (const dependency of dependencies) {
    for (const upstreamId of dependency.dependsOnAcademyIds) {
      dependencyMap.get(dependency.academyId).push(upstreamId);
    }
  }

  const resultsByAcademy = new Map();
  const orderedResults = [];
  for (const wave of plan.waves) {
    const runnable = [];
    for (const academyId of wave) {
      const upstreamIds = dependencyMap.get(academyId);
      const failedUpstream = upstreamIds.filter((id) =>
        resultsByAcademy.get(id)?.status !== 'completed'
      );
      if (failedUpstream.length) {
        const blocked = {
          academyId,
          status: 'blocked',
          errors: ['upstream_academy_not_verified'],
          blockedBy: failedUpstream,
          upstreamResults: [],
          output: null,
          evidence: [],
          verification: { passed: false }
        };
        resultsByAcademy.set(academyId, blocked);
        orderedResults.push(blocked);
      } else {
        runnable.push({ academyId, upstreamIds });
      }
    }

    const waveResults = await Promise.all(runnable.map(async ({ academyId, upstreamIds }) => {
      const upstreamResults = upstreamIds.map((id) => resultsByAcademy.get(id));
      let raw;
      try {
        raw = await executeAcademy({
          academyId,
          route: routePlan.routes.find((route) => route.academyId === academyId),
          expert: experts.get(academyId),
          protocol: protocols.get(academyId),
          upstreamResults
        });
      } catch (error) {
        return {
          academyId,
          status: 'failed',
          errors: ['academy_execution_threw'],
          error: error instanceof Error ? error.message : String(error),
          upstreamResults,
          output: null,
          evidence: [],
          verification: { passed: false }
        };
      }
      return { ...normalizeExecutionResult(academyId, raw), upstreamResults };
    }));

    for (const result of waveResults) {
      resultsByAcademy.set(result.academyId, result);
      orderedResults.push(result);
    }
  }

  const completedAcademies = orderedResults.filter((item) => item.status === 'completed').length;
  const failedAcademies = orderedResults.filter((item) => item.status === 'failed').length;
  const blockedAcademies = orderedResults.filter((item) => item.status === 'blocked').length;
  const allCompleted = completedAcademies === routedIds.length;
  const coverage = {
    routedAcademies: routedIds.length,
    completedAcademies,
    failedAcademies,
    blockedAcademies
  };

  if (!allCompleted || routePlan.status === 'partially_routed') {
    return {
      status: 'partial',
      errors: [],
      results: orderedResults,
      synthesis: null,
      coverage
    };
  }

  if (typeof synthesizeMission !== 'function') {
    return {
      status: 'awaiting_synthesis',
      errors: [],
      results: orderedResults,
      synthesis: null,
      coverage
    };
  }

  let rawSynthesis;
  try {
    rawSynthesis = await synthesizeMission({
      routePlan,
      academyResults: orderedResults
    });
  } catch (error) {
    return {
      status: 'synthesis_failed',
      errors: [],
      results: orderedResults,
      synthesis: {
        status: 'failed',
        errors: ['mission_synthesis_threw'],
        error: error instanceof Error ? error.message : String(error),
        output: null,
        evidence: [],
        verification: { passed: false }
      },
      coverage
    };
  }

  const synthesisErrors = [];
  if (!isRecord(rawSynthesis) || rawSynthesis.status !== 'completed') {
    synthesisErrors.push('mission_synthesis_not_completed');
  }
  if (!isRecord(rawSynthesis) || !Object.hasOwn(rawSynthesis, 'output')) {
    synthesisErrors.push('mission_synthesis_output_missing');
  }
  if (!isRecord(rawSynthesis) || !Array.isArray(rawSynthesis.evidence) ||
      rawSynthesis.evidence.length === 0) {
    synthesisErrors.push('mission_synthesis_evidence_missing');
  }
  if (!isRecord(rawSynthesis) || !isRecord(rawSynthesis.verification) ||
      rawSynthesis.verification.passed !== true) {
    synthesisErrors.push('mission_synthesis_verification_not_passed');
  }

  if (synthesisErrors.length) {
    return {
      status: 'synthesis_failed',
      errors: [],
      results: orderedResults,
      synthesis: {
        status: 'failed',
        errors: synthesisErrors,
        output: isRecord(rawSynthesis) && Object.hasOwn(rawSynthesis, 'output')
          ? rawSynthesis.output : null,
        evidence: isRecord(rawSynthesis) && Array.isArray(rawSynthesis.evidence)
          ? rawSynthesis.evidence : [],
        verification: isRecord(rawSynthesis) && isRecord(rawSynthesis.verification)
          ? rawSynthesis.verification : { passed: false }
      },
      coverage
    };
  }

  const synthesis = {
    status: 'completed',
    errors: [],
    output: rawSynthesis.output,
    evidence: rawSynthesis.evidence,
    verification: rawSynthesis.verification
  };

  // Reasoning is deliberately pending unless every participating academy
  // supplies structured claims; summaries alone are not silently promoted.
  const hasStructuredClaims = orderedResults.every((result) =>
    isRecord(result.output) && Array.isArray(result.output.claims)
  );

  if (!hasStructuredClaims) {
    return {
      status: 'completed',
      errors: [],
      results: orderedResults,
      synthesis,
      reasoning: null,
      arbitration: null,
      reasoningStatus: 'awaiting_structured_claims',
      coverage
    };
  }

  let reasoning;
  let arbitration;
  try {
    reasoning = reconcileAcademyConclusions(orderedResults);
    arbitration = buildAcademyArbitrationPlan(reasoning);
  } catch (error) {
    return {
      status: 'reasoning_failed',
      errors: ['academy_reasoning_reconciliation_failed'],
      reasoningError: error instanceof Error ? error.message : String(error),
      results: orderedResults,
      synthesis,
      reasoning: null,
      arbitration: null,
      reasoningStatus: 'invalid_structured_claims',
      coverage
    };
  }

  return {
    status: 'completed',
    errors: [],
    results: orderedResults,
    synthesis,
    reasoning,
    arbitration,
    reasoningStatus: reasoning.status,
    coverage
  };
}


/**
 * Canonical entry point: route a learning/problem-solving request across the
 * Human Mastery taxonomy, then execute only registered experts and versioned
 * discipline protocols. Dependency edges remain explicit caller inputs.
 */
export async function runIntegratedIntelligenceMission({
  requiredDomains = [],
  requiredFields = [],
  requiredFieldRefs = [],
  requiredSubfields = [],
  academyList,
  domains,
  academyDomainLinks,
  expertRegistry,
  protocolRegistry,
  dependencies = [],
  executeAcademy,
  synthesizeMission
} = {}) {
  const routing = planIntegratedIntelligenceRoutes({
    requiredDomains,
    requiredFields,
    requiredFieldRefs,
    requiredSubfields,
    ...(academyList === undefined ? {} : { academyList }),
    ...(domains === undefined ? {} : { domains }),
    ...(academyDomainLinks === undefined ? {} : { academyDomainLinks })
  });

  if (routing.status !== 'routed' && routing.status !== 'partially_routed') {
    return {
      status: routing.status === 'no_matching_routes' ? 'no_work' : 'invalid_routing',
      routing,
      execution: null,
      results: [],
      synthesis: null
    };
  }

  let experts = expertRegistry;
  let protocols = protocolRegistry;
  try {
    if (!experts) {
      experts = createCanonicalAcademyExpertRegistry({
        ...(academyList === undefined ? {} : { academyList }),
        ...(domains === undefined ? {} : { domains }),
        ...(protocols === undefined ? {} : { protocolRegistry: protocols })
      });
    }
    if (!protocols) {
      protocols = createAcademyReasoningProtocolRegistry({
        ...(academyList === undefined ? {} : { academyList })
      });
    }
  } catch (error) {
    return {
      status: 'invalid_configuration',
      routing,
      execution: null,
      results: [],
      synthesis: null,
      errors: [error instanceof Error ? error.message : String(error)]
    };
  }

  const execution = await executeInterdisciplinaryMission({
    routePlan: routing,
    dependencies,
    expertRegistry: experts,
    protocolRegistry: protocols,
    executeAcademy,
    synthesizeMission
  });

  return {
    ...execution,
    routing,
    execution
  };
}
