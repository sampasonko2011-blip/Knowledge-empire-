function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function compare(actual, operator, expected) {
  if (operator === 'gte') return actual >= expected;
  if (operator === 'lte') return actual <= expected;
  if (operator === 'gt') return actual > expected;
  if (operator === 'lt') return actual < expected;
  if (operator === 'eq') return actual === expected;
  return false;
}

function validateScenario(scenario) {
  const errors = [];
  if (!scenario || typeof scenario !== 'object') return ['scenario_required'];
  for (const key of ['id', 'title', 'domain']) {
    if (typeof scenario[key] !== 'string' || !scenario[key].trim()) errors.push(`missing_${key}`);
  }
  if (!Number.isInteger(scenario.turnLimit) || scenario.turnLimit < 1 || scenario.turnLimit > 100) errors.push('invalid_turn_limit');
  if (!Array.isArray(scenario.variables) || scenario.variables.length === 0) errors.push('variables_required');
  const variableIds = new Set();
  for (const variable of scenario.variables ?? []) {
    if (!variable || typeof variable.id !== 'string' || !variable.id.trim() || variableIds.has(variable.id)) {
      errors.push('invalid_or_duplicate_variable_id');
      continue;
    }
    variableIds.add(variable.id);
    if (typeof variable.label !== 'string' || !Number.isFinite(variable.initial) ||
        !Number.isFinite(variable.min) || !Number.isFinite(variable.max) ||
        variable.min > variable.max || variable.initial < variable.min || variable.initial > variable.max) {
      errors.push(`invalid_variable:${variable.id}`);
    }
  }
  if (!Array.isArray(scenario.actions) || scenario.actions.length === 0) errors.push('actions_required');
  const actionIds = new Set();
  for (const action of scenario.actions ?? []) {
    if (!action || typeof action.id !== 'string' || !action.id.trim() || actionIds.has(action.id)) {
      errors.push('invalid_or_duplicate_action_id');
      continue;
    }
    actionIds.add(action.id);
    if (typeof action.label !== 'string' || !action.label.trim() ||
        !action.effects || typeof action.effects !== 'object' || Array.isArray(action.effects)) errors.push(`invalid_action:${action.id}`);
    for (const [variableId, delta] of Object.entries(action.effects ?? {})) {
      if (!variableIds.has(variableId) || !Number.isFinite(delta)) errors.push(`invalid_action_effect:${action.id}:${variableId}`);
    }
    if (action.requires !== undefined && !Array.isArray(action.requires)) errors.push(`invalid_action_requirements:${action.id}`);
    for (const requirement of action.requires ?? []) {
      if (!variableIds.has(requirement.variableId) || !Number.isFinite(requirement.value) ||
          !['gte', 'lte', 'gt', 'lt', 'eq'].includes(requirement.operator)) errors.push(`invalid_requirement:${action.id}`);
    }
    if (action.rationaleRequired === true && action.rationaleRequired !== true) errors.push(`invalid_rationale_policy:${action.id}`);
  }
  for (const constraint of scenario.constraints ?? []) {
    if (!variableIds.has(constraint.variableId) || !Number.isFinite(constraint.value) ||
        !['gte', 'lte', 'gt', 'lt', 'eq'].includes(constraint.operator)) errors.push(`invalid_constraint:${constraint.id ?? 'unknown'}`);
  }
  const eventIds = new Set();
  for (const event of scenario.events ?? []) {
    if (!event || typeof event.id !== 'string' || !event.id.trim() || eventIds.has(event.id) ||
        event.trigger?.type !== 'turn_at_least' || !Number.isInteger(event.trigger.value) || event.trigger.value < 1) {
      errors.push('invalid_event');
      continue;
    }
    eventIds.add(event.id);
    for (const [variableId, delta] of Object.entries(event.effects ?? {})) {
      if (!variableIds.has(variableId) || !Number.isFinite(delta)) errors.push(`invalid_event_effect:${event.id}:${variableId}`);
    }
  }
  for (const objective of scenario.objectives ?? []) {
    if (!variableIds.has(objective.variableId) || !Number.isFinite(objective.target) ||
        !['gte', 'lte', 'gt', 'lt', 'eq'].includes(objective.operator) ||
        !Number.isFinite(objective.weight) || objective.weight <= 0) errors.push(`invalid_objective:${objective.id ?? 'unknown'}`);
  }
  return errors;
}

function constraintViolations(scenario, state) {
  return (scenario.constraints ?? []).filter((constraint) =>
    !compare(state[constraint.variableId], constraint.operator, constraint.value)
  ).map((constraint) => ({
    id: constraint.id,
    variableId: constraint.variableId,
    actual: state[constraint.variableId],
    operator: constraint.operator,
    required: constraint.value,
    message: constraint.message ?? 'Constraint not met.'
  }));
}

export function createSimulationSession({ scenario } = {}) {
  const errors = validateScenario(scenario);
  if (errors.length) return { status: 'invalid_scenario', errors };
  const safeScenario = clone(scenario);
  const state = Object.fromEntries(safeScenario.variables.map((variable) => [variable.id, variable.initial]));
  return {
    status: 'running',
    session: {
      scenario: safeScenario,
      state,
      turn: 0,
      history: [],
      triggeredEventIds: [],
      status: 'running',
      constraintViolations: constraintViolations(safeScenario, state)
    }
  };
}

