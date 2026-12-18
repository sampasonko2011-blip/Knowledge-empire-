import { validateConceptGraph, getConceptPrerequisiteChain } from './conceptGraphEngine.js';

function hasMasteryEvidence(evidence) {
  return evidence?.mastered === true && evidence?.independent === true &&
    evidence?.delayedRetention === true && Number.isFinite(evidence.score) &&
    evidence.score >= 0.8 && evidence.score <= 1;
}

function normalizePriority(value) {
  return Number.isFinite(value) && value >= 0 && value <= 1;
}

export function buildAdaptiveLearningPath({
  graph,
  learningUnits = [],
  masteryEvidence = {},
  cognitiveProfile = {},
  goals = [],
  maxItems = 12
} = {}) {
  const errors = [];
  if (!graph || !Array.isArray(graph.nodes)) errors.push('invalid_concept_graph');
  else errors.push(...validateConceptGraph(graph).errors.map((error) => 'invalid_graph:' + error));
  if (!Array.isArray(learningUnits)) errors.push('learning_units_must_be_array');
  if (!Array.isArray(goals) || goals.length === 0) errors.push('goals_required');
  if (!Number.isInteger(maxItems) || maxItems < 1 || maxItems > 100) errors.push('invalid_max_items');

  const bottlenecks = Array.isArray(cognitiveProfile?.bottlenecks) ? cognitiveProfile.bottlenecks : [];
  for (const item of bottlenecks) {
    if (!item || typeof item.skill !== 'string' || !item.skill || !(Number.isFinite(item.priority) && item.priority >= 0 && item.priority <= 1)) {
      errors.push('invalid_cognitive_priority:' + (item?.skill ?? 'unknown'));
    }
  }
  if (errors.length) return { status: 'invalid_input', errors: [...new Set(errors)], path: [], blockers: [] };

  const nodeById = new Map(graph.nodes.filter((node) => node.type === 'concept').map((node) => [node.id, node]));
  const unitByConcept = new Map();
  for (const unit of learningUnits) {
    if (!unit || typeof unit.conceptId !== 'string' || unitByConcept.has(unit.conceptId)) {
      errors.push('invalid_or_duplicate_learning_unit:' + (unit?.conceptId ?? 'unknown'));
    } else unitByConcept.set(unit.conceptId, unit);
  }
  for (const goal of goals) if (!nodeById.has(goal)) errors.push('unknown_goal:' + goal);
  if (errors.length) return { status: 'invalid_input', errors, path: [], blockers: [] };

  const required = new Set();
  for (const goal of goals) for (const id of getConceptPrerequisiteChain(graph, goal)) required.add(id);
  const evidenceMastered = new Set();
  for (const id of required) if (hasMasteryEvidence(masteryEvidence[id])) evidenceMastered.add(id);

  const blockers = [];
  for (const id of required) {
    if (!evidenceMastered.has(id) && !unitByConcept.has(id)) blockers.push({ code: 'missing_learning_unit', conceptId: id });
  }
  if (blockers.length) return { status: 'blocked', path: [], blockers, reason: 'Required concepts cannot be scheduled without authored learning units.' };

  const scheduled = new Set();
  const pending = new Set([...required].filter((id) => !evidenceMastered.has(id)));
  const path = [];
  const cognitivePriority = new Map(bottlenecks.map((item) => [item.skill, item.priority]));

  while (pending.size && path.length < maxItems) {
    const ready = [...pending].filter((id) =>
      (nodeById.get(id).prerequisiteIds ?? []).every((prerequisiteId) =>
        evidenceMastered.has(prerequisiteId) || scheduled.has(prerequisiteId)
      )
    );
    if (!ready.length) {
      blockers.push({ code: 'unresolved_prerequisite_chain', concepts: [...pending] });
      break;
    }
    const ranked = ready.map((id) => {
      const unit = unitByConcept.get(id);
      const tags = Array.isArray(unit.cognitiveTags) ? unit.cognitiveTags : [];
      const matched = tags.map((skill) => ({ skill, priority: cognitivePriority.get(skill) ?? 0 }))
        .filter((item) => item.priority > 0)
        .sort((a, b) => b.priority - a.priority)[0];
      return {
        id, unit, matched,
        priority: matched?.priority ?? 0
      };
    }).sort((a, b) => b.priority - a.priority || a.id.localeCompare(b.id));

    for (const item of ranked) {
      if (path.length >= maxItems) break;
      const reasons = [];
      if (item.matched) reasons.push('cognitive_bottleneck:' + item.matched.skill);
      if ((nodeById.get(item.id).prerequisiteIds ?? []).length) reasons.push('prerequisites_satisfied');
      if (!reasons.length) reasons.push('foundational_or_goal_relevance');
      const prerequisiteStates = (nodeById.get(item.id).prerequisiteIds ?? []).map((conceptId) => ({
        conceptId,
        state: evidenceMastered.has(conceptId) ? 'mastered_by_evidence' : 'scheduled_earlier'
      }));
      path.push({
        conceptId: item.id,
        learningUnitId: item.unit.id,
        estimatedMinutes: Number.isFinite(item.unit.estimatedMinutes) && item.unit.estimatedMinutes > 0 ? item.unit.estimatedMinutes : null,
        priorityReasons: reasons,
        prerequisiteStates
      });
      pending.delete(item.id);
      scheduled.add(item.id);
    }
  }

  if (pending.size) blockers.push({ code: 'path_limit_reached', remainingConcepts: [...pending] });
  if (!path.length && !blockers.length) return { status: 'already_mastered', path: [], blockers: [], completedGoals: goals };
  return {
    status: blockers.length ? 'partial' : 'available',
    path,
    blockers,
    completedGoals: goals.filter((goal) => hasMasteryEvidence(masteryEvidence[goal])),
    adaptationPolicy: 'Cognitive evidence changes prioritization and learning method, never prerequisite requirements or mastery evidence.'
  };
}
