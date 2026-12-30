import { buildCognitiveLearningPlan } from './cognitiveLearningAdapter.js';

export function buildPersonalizedLessonPlan({ lessons = [], cognitiveProfile = {}, learningEvidence = {} } = {}) {
  const evidence = Object.entries(learningEvidence).map(([conceptId, value]) => ({
    conceptId,
    errorTags: [
      ...(Number.isFinite(value?.delayedRetentionScore) && value.delayedRetentionScore < 0.6 ? ['recall_gap'] : []),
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
  // Keep authored prerequisite order even when a cognitive priority is high.
  const rank = new Map(mapped.map((item, index) => [item.id, index]));
  const byId = new Map(mapped.map((item) => [item.id, item]));
  const ordered = [];
  const visited = new Set();
  const visit = (item) => {
    if (!item || visited.has(item.id)) return;
    visited.add(item.id);
    for (const prerequisite of item.prerequisiteConceptIds ?? []) visit(mapped.find((entry) => entry.conceptId === prerequisite));
    ordered.push(item);
  };
  mapped.sort((a, b) => b.priority - a.priority || rank.get(a.id) - rank.get(b.id)).forEach(visit);
  return { lessons: ordered, authority: 'learning_path_recommendation_only', status: result.status };
}