export function applySimulationDecision({
  session,
  actionId,
  rationale = '',
  evidence = [],
  confidence
} = {}) {
  if (!session || session.status !== 'running' || !session.scenario) return { status: 'session_closed', session };
  if (session.turn >= session.scenario.turnLimit) return { status: 'session_closed', session };
  const action = session.scenario.actions.find((item) => item.id === actionId);
  if (!action) return { status: 'invalid_decision', session, errors: ['unknown_action'] };
  if (action.rationaleRequired === true && (typeof rationale !== 'string' || !rationale.trim())) {
    return { status: 'decision_blocked', session, reasons: ['rationale_required'] };
  }
  if (!Number.isFinite(confidence) || confidence < 0 || confidence > 1) {
    return { status: 'invalid_decision', session, errors: ['confidence_must_be_between_zero_and_one'] };
  }
  const suppliedEvidence = Array.isArray(evidence) ? [...new Set(evidence.filter((item) => typeof item === 'string'))] : [];
  const requiredEvidence = Array.isArray(action.evidence) ? action.evidence : [];
  const missingEvidence = requiredEvidence.filter((item) => !suppliedEvidence.includes(item));
  if (missingEvidence.length) return { status: 'decision_blocked', session, reasons: ['required_evidence_missing'], missingEvidence };

  for (const requirement of action.requires ?? []) {
    if (!compare(session.state[requirement.variableId], requirement.operator, requirement.value)) {
      return { status: 'decision_blocked', session, reasons: ['precondition_not_met'], failedRequirement: requirement };
    }
  }

  const nextState = { ...session.state };
  for (const [variableId, delta] of Object.entries(action.effects)) nextState[variableId] += delta;
  const variablesById = new Map(session.scenario.variables.map((variable) => [variable.id, variable]));
  const outOfBounds = Object.entries(nextState).filter(([id, value]) => {
    const variable = variablesById.get(id);
    return value < variable.min || value > variable.max;
  }).map(([id, value]) => ({ variableId: id, value, min: variablesById.get(id).min, max: variablesById.get(id).max }));
  const violations = constraintViolations(session.scenario, nextState);
  if (outOfBounds.length || violations.length) {
    return {
      status: 'decision_blocked',
      session,
      reasons: [...(outOfBounds.length ? ['variable_bounds_would_be_violated'] : []), ...(violations.length ? ['safety_constraint_would_be_violated'] : [])],
      outOfBounds,
      constraintViolations: violations
    };
  }

  const nextTurn = session.turn + 1;
  const triggeredEvents = [];
  const triggeredIds = new Set(session.triggeredEventIds);
  for (const event of session.scenario.events ?? []) {
    if (triggeredIds.has(event.id) || (event.once === true && triggeredIds.has(event.id)) ||
        (event.trigger.type === 'turn_at_least' && nextTurn < event.trigger.value)) continue;
    for (const [variableId, delta] of Object.entries(event.effects ?? {})) {
      const variable = variablesById.get(variableId);
      nextState[variableId] = Math.max(variable.min, Math.min(variable.max, nextState[variableId] + delta));
    }
    triggeredIds.add(event.id);
    triggeredEvents.push(event.id);
  }

  const nextSession = {
    ...session,
    state: nextState,
    turn: nextTurn,
    triggeredEventIds: [...triggeredIds],
    constraintViolations: constraintViolations(session.scenario, nextState),
    history: [...session.history, {
      turn: nextTurn,
      actionId,
      rationale: rationale.trim(),
      evidence: suppliedEvidence,
      confidence,
      before: { ...session.state },
      after: { ...nextState },
      events: triggeredEvents,
      constraintViolations: constraintViolations(session.scenario, nextState)
    }]
  };
  return { status: 'running', session: nextSession };
}

export function completeSimulation({ session } = {}) {
  if (!session || session.status !== 'running' || !session.scenario) return { status: 'session_closed', session };
  const objectives = (session.scenario.objectives ?? []).map((objective) => {
    const actual = session.state[objective.variableId];
    const achieved = compare(actual, objective.operator, objective.target);
    return {
      id: objective.id,
      variableId: objective.variableId,
      actual,
      operator: objective.operator,
      target: objective.target,
      achieved,
      weight: objective.weight
    };
  });
  const totalWeight = objectives.reduce((sum, item) => sum + item.weight, 0);
  const achievedWeight = objectives.filter((item) => item.achieved).reduce((sum, item) => sum + item.weight, 0);
  const report = {
    scenarioId: session.scenario.id,
    turnsCompleted: session.turn,
    objectives,
    weightedScore: totalWeight > 0 ? Math.round((achievedWeight / totalWeight) * 100) : null,
    decisions: session.history.map((entry) => ({
      turn: entry.turn,
      actionId: entry.actionId,
      rationale: entry.rationale,
      evidence: entry.evidence,
      confidence: entry.confidence,
      events: entry.events
    })),
    constraintViolations: session.constraintViolations,
    debrief: {
      status: 'available',
      strengths: objectives.filter((item) => item.achieved).map((item) => item.id),
      improvementAreas: objectives.filter((item) => !item.achieved).map((item) => item.id),
      reflectionPrompts: [
        'Which evidence most influenced your decision?',
        'What trade-off did you accept, and what alternative did you reject?',
        'How well did your confidence match the outcome?',
        'What new information would make you revise your strategy?'
      ],
      evidenceLimit: 'This report measures performance in this scenario only; it does not certify real-world professional competence.'
    }
  };
  return { status: 'completed', session: { ...session, status: 'completed' }, report };
}
