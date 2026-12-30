import { buildCognitiveLearningPlan } from './cognitiveLearningAdapter.js';

export function buildCognitiveLessonPlan({ lessons = [], observations = [], learningEvidence = {} } = {}) {
  const dimensions = {};
  for (const dimension of ['reasoning','working_memory','attention','executive_control','problem_solving','metacognition','strategy_flexibility','transfer','learning_dynamics','creative_thinking']) {
    const entries = observations.filter((item) => item?.dimension === dimension && Number.isFinite(item.score) && item.score >= 0 && item.score <= 5);
    const sessions = new Set(entries.map((item) => item.sessionId).filter(Boolean));
    const enough = entries.length >= 3 && sessions.size >= 2;
    dimensions[dimension] = {
      status: enough ? 'observed_pattern' : 'insufficient_evidence',
      confidence: enough ? (entries.length >= 8 && sessions.size >= 3 ? 'high' : 'moderate') : 'low',
      averageScore: enough ? Number((entries.reduce((sum, item) => sum + item.score, 0) / entries.length).toFixed(2)) : null,
      observationCount: entries.length, sessionCount: sessions.size
    };
  }
  const evidence = Object.entries(learningEvidence).map(([conceptId, value]) => ({
    conceptId, errorTags: value?.observedErrors > 0 ? ['recall_gap'] : [],
    assisted: value?.independent === false
  }));
  const plan = buildCognitiveLearningPlan({ lessons, cognitiveProfile: { dimensions }, learningEvidence: evidence });
  const cognitiveNeeds = Object.entries(dimensions).filter(([, item]) => item.status === 'observed_pattern' && item.averageScore <= 3.2).map(([dimension]) => dimension);
  const orderedLessons = plan.recommendations.map((item) => {
    const original = lessons.find((lesson) => lesson.id === item.lessonId);
    return { ...original, priority: item.priority, priorityReasons: item.reasons.map((reason) => reason.replace('repeated_cognitive_evidence:', 'observed_cognitive_need:')), masteryDecision: 'not_assessed' };
  });
  return { status: cognitiveNeeds.length ? 'personalized' : 'baseline', orderedLessons, cognitiveNeeds, masteredConceptIds: [], authority: 'learning_path_recommendation_only' };
}
