const GATES = Object.freeze([
  {
    id: 'execution',
    title: 'Execution',
    action: 'Rebuild one core idea from memory, then solve a short familiar task without hints.',
    evidence: 'An independently completed response with the reasoning steps visible.'
  },
  {
    id: 'generalization',
    title: 'Generalization',
    action: 'Apply the same principle to a changed example and explain what stayed invariant.',
    evidence: 'A correct explanation connecting the familiar and changed examples.'
  },
  {
    id: 'transfer',
    title: 'Transfer',
    action: 'Use the principle in a different context or connect it to another academy.',
    evidence: 'A solution in the new context with an explicit link to the underlying principle.'
  },
  {
    id: 'stress',
    title: 'Stress',
    action: 'Complete a bounded challenge with an added constraint, ambiguity or limited information.',
    evidence: 'A reasoned response that states assumptions, checks and remaining uncertainty.'
  }
]);

const hash = (value) => {
  let result = 2166136261;
  for (const character of value) {
    result ^= character.codePointAt(0);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
};

const isDate = (value) => typeof value === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value + 'T00:00:00.000Z')) &&
  new Date(value + 'T00:00:00.000Z').toISOString().slice(0, 10) === value;

export function createDailyQuestPlan({ date, academyIds = [], learnerId = 'local-learner' } = {}) {
  if (!isDate(date) || !Array.isArray(academyIds) || academyIds.length < 4 ||
      academyIds.some((id) => typeof id !== 'string' || !id.trim()) ||
      new Set(academyIds).size !== academyIds.length ||
      typeof learnerId !== 'string' || !learnerId.trim()) {
    return { status: 'invalid_input', date: null, quests: [] };
  }

  const seed = hash(date + '|' + learnerId);
  const selected = [...academyIds]
    .map((academyId) => ({ academyId, score: hash(seed + '|' + academyId) }))
    .sort((a, b) => a.score - b.score || a.academyId.localeCompare(b.academyId))
    .slice(0, 4);

  const quests = GATES.map((gate, index) => {
    const academyId = selected[index].academyId;
    return Object.freeze({
      id: 'dq-' + date + '-' + gate.id + '-' + academyId,
      academyId,
      humanMasteryGate: gate.id,
      title: gate.title + ' · ' + academyId,
      action: gate.action,
      evidence: gate.evidence,
      estimatedMinutes: [8, 10, 12, 12][index],
      version: '1.0.0'
    });
  });

  return Object.freeze({
    status: 'ready',
    date,
    version: '1.0.0',
    learnerId,
    quests: Object.freeze(quests)
  });
}

export function validateDailyQuestPlan(plan, academyIds = []) {
  const errors = [];
  if (!plan || plan.status !== 'ready' || !isDate(plan.date)) errors.push('invalid_plan_header');
  if (!Array.isArray(academyIds)) errors.push('academy_ids_must_be_array');
  if (!Array.isArray(plan?.quests) || plan.quests.length !== 4) errors.push('exactly_four_daily_quests_required');

  const seenIds = new Set();
  const seenGates = new Set();
  for (const quest of Array.isArray(plan?.quests) ? plan.quests : []) {
    if (!quest || typeof quest !== 'object') {
      errors.push('invalid_quest');
      continue;
    }
    if (typeof quest.id !== 'string' || seenIds.has(quest.id)) errors.push('duplicate_or_missing_quest_id');
    seenIds.add(quest.id);
    if (!academyIds.includes(quest.academyId)) errors.push('unknown_quest_academy:' + quest.academyId);
    if (!GATES.some((gate) => gate.id === quest.humanMasteryGate) || seenGates.has(quest.humanMasteryGate)) {
      errors.push('invalid_or_duplicate_mastery_gate:' + quest.humanMasteryGate);
    }
    seenGates.add(quest.humanMasteryGate);
    if (typeof quest.action !== 'string' || quest.action.trim().length <= 10) errors.push('quest_action_required:' + quest.id);
    if (typeof quest.evidence !== 'string' || quest.evidence.trim().length <= 10) errors.push('quest_evidence_required:' + quest.id);
    if (!Number.isInteger(quest.estimatedMinutes) || quest.estimatedMinutes < 1) errors.push('invalid_estimated_minutes:' + quest.id);
    if (quest.version !== '1.0.0') errors.push('unsupported_quest_version:' + quest.id);
  }

  if (seenGates.size !== 4) errors.push('all_human_mastery_gates_required');
  return { valid: errors.length === 0, errors: [...new Set(errors)] };
}

export function getDailyQuestProgress(plan, completedQuestIds = []) {
  if (!plan || plan.status !== 'ready' || !Array.isArray(plan.quests) || !Array.isArray(completedQuestIds)) {
    return { completed: 0, total: 0, completionRate: 0, masteryDecision: 'not_assessed', learningEvidence: 'none' };
  }
  const validIds = new Set(plan.quests.map((quest) => quest.id));
  const completedIds = new Set(completedQuestIds.filter((id) => typeof id === 'string' && validIds.has(id)));
  const completed = completedIds.size;
  return {
    completed,
    total: plan.quests.length,
    completionRate: completed / plan.quests.length,
    masteryDecision: 'not_assessed',
    learningEvidence: completed ? 'daily_activity_only' : 'none'
  };
}


export function createDailyQuestEvidenceSubmission({ plan, questId, response, submittedAt } = {}) {
  if (!plan || plan.status !== 'ready' || !Array.isArray(plan.quests)) {
    return { status: 'invalid_plan', masteryDecision: 'not_assessed' };
  }
  const quest = plan.quests.find((item) => item.id === questId);
  if (!quest) return { status: 'invalid_quest', masteryDecision: 'not_assessed' };
  if (typeof submittedAt !== 'string' || !Number.isFinite(Date.parse(submittedAt))) {
    return { status: 'invalid_timestamp', masteryDecision: 'not_assessed' };
  }
  if (typeof response !== 'string' || response.trim().length < 40) {
    return { status: 'invalid_evidence', masteryDecision: 'not_assessed' };
  }
  return Object.freeze({
    status: 'recorded',
    questId: quest.id,
    academyId: quest.academyId,
    humanMasteryGate: quest.humanMasteryGate,
    response: response.trim(),
    submittedAt: new Date(submittedAt).toISOString(),
    verification: 'learner_submitted_unverified',
    masteryDecision: 'not_assessed'
  });
}
