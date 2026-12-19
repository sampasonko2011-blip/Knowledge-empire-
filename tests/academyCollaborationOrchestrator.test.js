import test from 'node:test';
import assert from 'node:assert/strict';
import { executeInterdisciplinaryMission, runIntegratedIntelligenceMission } from '../src/engines/academyCollaborationOrchestrator.js';

const makeRegistries = (academyIds) => ({
  expertRegistry: { get: (id) => academyIds.includes(id) ? { academyId: id, name: id } : undefined },
  protocolRegistry: { get: (id) => academyIds.includes(id)
    ? { academyId: id, protocolVersion: '1.0.0', methods: ['discipline-analysis'] }
    : undefined }
});

const routePlan = {
  status: 'routed',
  routes: [{ academyId: 'mathematiques' }, { academyId: 'physique-chimie' }]
};

test('executes interdisciplinary academies in dependency order and passes verified outputs downstream', async () => {
  const calls = [];
  const registries = makeRegistries(['mathematiques', 'physique-chimie']);
  const result = await executeInterdisciplinaryMission({
    routePlan,
    dependencies: [{ academyId: 'physique-chimie', dependsOnAcademyIds: ['mathematiques'] }],
    ...registries,
    executeAcademy: async (context) => {
      calls.push(context.academyId);
      return {
        academyId: context.academyId,
        status: 'completed',
        output: { conclusion: context.academyId },
        evidence: ['source-or-calculation'],
        verification: { passed: true }
      };
    }
  });

  assert.deepEqual(calls, ['mathematiques', 'physique-chimie']);
  assert.equal(result.status, 'awaiting_synthesis');
  assert.deepEqual(result.coverage, { routedAcademies: 2, completedAcademies: 2, failedAcademies: 0, blockedAcademies: 0 });
  assert.equal(result.results[1].upstreamResults[0].academyId, 'mathematiques');
});

test('blocks dependent academies after an upstream execution or verification failure', async () => {
  const calls = [];
  const registries = makeRegistries(['mathematiques', 'physique-chimie']);
  const result = await executeInterdisciplinaryMission({
    routePlan,
    dependencies: [{ academyId: 'physique-chimie', dependsOnAcademyIds: ['mathematiques'] }],
    ...registries,
    executeAcademy: async ({ academyId }) => {
      calls.push(academyId);
      return {
        academyId,
        status: 'completed',
        output: { conclusion: 'unverified' },
        evidence: ['evidence'],
        verification: { passed: academyId !== 'mathematiques' }
      };
    }
  });

  assert.deepEqual(calls, ['mathematiques']);
  assert.equal(result.status, 'partial');
  assert.equal(result.results[0].status, 'failed');
  assert.equal(result.results[1].status, 'blocked');
  assert.equal(result.coverage.blockedAcademies, 1);
});

test('refuses to execute a routed academy without its registered expert and protocol', async () => {
  let executed = false;
  const result = await executeInterdisciplinaryMission({
    routePlan: { status: 'routed', routes: [{ academyId: 'mathematiques' }] },
    ...makeRegistries([]),
    executeAcademy: async () => { executed = true; }
  });

  assert.equal(executed, false);
  assert.equal(result.status, 'invalid_configuration');
  assert.ok(result.errors.includes('missing_academy_expert:mathematiques'));
  assert.ok(result.errors.includes('missing_reasoning_protocol:mathematiques'));
});

test('rejects expert or protocol records bound to a different academy identity', async () => {
  let executed = false;
  const result = await executeInterdisciplinaryMission({
    routePlan: { status: 'routed', routes: [{ academyId: 'mathematiques' }] },
    expertRegistry: { get: () => ({ academyId: 'physique-chimie' }) },
    protocolRegistry: { get: () => ({ academyId: 'mathematiques', protocolVersion: '1.0.0' }) },
    executeAcademy: async () => { executed = true; }
  });

  assert.equal(executed, false);
  assert.equal(result.status, 'invalid_configuration');
  assert.ok(result.errors.includes('academy_expert_identity_mismatch:mathematiques'));
});

test('rejects an unversioned or mismatched reasoning protocol before execution', async () => {
  let executed = false;
  const result = await executeInterdisciplinaryMission({
    routePlan: { status: 'routed', routes: [{ academyId: 'mathematiques' }] },
    expertRegistry: { get: () => ({ academyId: 'mathematiques' }) },
    protocolRegistry: { get: () => ({ academyId: 'mathematiques', methods: ['analysis'] }) },
    executeAcademy: async () => { executed = true; }
  });

  assert.equal(executed, false);
  assert.equal(result.status, 'invalid_configuration');
  assert.ok(result.errors.includes('invalid_reasoning_protocol:mathematiques'));
});

