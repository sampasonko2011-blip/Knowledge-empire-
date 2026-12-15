import { validateKnowledgeGraph, getPrerequisiteGaps } from './knowledgeGraph.js';

const DAY_MS = 24 * 60 * 60 * 1000;

function validDate(value) {
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? new Date(parsed) : null;
}

function orderConcepts(graph, selectedIds, masteredIds) {
  const byId = new Map(graph.concepts.map((item) => [item.id, item]));
  const ordered = [];
  const visited = new Set();
  function visit(id) {
    if (visited.has(id) || masteredIds.has(id)) return;
    visited.add(id);
    const item = byId.get(id);
    if (!item) return;
    for (const prerequisite of item.prerequisites ?? []) visit(prerequisite);
    ordered.push(item);
  }
  for (const id of selectedIds) visit(id);
  return ordered;
}

export function buildSchoolPreparationPlan({
  planningDays,
  subjects = [],
  graphs = [],
  conceptIds = [],
  masteredConceptIds = [],
  priorityGaps = [],
  reviewsDue = [],
  now = new Date().toISOString()
} = {}) {
  const errors = [];
  if (!Number.isInteger(planningDays) || planningDays < 1 || planningDays > 5) errors.push('planning_days_out_of_range');
  if (!Array.isArray(subjects) || subjects.length === 0) errors.push('subjects_required');
  const uniqueSubjects = Array.isArray(subjects) ? [...new Set(subjects.filter((id) => typeof id === 'string' && id.trim()))] : [];
  const graphBySubject = new Map((Array.isArray(graphs) ? graphs : []).filter(Boolean).map((graph) => [graph.subjectId, graph]));
  for (const subjectId of uniqueSubjects) {
    if (!graphBySubject.has(subjectId)) errors.push(`unknown_subject:${subjectId}`);
  }
  const startDate = validDate(now);
  if (!startDate) errors.push('invalid_current_date');
  if (errors.length) return { status: 'invalid_config', errors };

  const selectedGraphs = uniqueSubjects.map((id) => graphBySubject.get(id));
  const knownConceptIds = new Set(selectedGraphs.flatMap((graph) => graph.concepts.map((concept) => concept.id)));
  for (const conceptId of (Array.isArray(conceptIds) ? conceptIds : [])) {
    if (!knownConceptIds.has(conceptId)) errors.push(`unknown_concept:${conceptId}`);
  }
  if (errors.length) return { status: 'invalid_config', errors };

  const graphErrors = selectedGraphs.flatMap((graph) => {
    const validation = validateKnowledgeGraph(graph);
    return validation.valid ? [] : validation.errors.map((error) => ({ subjectId: graph.subjectId, ...error }));
  });
  if (graphErrors.length) return { status: 'invalid_curriculum', errors: graphErrors };

  const mastered = new Set(Array.isArray(masteredConceptIds) ? masteredConceptIds : []);
  const requestedConcepts = Array.isArray(conceptIds) ? conceptIds : [];
  const gaps = Array.isArray(priorityGaps)
    ? priorityGaps.filter((gap) => gap && typeof gap.conceptId === 'string' && typeof gap.subjectId === 'string')
    : [];
  const days = Array.from({ length: planningDays }, (_, index) => ({
    day: index + 1,
    date: new Date(startDate.getTime() + index * DAY_MS).toISOString(),
    focus: index === 0 ? 'diagnose_and_build' : index === planningDays - 1 ? 'integrate_and_prove' : 'learn_practice_retrieve',
    activities: []
  }));

  days[0].activities.push({
    type: 'baseline_diagnostic',
    subjectIds: uniqueSubjects,
    conceptIds: requestedConcepts,
    resultsStatus: 'not_yet_assessed',
    purpose: 'identify_current_knowledge_and_gaps'
  });

  const scheduledConceptIds = [];
  const learningSequence = [];
  for (const graph of selectedGraphs) {
    const graphConceptIds = requestedConcepts.length
      ? requestedConcepts.filter((id) => graph.concepts.some((concept) => concept.id === id))
      : graph.concepts.map((concept) => concept.id);
    const expandedIds = new Set(graphConceptIds);
    for (const id of graphConceptIds) {
      for (const prerequisiteId of getPrerequisiteGaps(graph, id, [...mastered])) expandedIds.add(prerequisiteId);
    }
    const ordered = orderConcepts(graph, [...expandedIds], mastered);
    const subjectGaps = gaps.filter((gap) => gap.subjectId === graph.subjectId);
    const priorityIds = new Set(subjectGaps.map((gap) => gap.conceptId));
    for (const concept of ordered) {
      learningSequence.push({
        subjectId: graph.subjectId,
        concept,
        priority: priorityIds.has(concept.id)
      });
    }
  }

  for (let index = 0; index < learningSequence.length; index++) {
    const item = learningSequence[index];
    const dayIndex = Math.min(planningDays - 1, Math.floor(index * planningDays / Math.max(1, learningSequence.length)));
    days[dayIndex].activities.push({
      type: item.priority ? 'learn_or_repair' : 'learn_or_retrieve',
      subjectId: item.subjectId,
      conceptId: item.concept.id,
      title: item.concept.title,
      difficultyPolicy: 'adaptive',
      prerequisiteIds: item.concept.prerequisites ?? [],
      proofRequired: ['concept_exam', 'applied_challenge', 'delayed_retention']
    });
    scheduledConceptIds.push(item.concept.id);
  }

  // Every preparation day has useful practice, even when the curriculum has fewer new concepts than days.
  for (let index = 0; index < days.length; index++) {
    const conceptsAvailable = scheduledConceptIds.slice(0, Math.max(1, Math.ceil((index + 1) * scheduledConceptIds.length / planningDays)));
    if (conceptsAvailable.length > 0 && !days[index].activities.some((activity) =>
      activity.type === 'learn_or_repair' || activity.type === 'learn_or_retrieve'
    )) {
      days[index].activities.push({
        type: 'retrieval_and_practice',
        conceptIds: conceptsAvailable,
        difficultyPolicy: 'adaptive',
        purpose: 'consolidate_and_retrieve'
      });
    }
  }

  const dueReviews = Array.isArray(reviewsDue) ? reviewsDue.filter((review) =>
    review && typeof review.conceptId === 'string' && scheduledConceptIds.includes(review.conceptId)
  ) : [];
  for (const review of dueReviews) {
    const dayIndex = Math.min(planningDays - 1, Math.max(0, Number.isInteger(review.dayOffset) ? review.dayOffset : 1));
    days[dayIndex].activities.push({
      type: 'spaced_retrieval',
      conceptId: review.conceptId,
      interval: review.interval ?? 'scheduled_review'
    });
  }

  for (let index = 0; index < days.length; index++) {
    if (index > 0 && index < days.length - 1) {
      const previousConcepts = days[index - 1].activities.filter((activity) => activity.conceptId).map((activity) => activity.conceptId);
      if (previousConcepts.length) days[index].activities.push({
        type: 'spaced_retrieval',
        conceptIds: previousConcepts,
        interval: 'next_day_retrieval'
      });
    }
    if (index === planningDays - 1) {
      days[index].activities.push({
        type: 'integrated_school_assessment',
        subjectIds: uniqueSubjects,
        conceptIds: scheduledConceptIds,
        requiresNovelQuestions: true,
        requiresIndependentApplication: true
      });
    }
  }

  return {
    status: 'ready',
    plan: {
      mode: 'school',
      planningDays,
      startDate: startDate.toISOString(),
      subjects: uniqueSubjects,
      difficultyPolicy: 'adaptive',
      diagnostic: {
        type: 'baseline_diagnostic',
        resultsStatus: 'not_yet_assessed',
        purpose: 'measure_before_adapting'
      },
      days,
      finalAssessment: {
        type: 'integrated_school_assessment',
        resultsStatus: 'not_yet_generated',
        requiresNovelQuestions: true,
        requiresIndependentApplication: true
      },
      adaptation: {
        status: gaps.length > 0 ? 'evidence_based' : 'insufficient_evidence',
        priorityConceptIds: [...new Set(gaps.map((gap) => gap.conceptId))],
        rationale: gaps.length > 0
          ? 'Priorities use supplied observed learning gaps.'
          : 'No learner-specific diagnostic evidence was supplied; the plan starts with a baseline diagnostic.'
      },
      scheduledConceptIds
    }
  };
}
