import { buildCognitiveLearningPlan } from './cognitiveLearningAdapter.js';

export function buildPersonalizedLessonPlan({ lessons = [], cognitiveProfile = {}, learningEvidence = {} } = {}) {
  if (!Array.isArray(lessons) || !learningEvidence || typeof learningEvidence !== 'object' || Array.isArray(learningEvidence)) {
    return { lessons: [], authority: 'learning_path_recommendation_only', status: 'invalid_input' };
  }

  const evidence = Object.entries(learningEvidence).map(([lessonOrConceptId, value]) => ({
    conceptId: lessons.find((lesson) => lesson.id === lessonOrConceptId)?.conceptId ?? lessonOrConceptId,
    errorTags: [
      ...((Number.isFinite(value?.recentIndependentScore) && value.recentIndependentScore < 0.6) ||
        (Number.isFinite(value?.delayedRetentionScore) && value.delayedRetentionScore < 0.6) ? ['recall_gap'] : []),
      ...(Number.isFinite(value?.repeatedErrors) && value.repeatedErrors >= 2 ? ['misconception'] : [])
    ],
    assisted: value?.independent === false
  }));
  const result = buildCognitiveLearningPlan({ lessons, cognitiveProfile, learningEvidence: evidence });
  const mapped = result.recommendations.map((item) => {
    const lesson = lessons.find((entry) => entry.id === item.lessonId);
    const reasons = item.reasons.map((reason) => {
      if (reason.startsWith('repeated_cognitive_evidence:')) return reason.replace('repeated_cognitive_evidence:', 'evidence_based_learning_need:');
      if (reason.startsWith('observed_learning_error:recall_gap')) return 'fragile_retention';
      if (reason.startsWith('observed_learning_error:misconception')) return 'repeated_errors';
      return reason;
    });
    const dimension = reasons.find((reason) => reason.startsWith('evidence_based_learning_need:'))?.split(':')[1];
    return {
      ...lesson,
      priority: item.priority,
      priorityReasons: reasons.length ? reasons : ['curriculum_order'],
      learningApproach: dimension === 'reasoning' ? 'worked_examples_and_explain_why' : 'adaptive_practice',
      personalizationConfidence: dimension ? (cognitiveProfile.dimensions?.[dimension]?.confidence ?? 'none') : 'none',
      masteryDecision: 'not_assessed'
    };
  });

  // Stable tie-breaking preserves authored curriculum order.
  const authoredIndex = new Map(lessons.map((lesson, index) => [lesson.id, index]));
  const ordered = [];
  const visited = new Set();
  const visit = (item) => {
    if (!item || visited.has(item.id)) return;
    visited.add(item.id);
    for (const prerequisite of item.prerequisiteConceptIds ?? []) {
      visit(mapped.find((entry) => entry.conceptId === prerequisite));
    }
    ordered.push(item);
  };
  mapped.sort((a, b) => b.priority - a.priority || authoredIndex.get(a.id) - authoredIndex.get(b.id)).forEach(visit);
  return { lessons: ordered, authority: 'learning_path_recommendation_only', status: result.status };
}