test('does not pass failed academy output to downstream execution', async () => {
  let downstreamReceived = null;
  const registries = makeRegistries(['mathematiques', 'physique-chimie']);
  const result = await executeInterdisciplinaryMission({
    routePlan,
    dependencies: [{ academyId: 'physique-chimie', dependsOnAcademyIds: ['mathematiques'] }],
    ...registries,
    executeAcademy: async ({ academyId, upstreamResults }) => {
      if (academyId === 'physique-chimie') downstreamReceived = upstreamResults;
      return {
        academyId,
        status: 'completed',
        output: { conclusion: academyId },
        evidence: academyId === 'mathematiques' ? [] : ['evidence'],
        verification: { passed: true }
      };
    }
  });

  assert.equal(result.results[0].status, 'failed');
  assert.equal(result.results[1].status, 'blocked');
  assert.equal(downstreamReceived, null);
});

test('declares mission completion only after a separately verified synthesis', async () => {
  const registries = makeRegistries(['mathematiques']);
  const result = await executeInterdisciplinaryMission({
    routePlan: { status: 'routed', routes: [{ academyId: 'mathematiques' }] },
    ...registries,
    executeAcademy: async ({ academyId }) => ({
      academyId, status: 'completed', output: { conclusion: 'validated-result' },
      evidence: ['calculation'], verification: { passed: true }
    }),
    synthesizeMission: async ({ academyResults }) => ({
      status: 'completed',
      output: { conclusion: 'integrated-conclusion', sources: academyResults.length },
      evidence: ['cross-academy-consistency-check'],
      verification: { passed: true }
    })
  });

  assert.equal(result.status, 'completed');
  assert.equal(result.synthesis.status, 'completed');
  assert.equal(result.synthesis.output.conclusion, 'integrated-conclusion');
});

test('does not declare mission completion when synthesis is unverified', async () => {
  const registries = makeRegistries(['mathematiques']);
  const result = await executeInterdisciplinaryMission({
    routePlan: { status: 'routed', routes: [{ academyId: 'mathematiques' }] },
    ...registries,
    executeAcademy: async ({ academyId }) => ({
      academyId, status: 'completed', output: { conclusion: 'validated-result' },
      evidence: ['calculation'], verification: { passed: true }
    }),
    synthesizeMission: async () => ({
      status: 'completed', output: { conclusion: 'unsupported' },
      evidence: [], verification: { passed: false }
    })
  });

  assert.equal(result.status, 'synthesis_failed');
  assert.equal(result.synthesis.status, 'failed');
  assert.ok(result.synthesis.errors.includes('mission_synthesis_evidence_missing'));
});

test('integrates canonical intelligence routing with verified academy execution and synthesis', async () => {
  const calls = [];
  const result = await runIntegratedIntelligenceMission({
    requiredDomains: ['quantitative-intelligence'],
    expertRegistry: {
      get: (id) => ({ academyId: id, name: id })
    },
    protocolRegistry: {
      get: (id) => ({
        academyId: id,
        protocolVersion: '1.0.0',
        methods: ['formal-proof'],
        evidenceCriteria: ['traceable-derivation'],
        verificationChecks: ['independent-recalculation'],
        limitations: ['assumptions-bound-conclusion'],
        escalationTriggers: ['empirical-check-required']
      })
    },
    executeAcademy: async ({ academyId, route }) => {
      calls.push({ academyId, route });
      return {
        academyId, status: 'completed', output: { result: 'proved' },
        evidence: ['proof-step-chain'], verification: { passed: true }
      };
    },
    synthesizeMission: async ({ academyResults }) => ({
      status: 'completed',
      output: { integrated: true, contributingAcademies: academyResults.length },
      evidence: ['cross-academy-review'],
      verification: { passed: true }
    })
  });

  assert.equal(result.status, 'completed');
  assert.ok(calls.length > 0);
  assert.ok(calls.every(({ route }) => route.domainIds.includes('quantitative-intelligence')));
  assert.equal(result.routing.status, 'routed');
  assert.equal(result.synthesis.output.integrated, true);
});

