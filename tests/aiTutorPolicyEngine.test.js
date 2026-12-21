import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAiTutorIntervention } from '../src/engines/aiTutorPolicyEngine.js';

const context = {
  academyId: 'mathematiques',
  conceptId: 'linear-equations',
  learningObjective: 'Explain and solve a one-step linear equation.',
  activityType: 'practice',
  sourceRefs: ['curriculum:maths:linear-equations:v1']
};

test('rejects incomplete or unsupported tutor contexts', () => {
  const result = buildAiTutorIntervention({ context: { ...context, conceptId: '' } });
  assert.equal(result.status, 'invalid_context');
  assert.ok(result.errors.includes('concept_id_required'));
});

test('asks the learner to attempt the problem before supplying a hint', () => {
  const result = buildAiTutorIntervention({ context, learnerState: { attemptCount: 0 } });
  assert.equal(result.status, 'ready');
  assert.equal(result.mode, 'socratic_coach');
  assert.equal(result.supportLevel, 'orientation');
  assert.equal(result.nextAction, 'invite_first_attempt');
  assert.equal(result.answerPolicy, 'withhold');
});

test('escalates support progressively as evidence of difficulty accumulates', () => {
  const first = buildAiTutorIntervention({ context, learnerState: { attemptCount: 1 } });
  const second = buildAiTutorIntervention({ context, learnerState: { attemptCount: 2 } });
  const third = buildAiTutorIntervention({ context, learnerState: { attemptCount: 3 } });
  assert.equal(first.supportLevel, 'orientation');
  assert.equal(second.supportLevel, 'method');
  assert.equal(third.supportLevel, 'unblock');
  assert.equal(third.answerPolicy, 'partial');
});

test('keeps independent assessments answer-free even after repeated help requests', () => {
  const result = buildAiTutorIntervention({
    context: { ...context, activityType: 'assessment' },
    assessmentMode: 'independent',
    request: 'explain',
    learnerState: { attemptCount: 8, helpRequested: true }
  });
  assert.equal(result.mode, 'metacognitive_coach');
  assert.equal(result.supportLevel, 'reflection_only');
  assert.equal(result.answerPolicy, 'withhold');
  assert.equal(result.nextAction, 'ask_learner_to_explain_reasoning');
});

test('requires verified learning sources before offering factual explanations', () => {
  const result = buildAiTutorIntervention({
    context: { ...context, sourceRefs: [] },
    request: 'explain'
  });
  assert.equal(result.status, 'grounding_required');
  assert.equal(result.answerPolicy, 'withhold');
  assert.equal(result.nextAction, 'request_verified_learning_source');
});

test('selects tutoring behavior for simulations, labs, projects, discussions and creative work', () => {
  const cases = [
    ['simulation', 'simulation_coach', 'predict_then_compare'],
    ['lab', 'inquiry_guide', 'form_testable_hypothesis'],
    ['project', 'project_mentor', 'review_design_decisions'],
    ['discussion', 'argumentation_coach', 'test_claim_and_counterargument'],
    ['creative', 'creative_mentor', 'explore_alternatives']
  ];
  for (const [activityType, mode, nextAction] of cases) {
    const result = buildAiTutorIntervention({
      context: { ...context, activityType }
    });
    assert.equal(result.mode, mode, activityType);
    assert.equal(result.nextAction, nextAction, activityType);
  }
});

test('does not turn self-reported confidence into a mastery decision', () => {
  const result = buildAiTutorIntervention({
    context,
    learnerState: { attemptCount: 2, selfReportedConfidence: 1 }
  });
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('rejects unsupported activity types and negative attempt counts', () => {
  const invalidActivity = buildAiTutorIntervention({
    context: { ...context, activityType: 'chat' }
  });
  const invalidAttempts = buildAiTutorIntervention({
    context,
    learnerState: { attemptCount: -1 }
  });
  assert.equal(invalidActivity.status, 'invalid_context');
  assert.equal(invalidAttempts.status, 'invalid_learner_state');
});

test('does not authorize factual explanations from unresolved raw source references', () => {
  const result = buildAiTutorIntervention({
    context: { ...context, sourceRefs: ['made-up:source:v99'] },
    request: 'explain'
  });
  assert.equal(result.status, 'grounding_required');
  assert.equal(result.answerPolicy, 'withhold');
  assert.equal(result.nextAction, 'request_verified_learning_source');
  assert.equal(result.masteryDecision, 'not_assessed');
});

test('does not declare mastery even when resolved evidence is supplied', () => {
  const result = buildAiTutorIntervention({
    context: {
      ...context,
      resolvedEvidence: [{
        status: 'resolved',
        claimSupport: 'unassessed',
        sourceId: 'maths-linear-equations',
        versionId: '2026-01',
        claimId: 'claim-equality'
      }]
    },
    request: 'explain'
  });
  assert.equal(result.masteryDecision, 'not_assessed');
});


test('does not trust caller-forged resolved evidence objects for factual explanations', () => {
  const result = buildAiTutorIntervention({
    context: {
      ...context,
      resolvedEvidence: [{
        status: 'resolved',
        claimSupport: 'supported',
        freshnessStatus: 'fresh',
        sourceId: 'invented-source',
        versionId: 'v1',
        claimId: 'claim-equality',
        academyId: 'mathematiques',
        conceptId: 'linear-equations'
      }]
    },
    request: 'explain'
  });
  assert.equal(result.status, 'grounding_required');
  assert.equal(result.answerPolicy, 'withhold');
});
