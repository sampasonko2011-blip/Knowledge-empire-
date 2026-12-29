import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSimulationSession,
  applySimulationDecision,
  completeSimulation
} from '../src/engines/simulationEngine.js';

const scenario = {
  id: 'water-system-lab',
  title: 'Gestion intégrée d’un réseau d’eau',
  domain: 'environmental_science',
  turnLimit: 4,
  variables: [
    { id: 'reservoir', label: 'Réserve', initial: 80, min: 0, max: 100, unit: '%' },
    { id: 'quality', label: 'Qualité', initial: 70, min: 0, max: 100, unit: '/100' },
    { id: 'budget', label: 'Budget', initial: 50, min: 0, max: 100, unit: 'credits' }
  ],
  constraints: [
    { id: 'minimum-quality', variableId: 'quality', operator: 'gte', value: 40, message: 'La qualité minimale doit être maintenue.' }
  ],
  actions: [
    {
      id: 'inspect',
      label: 'Inspecter le réseau',
      effects: { budget: -5 },
      evidence: ['inspection_data'],
      requires: [],
      rationaleRequired: true
    },
    {
      id: 'repair',
      label: 'Réparer une fuite',
      effects: { reservoir: 10, budget: -20 },
      evidence: ['inspection_data'],
      requires: [{ variableId: 'budget', operator: 'gte', value: 20 }],
      rationaleRequired: true
    },
    {
      id: 'unsafe-treatment',
      label: 'Traitement non vérifié',
      effects: { quality: -50 },
      evidence: [],
      requires: [],
      rationaleRequired: true
    }
  ],
  events: [
    {
      id: 'drought',
      label: 'Sécheresse',
      trigger: { type: 'turn_at_least', value: 2 },
      effects: { reservoir: -25 },
      once: true
    }
  ],
  objectives: [
    { id: 'protect-quality', variableId: 'quality', operator: 'gte', target: 60, weight: 2 },
    { id: 'preserve-reserve', variableId: 'reservoir', operator: 'gte', target: 60, weight: 1 },
    { id: 'budget-positive', variableId: 'budget', operator: 'gte', target: 0, weight: 1 }
  ]
};

test('creates a validated simulation session with isolated initial state', () => {
  const result = createSimulationSession({ scenario });
  assert.equal(result.status, 'running');
  assert.equal(result.session.state.reservoir, 80);
  assert.equal(result.session.turn, 0);
  assert.deepEqual(result.session.history, []);
});

test('rejects malformed scenarios and unknown variable references', () => {
  const result = createSimulationSession({
    scenario: { ...scenario, actions: [{ id: 'broken', label: 'Broken', effects: { missing: -1 } }] }
  });
  assert.equal(result.status, 'invalid_scenario');
});

test('applies an evidence-backed decision and records rationale and confidence', () => {
  const session = createSimulationSession({ scenario }).session;
  const result = applySimulationDecision({
    session,
    actionId: 'inspect',
    rationale: 'Collect measurements before choosing an intervention.',
    evidence: ['inspection_data'],
    confidence: 0.8
  });
  assert.equal(result.status, 'running');
  assert.equal(result.session.state.budget, 45);
  assert.equal(result.session.history[0].rationale, 'Collect measurements before choosing an intervention.');
  assert.equal(result.session.history[0].confidence, 0.8);
});

test('blocks actions when required evidence or preconditions are missing', () => {
  const session = createSimulationSession({ scenario }).session;
  const result = applySimulationDecision({
    session,
    actionId: 'repair',
    rationale: 'Repair now',
    evidence: [],
    confidence: 0.5
  });
  assert.equal(result.status, 'decision_blocked');
  assert.equal(result.session.turn, 0);
  assert.equal(result.session.state.budget, 50);
});

test('rejects decisions that violate safety constraints or variable bounds without clamping silently', () => {
  const session = createSimulationSession({ scenario }).session;
  const result = applySimulationDecision({
    session,
    actionId: 'unsafe-treatment',
    rationale: 'Try it',
    evidence: [],
    confidence: 0.2
  });
  assert.equal(result.status, 'decision_blocked');
  assert.equal(result.session.state.quality, 70);
});

test('fires a scheduled event once and preserves the event trace', () => {
  let session = createSimulationSession({ scenario }).session;
  session = applySimulationDecision({ session, actionId: 'inspect', rationale: 'First inspection', evidence: ['inspection_data'], confidence: 0.7 }).session;
  const result = applySimulationDecision({ session, actionId: 'inspect', rationale: 'Second inspection', evidence: ['inspection_data'], confidence: 0.7 });
  assert.equal(result.session.state.reservoir, 55);
  assert.equal(result.session.history[1].events[0], 'drought');
  assert.equal(result.session.triggeredEventIds.includes('drought'), true);
});

test('completion produces a weighted objective score and evidence-based debrief', () => {
  let session = createSimulationSession({ scenario }).session;
  session = applySimulationDecision({ session, actionId: 'inspect', rationale: 'Inspect first', evidence: ['inspection_data'], confidence: 0.9 }).session;
  const result = completeSimulation({ session });
  assert.equal(result.status, 'completed');
  assert.equal(result.report.objectives.length, 3);
  assert.equal(result.report.debrief.status, 'available');
  assert.equal(typeof result.report.weightedScore, 'number');
  assert.equal(result.report.decisions.length, 1);
});

test('does not allow decisions after completion or beyond the turn limit', () => {
  const session = createSimulationSession({ scenario }).session;
  const completed = completeSimulation({ session }).session;
  const result = applySimulationDecision({ session: completed, actionId: 'inspect', rationale: 'Too late', evidence: ['inspection_data'], confidence: 0.5 });
  assert.equal(result.status, 'session_closed');
});

test('recurring scenario events fire on every eligible turn when once is false', () => {
  const recurring = {
    ...scenario,
    turnLimit: 3,
    events: [{ id: 'daily-demand', label: 'Demande quotidienne', trigger: { type: 'turn_at_least', value: 1 }, effects: { reservoir: -5 }, once: false }]
  };
  let session = createSimulationSession({ scenario: recurring }).session;
  session = applySimulationDecision({ session, actionId: 'inspect', rationale: 'Observe first', evidence: ['inspection_data'], confidence: 0.7 }).session;
  assert.equal(session.state.reservoir, 75);
  session = applySimulationDecision({ session, actionId: 'inspect', rationale: 'Observe again', evidence: ['inspection_data'], confidence: 0.7 }).session;
  assert.equal(session.state.reservoir, 70);
  assert.equal(session.history[1].events[0], 'daily-demand');
});

test('debrief retains the difference between stated confidence and objective outcome', () => {
  let session = createSimulationSession({ scenario }).session;
  session = applySimulationDecision({
    session, actionId: 'inspect', rationale: 'High confidence from initial evidence',
    evidence: ['inspection_data'], confidence: 0.95
  }).session;
  const result = completeSimulation({ session });
  assert.equal(result.report.decisions[0].confidence, 0.95);
  assert.ok(result.report.debrief.reflectionPrompts.some((prompt) => prompt.toLowerCase().includes('confidence')));
});