test('does not invoke academy execution when canonical routing rejects an unknown domain', async () => {
  let executed = false;
  const result = await runIntegratedIntelligenceMission({
    requiredDomains: ['unknown-domain'],
    expertRegistry: { get: () => undefined },
    protocolRegistry: { get: () => undefined },
    executeAcademy: async () => { executed = true; }
  });

  assert.equal(executed, false);
  assert.equal(result.status, 'invalid_routing');
  assert.ok(result.routing.errors.includes('unknown_domain:unknown-domain'));
});

test('uses canonical expert and protocol registries when no runtime registries are injected', async () => {
  let executionCount = 0;
  const result = await runIntegratedIntelligenceMission({
    requiredDomains: ['quantitative-intelligence'],
    requiredFieldRefs: [{ domainId: 'quantitative-intelligence', fieldId: 'mathematics' }],
    executeAcademy: async ({ academyId }) => {
      executionCount += 1;
      return {
        academyId, status: 'completed', output: { solved: true },
        evidence: ['verified-derivation'], verification: { passed: true }
      };
    },
    synthesizeMission: async ({ academyResults }) => ({
      status: 'completed',
      output: { academyCount: academyResults.length },
      evidence: ['cross-check'],
      verification: { passed: true }
    })
  });

  assert.equal(result.status, 'completed');
  assert.ok(executionCount > 0);
  assert.equal(result.routing.status, 'routed');
});

test('integrates claim reconciliation and arbitration planning into verified mission synthesis', async () => {
  const registries = makeRegistries(['mathematiques', 'physique-chimie']);
  const claim = {
    claimId: 'claim:energy',
    statement: 'Energy is conserved under the stated conditions.',
    conclusion: 'conserved'
  };
  const result = await executeInterdisciplinaryMission({
    routePlan,
    ...registries,
    executeAcademy: async ({ academyId }) => ({
      academyId,
      status: 'completed',
      output: { claims: [claim] },
      evidence: [{
        claimId: 'claim:energy',
        stance: 'supports',
        relevance: 'direct',
        probativeStrength: 'moderate',
        kind: 'calculation',
        description: `Independent derivation by ${academyId}`
      }],
      verification: { passed: true }
    }),
    synthesizeMission: async () => ({
      status: 'completed',
      output: { summary: 'Energy conservation supported' },
      evidence: ['independent-cross-check'],
      verification: { passed: true }
    })
  });

  assert.equal(result.status, 'completed');
  assert.equal(result.reasoning.status, 'convergent');
  assert.equal(result.reasoning.claims[0].selectedConclusion, 'conserved');
  assert.equal(result.arbitration.status, 'provisional_validation');
  assert.equal(result.arbitration.items[0].action, 'external_domain_validation');
});

test('keeps mission synthesis complete but marks reasoning pending when academies provide no structured claims', async () => {
  const registries = makeRegistries(['mathematiques']);
  const result = await executeInterdisciplinaryMission({
    routePlan: { status: 'routed', routes: [{ academyId: 'mathematiques' }] },
    ...registries,
    executeAcademy: async ({ academyId }) => ({
      academyId, status: 'completed', output: { summary: 'A result' },
      evidence: ['source'], verification: { passed: true }
    }),
    synthesizeMission: async () => ({
      status: 'completed', output: { summary: 'Integrated' },
      evidence: ['cross-check'], verification: { passed: true }
    })
  });

  assert.equal(result.status, 'completed');
  assert.equal(result.reasoning, null);
  assert.equal(result.arbitration, null);
  assert.equal(result.reasoningStatus, 'awaiting_structured_claims');
});


test('routes conflicting academy conclusions to independent arbitration without selecting a winner', async () => {
  const registries = makeRegistries(['mathematiques', 'physique-chimie']);
  const result = await executeInterdisciplinaryMission({
    routePlan,
    ...registries,
    executeAcademy: async ({ academyId }) => ({
      academyId,
      status: 'completed',
      output: { claims: [{
        claimId: 'claim:model',
        statement: 'The model is valid under the stated conditions.',
        conclusion: academyId === 'mathematiques' ? 'valid' : 'invalid'
      }] },
      evidence: [{
        claimId: 'claim:model',
        stance: 'supports',
        kind: 'analysis',
        description: `Reviewed by ${academyId}`
      }],
      verification: { passed: true }
    }),
    synthesizeMission: async () => ({
      status: 'completed', output: { summary: 'Conflicting findings' },
      evidence: ['review-trace'], verification: { passed: true }
    })
  });

  assert.equal(result.status, 'completed');
  assert.equal(result.reasoning.status, 'disputed');
  assert.equal(result.reasoning.claims[0].selectedConclusion, null);
  assert.equal(result.arbitration.status, 'review_required');
  assert.equal(result.arbitration.items[0].action, 'independent_adjudication');
});

