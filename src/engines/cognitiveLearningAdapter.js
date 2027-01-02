const DIMENSION_TAGS = Object.freeze({
  reasoning: ['reasoning', 'logical_reasoning', 'quantitative_reasoning'],
  working_memory: ['working_memory', 'multi_step_reasoning'],
  attention: ['attention', 'selective_attention'],
  executive_control: ['executive_control', 'planning', 'inhibition'],
  problem_solving: ['problem_solving', 'strategy_selection'],
  metacognition: ['metacognition', 'self_explanation', 'error_monitoring'],
  strategy_flexibility: ['strategy_flexibility', 'multiple_representation'],
  transfer: ['transfer', 'application', 'novel_context'],
  learning_dynamics: ['retrieval_practice', 'spaced_practice', 'conceptual_explanation'],
  creative_thinking: ['creative_thinking', 'divergent_thinking'],
  memory_retrieval: ['memory_retrieval', 'retrieval_practice']
});

const ERROR_ADAPTATIONS = Object.freeze({
  multi_step_overload: ['chunked_steps', 'worked_example_then_fade'],
  recall_gap: ['spaced_retrieval', 'low_stakes_recall'],
  attention_drift: ['short_learning_blocks', 'single_goal_focus'],
  misconception: ['contrastive_examples', 'misconception_repair'],
  transfer_gap: ['varied_context_practice', 'novel_transfer_challenge'],
  strategy_rigidity: ['compare_multiple_strategies', 'strategy_switch_prompt'],
  explanation_gap: ['self_explanation_prompt', 'teach_back_check']
});

const MIN_CONFIDENCE = new Set(['moderate', 'high']);

function lessonTags(lesson) {
  return Array.isArray(lesson?.cognitiveTags) ? lesson.cognitiveTags : [];
}

export function buildCognitiveLearningPlan({
  lessons = [],
  cognitiveProfile = {},
  learningEvidence = [],
  maxItems = 12
} = {}) {
  if (!Array.isArray(lessons) || !Array.isArray(learningEvidence) ||
      !Number.isInteger(maxItems) || maxItems < 1 || maxItems > 100) {
    return { status: 'invalid_input', recommendations: [], evidenceCount: 0, errors: ['invalid_input'] };
  }

  const dimensions = cognitiveProfile?.dimensions && typeof cognitiveProfile.dimensions === 'object'
    ? cognitiveProfile.dimensions : {};
  const evidenceCount = learningEvidence.length;
  const evidenceByConcept = new Map();
  for (const evidence of learningEvidence) {
    if (!evidence || typeof evidence.conceptId !== 'string' || !evidence.conceptId) continue;
    const current = evidenceByConcept.get(evidence.conceptId) ?? [];
    current.push(evidence);
    evidenceByConcept.set(evidence.conceptId, current);
  }

  const recommendations = lessons.filter((lesson) => lesson && typeof lesson.id === 'string')
    .map((lesson) => {
      const reasons = [];
      const adaptations = [];
      let priority = 0;
      const tags = lessonTags(lesson);
      for (const [dimension, dimensionTags] of Object.entries(DIMENSION_TAGS)) {
        const metric = dimensions[dimension];
        if (!metric || metric.status !== 'observed_pattern' ||
            !MIN_CONFIDENCE.has(metric.confidence) ||
            !Number.isFinite(metric.averageScore) || metric.averageScore < 0 || metric.averageScore > 5) continue;
        if (!dimensionTags.some((tag) => tags.includes(tag))) continue;

        if (metric.averageScore <= 3.2) {
          const weight = metric.confidence === 'high' ? 0.32 : 0.24;
          priority = Math.max(priority, weight + (3.2 - metric.averageScore) * 0.12);
          reasons.push('repeated_cognitive_evidence:' + dimension);
          if (dimension === 'reasoning' || dimension === 'working_memory') adaptations.push('chunked_steps');
          if (dimension === 'attention') adaptations.push('short_learning_blocks');
          if (dimension === 'metacognition') adaptations.push('self_explanation_prompt');
          if (dimension === 'strategy_flexibility') adaptations.push('compare_multiple_strategies');
          if (dimension === 'transfer') adaptations.push('varied_context_practice');
          if (dimension === 'memory_retrieval' || dimension === 'learning_dynamics') adaptations.push('spaced_retrieval');
        } else if (metric.averageScore >= 4.2) {
          priority = Math.max(priority, 0.12);
          reasons.push('strength_based_extension:' + dimension);
          if (dimension === 'transfer') adaptations.push('novel_transfer_challenge');
          else adaptations.push('higher_complexity_challenge');
        }
      }

      const conceptEvidence = evidenceByConcept.get(lesson.conceptId) ?? [];
      const errorTags = [...new Set(conceptEvidence.flatMap((item) => Array.isArray(item.errorTags) ? item.errorTags : []))];
      for (const errorTag of errorTags) {
        const mapped = ERROR_ADAPTATIONS[errorTag];
        if (!mapped) continue;
        priority = Math.max(priority, 0.72);
        reasons.push('observed_learning_error:' + errorTag);
        adaptations.push(...mapped);
      }
      if (conceptEvidence.some((item) => item.assisted === true || item.independent === false)) {
        adaptations.push('independent_retrieval_check');
        reasons.push('independent_evidence_still_needed');
      }
      if (!adaptations.length) adaptations.push('standard_lesson_path');
      return {
        lessonId: lesson.id,
        conceptId: lesson.conceptId ?? null,
        priority: Number(priority.toFixed(3)),
        reasons: [...new Set(reasons)],
        adaptations: [...new Set(adaptations)],
        evidenceCount: conceptEvidence.length,
        masteryAwarded: false
      };
    })
    .sort((a, b) => b.priority - a.priority || a.lessonId.localeCompare(b.lessonId))
    .slice(0, maxItems);

  const hasUsableProfile = Object.values(dimensions).some((metric) =>
    metric?.status === 'observed_pattern' && MIN_CONFIDENCE.has(metric.confidence) &&
    Number.isFinite(metric.averageScore) && metric.averageScore >= 0 && metric.averageScore <= 5
  );
  return {
    status: hasUsableProfile || evidenceCount > 0 ? 'available' : 'insufficient_evidence',
    recommendations,
    evidenceCount,
    policy: 'Cognitive and learning evidence adapts lesson order and method only; prerequisites and independent mastery validation remain unchanged.'
  };
}
