import { academies as canonicalAcademies } from '../data/academies.js';
import { knowledgeGraphs } from '../data/knowledgeGraphs.js';
import { getCurriculumCoverage } from './curriculumCoverageEngine.js';

const nonEmptyText = (value) => typeof value === 'string' && value.trim().length > 0;
const nonEmptyArray = (value) => Array.isArray(value) && value.length > 0;
const validUrl = (value) => {
  if (!nonEmptyText(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};

const checksFor = (lesson) => {
  const objectives = nonEmptyArray(lesson.objectives) &&
    lesson.objectives.every((item) => item && nonEmptyText(item.id) &&
      nonEmptyText(item.description) && nonEmptyArray(item.successCriteria) &&
      item.successCriteria.every(nonEmptyText));
  const prerequisites = Array.isArray(lesson.prerequisites) &&
    lesson.prerequisites.every(nonEmptyText);
  const pathways = lesson.levelPathways && ['foundation', 'core', 'advanced', 'challenge']
    .every((level) => nonEmptyText(lesson.levelPathways[level]));
  const examples = nonEmptyArray(lesson.workedExamples) &&
    lesson.workedExamples.every((item) => item && nonEmptyText(item.prompt) &&
      nonEmptyText(item.solution) && nonEmptyText(item.reasoning));
  const checks = nonEmptyArray(lesson.checksForUnderstanding) &&
    lesson.checksForUnderstanding.every((item) => item && nonEmptyText(item.prompt) &&
      nonEmptyText(item.expectedResponse) && nonEmptyText(item.feedback));
  const misconceptions = nonEmptyArray(lesson.commonMistakes) &&
    lesson.commonMistakes.every((item) => item && typeof item === 'object' &&
      nonEmptyText(item.misconception) && nonEmptyText(item.correction));
  const retrieval = nonEmptyArray(lesson.retrievalPractice) &&
    lesson.retrievalPractice.every((item) => item && nonEmptyText(item.prompt) &&
      nonEmptyText(item.expectedResponse));
  const spaced = nonEmptyArray(lesson.spacedReview) &&
    lesson.spacedReview.every((item) => item && nonEmptyText(item.delay) &&
      nonEmptyText(item.prompt));
  const transfer = nonEmptyArray(lesson.transferTasks) &&
    lesson.transferTasks.every((item) => item && nonEmptyText(item.context) &&
      nonEmptyText(item.prompt) && nonEmptyText(item.evidence));
  const metacognition = nonEmptyArray(lesson.metacognitivePrompts) &&
    lesson.metacognitivePrompts.every(nonEmptyText);
  const sources = nonEmptyArray(lesson.sources) &&
    lesson.sources.every((item) => item && nonEmptyText(item.title) &&
      validUrl(item.url) && nonEmptyText(item.accessedAt));
  const review = lesson.review && lesson.review.status === 'reviewed' &&
    nonEmptyText(lesson.review.reviewerRole) && nonEmptyText(lesson.review.reviewedAt);

  return [
    { id: 'identity', label: 'Identité du concept', passed: nonEmptyText(lesson.id) && nonEmptyText(lesson.subjectId) && nonEmptyText(lesson.conceptId) && nonEmptyText(lesson.title) },
    { id: 'learning_objectives', label: 'Objectifs mesurables', passed: Boolean(objectives) },
    { id: 'explanation', label: 'Explication substantielle', passed: nonEmptyText(lesson.explanation) && lesson.explanation.trim().length >= 180 },
    { id: 'prerequisites', label: 'Prérequis explicites', passed: Boolean(prerequisites) },
    { id: 'level_pathways', label: 'Progression multi-niveaux', passed: Boolean(pathways) },
    { id: 'worked_examples', label: 'Exemples raisonnés', passed: Boolean(examples) },
    { id: 'formative_checks', label: 'Vérifications avec feedback', passed: Boolean(checks) },
    { id: 'misconception_guidance', label: 'Erreurs et corrections', passed: Boolean(misconceptions) },
    { id: 'retrieval_practice', label: 'Récupération active', passed: Boolean(retrieval) },
    { id: 'spaced_review', label: 'Révision espacée', passed: Boolean(spaced) },
    { id: 'transfer_tasks', label: 'Transfert et métacognition', passed: Boolean(transfer) && Boolean(metacognition) },
    { id: 'sources', label: 'Sources traçables', passed: Boolean(sources) },
    { id: 'review', label: 'Relecture pédagogique', passed: Boolean(review) }
  ];
};

export function auditLessonQuality(lesson = {}) {
  if (!lesson || typeof lesson !== 'object' || Array.isArray(lesson)) {
    return { status: 'invalid', checks: [], missing: ['identity'], passed: 0, total: 0 };
  }
  const checks = checksFor(lesson);
  const missing = checks.filter((item) => !item.passed).map((item) => item.id);
  const identity = checks.find((item) => item.id === 'identity');
  const status = !identity.passed ? 'invalid' : missing.length ? 'needs_enrichment' : 'review_ready';
  return Object.freeze({
    status,
    checks: Object.freeze(checks.map((item) => Object.freeze({ ...item }))),
    missing: Object.freeze(missing),
    passed: checks.length - missing.length,
    total: checks.length,
    score: checks.length ? (checks.length - missing.length) / checks.length : 0,
    masteryDecision: 'not_assessed',
    note: 'Review readiness is not a mastery decision; independent evidence remains required.'
  });
}

export function auditCurriculumQuality({ academies = canonicalAcademies, lessons = [] } = {}) {
  if (!Array.isArray(academies) || !Array.isArray(lessons)) {
    return { status: 'invalid_input', academyCount: 0, lessonCount: 0, reviewReady: 0, needsEnrichment: 0, invalid: 0, uncoveredConceptCount: null, academyReports: [] };
  }
  let coverage;
  try {
    coverage = getCurriculumCoverage({ academies, knowledgeGraphs, lessons });
  } catch (error) {
    return { status: 'invalid_input', academyCount: academies.length, lessonCount: lessons.length, reviewReady: 0, needsEnrichment: 0, invalid: lessons.length, uncoveredConceptCount: null, academyReports: [], error: error.message };
  }
  const reports = lessons.map((lesson) => ({ lessonId: lesson?.id ?? null, academyId: lesson?.subjectId ?? null, ...auditLessonQuality(lesson) }));
  const reviewReady = reports.filter((item) => item.status === 'review_ready').length;
  const needsEnrichment = reports.filter((item) => item.status === 'needs_enrichment').length;
  const invalid = reports.filter((item) => item.status === 'invalid').length;
  const academyReports = academies.map((academy) => {
    const scoped = reports.filter((item) => item.academyId === academy.id);
    return {
      academyId: academy.id,
      academyName: academy.name,
      lessonCount: scoped.length,
      reviewReady: scoped.filter((item) => item.status === 'review_ready').length,
      needsEnrichment: scoped.filter((item) => item.status === 'needs_enrichment').length,
      invalid: scoped.filter((item) => item.status === 'invalid').length,
      missingByLesson: scoped.map((item) => ({ lessonId: item.lessonId, missing: item.missing }))
    };
  });
  return Object.freeze({
    status: invalid ? 'invalid' : needsEnrichment ? 'needs_enrichment' : 'review_ready',
    academyCount: academies.length,
    lessonCount: lessons.length,
    reviewReady,
    needsEnrichment,
    invalid,
    uncoveredConceptCount: coverage.uncoveredConcepts.length,
    conceptCount: coverage.totalConcepts,
    authoredConceptLessons: coverage.authoredLessons,
    coverage: coverage.coverage,
    academyReports: Object.freeze(academyReports)
  });
}
