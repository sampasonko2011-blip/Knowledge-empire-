import test from 'node:test';
import assert from 'node:assert/strict';
import { executeInterdisciplinaryMission } from '../src/engines/academyCollaborationOrchestrator.js';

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