test('routes missing claim-linked evidence to evidence collection rather than provisional agreement', async () => {
  const registries = makeRegistries(['mathematiques', 'physique-chimie']);
  const result = await executeInterdisciplinaryMission({
    routePlan,
    ...registries,
    executeAcademy: async ({ academyId }) => ({
      academyId,
      status: 'completed',
      output: { claims: [{
        claimId: 'claim:motion',
        statement: 'The measured motion follows the stated model.',
        conclusion: 'model-supported'
      }, {
        claimId: 'claim:auxiliary',
        statement: 'The auxiliary check is internally consistent.',
        conclusion: 'consistent'
      }] },
      evidence: academyId === 'mathematiques' ? [{
        claimId: 'claim:motion',
        stance: 'supports',
        kind: 'calculation',
        description: 'Derivation'
      }, {
        claimId: 'claim:auxiliary',
        stance: 'supports',
        kind: 'cross-check',
        description: 'Auxiliary derivation'
      }] : [{
        claimId: 'claim:auxiliary',
        stance: 'supports',
        kind: 'cross-check',
        description: 'Auxiliary derivation'
      }],
      verification: { passed: true }
    }),
    synthesizeMission: async () => ({
      status: 'completed', output: { summary: 'Evidence incomplete' },
      evidence: ['review-trace'], verification: { passed: true }
    })
  });

  assert.equal(result.status, 'completed');
  assert.equal(result.reasoning.status, 'unresolved');
  assert.equal(result.reasoning.claims[0].status, 'insufficient_evidence');
  assert.equal(result.reasoning.claims[0].selectedConclusion, null);
  assert.equal(result.arbitration.status, 'evidence_collection_required');
  assert.equal(result.arbitration.items[0].action, 'collect_missing_evidence');
});

test('rejects malformed structured claims without disguising reasoning failure as completion', async () => {
  const registries = makeRegistries(['mathematiques', 'physique-chimie']);
  const result = await executeInterdisciplinaryMission({
    routePlan,
    ...registries,
    executeAcademy: async ({ academyId }) => ({
      academyId,
      status: 'completed',
      output: { claims: [{ claimId: 'claim:broken', conclusion: 'unknown' }] },
      evidence: [{
        claimId: 'claim:broken', stance: 'supports',
        kind: 'analysis', description: 'Malformed claim fixture'
      }],
      verification: { passed: true }
    }),
    synthesizeMission: async () => ({
      status: 'completed', output: { summary: 'Synthesis complete' },
      evidence: ['review-trace'], verification: { passed: true }
    })
  });

  assert.equal(result.status, 'reasoning_failed');
  assert.equal(result.reasoning, null);
  assert.equal(result.arbitration, null);
  assert.equal(result.reasoningStatus, 'invalid_structured_claims');
});


test('preserves conflicting source-validity checks through the complete interdisciplinary mission', async () => {
  const registries = makeRegistries(['mathematiques', 'physique-chimie']);
  const result = await executeInterdisciplinaryMission({
    routePlan,
    ...registries,
    executeAcademy: async ({ academyId }) => ({
      academyId,
      status: 'completed',
      output: { claims: [{
        claimId: 'claim:energy',
        statement: 'Energy is conserved under the stated conditions.',
        conclusion: academyId === 'mathematiques' ? 'conserved' : 'not-conserved'
      }] },
      evidence: [{
        claimId: 'claim:energy',
        stance: academyId === 'mathematiques' ? 'supports' : 'refutes',
        relevance: 'direct',
        probativeStrength: 'moderate',
        kind: 'audit',
        description: `Independent source review by ${academyId}`,
        sourceId: `source:audit:${academyId}`,
        sourceFamilyId: `family:audit:${academyId}`,
        sourceChallenges: [{
          sourceId: 'source:shared-primary',
          status: academyId === 'mathematiques' ? 'contested' : 'invalidated'
        }]
      }],
      verification: { passed: true }
    }),
    synthesizeMission: async () => ({
      status: 'completed',
      output: { summary: 'Conflicting academy conclusions and source assessments' },
      evidence: ['cross-academy-review'],
      verification: { passed: true }
    })
  });

  assert.equal(result.status, 'completed');
  assert.equal(result.reasoning.status, 'disputed');
  assert.equal(result.reasoning.claims[0].status, 'disputed');
  assert.ok(result.reasoning.claims[0].resolutionReasons.includes('conflicting_source_challenge_statuses'));
  assert.deepEqual(result.reasoning.claims[0].evidence.conflictingSourceChallengeIds, ['source:shared-primary']);

  const item = result.arbitration.items[0];
  assert.equal(result.arbitration.status, 'review_required');
  assert.equal(item.action, 'independent_adjudication');
  assert.equal(item.selectedConclusion, null);
  assert.ok(item.requiredChecks.includes('compare_evidence_methods_and_assumptions'));
  assert.ok(item.requiredChecks.includes('identify_conflicting_source_validity_assessments'));
  assert.ok(item.requiredChecks.includes('compare_challenge_provenance_and_methods'));
  assert.ok(item.requiredChecks.includes('reassess_dependent_evidence_after_adjudication'));
});


test('isolates source-validity arbitration checks between multiple disputed claims in one mission', async () => {
  const registries = makeRegistries(['mathematiques', 'physique-chimie']);
  const result = await executeInterdisciplinaryMission({
    routePlan,
    ...registries,
    executeAcademy: async ({ academyId }) => ({
      academyId,
      status: 'completed',
      output: { claims: [{
        claimId: 'claim:energy',
        statement: 'Energy is conserved under the stated conditions.',
        conclusion: academyId === 'mathematiques' ? 'conserved' : 'not-conserved'
      }, {
        claimId: 'claim:motion',
        statement: 'The object maintains constant velocity under the stated conditions.',
        conclusion: academyId === 'mathematiques' ? 'constant' : 'changing'
      }] },
      evidence: [{
        claimId: 'claim:energy',
        stance: academyId === 'mathematiques' ? 'supports' : 'refutes',
        kind: 'audit',
        description: `Energy review by ${academyId}`,
        sourceId: `source:energy-audit:${academyId}`,
        sourceFamilyId: `family:energy-audit:${academyId}`,
        sourceChallenges: [{
          sourceId: 'source:shared-energy-primary',
          status: academyId === 'mathematiques' ? 'contested' : 'invalidated'
        }]
      }, {
        claimId: 'claim:motion',
        stance: academyId === 'mathematiques' ? 'supports' : 'refutes',
        kind: 'analysis',
        description: `Motion analysis by ${academyId}`,
        sourceId: `source:motion-analysis:${academyId}`,
        sourceFamilyId: `family:motion-analysis:${academyId}`,
        dependsOnSourceIds: []
      }],
      verification: { passed: true }
    }),
    synthesizeMission: async () => ({
      status: 'completed',
      output: { summary: 'Two independently disputed claims' },
      evidence: ['cross-claim-review'],
      verification: { passed: true }
    })
  });

  assert.equal(result.status, 'completed');
  assert.equal(result.reasoning.status, 'disputed');
  assert.equal(result.reasoning.claims.length, 2);
  const energy = result.reasoning.claims.find(({ claimId }) => claimId === 'claim:energy');
  const motion = result.reasoning.claims.find(({ claimId }) => claimId === 'claim:motion');
  assert.equal(energy.status, 'disputed');
  assert.equal(motion.status, 'disputed');
  assert.ok(energy.resolutionReasons.includes('conflicting_source_challenge_statuses'));
  assert.ok(!motion.resolutionReasons.includes('conflicting_source_challenge_statuses'));
  assert.deepEqual(energy.evidence.conflictingSourceChallengeIds, ['source:shared-energy-primary']);
  assert.deepEqual(motion.evidence.conflictingSourceChallengeIds, []);

  const energyPlan = result.arbitration.items.find(({ claimId }) => claimId === 'claim:energy');
  const motionPlan = result.arbitration.items.find(({ claimId }) => claimId === 'claim:motion');
  assert.equal(energyPlan.action, 'independent_adjudication');
  assert.equal(motionPlan.action, 'independent_adjudication');
  assert.ok(energyPlan.requiredChecks.includes('identify_conflicting_source_validity_assessments'));
  assert.ok(!motionPlan.requiredChecks.includes('identify_conflicting_source_validity_assessments'));
  assert.ok(!motionPlan.requiredChecks.includes('compare_challenge_provenance_and_methods'));
});
