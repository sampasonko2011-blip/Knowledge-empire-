import { validateLesson } from './lessonEngine.js';

export function validateLessonCatalog(lessons = [], graph = {}) {
  const errors = [];
  if (!Array.isArray(lessons)) return { valid: false, errors: ['lessons_must_be_array'] };
  const graphNodes = Array.isArray(graph?.nodes) ? graph.nodes : [];
  const concepts = new Map(graphNodes.filter((node) => node?.type === 'concept').map((node) => [node.id, node]));
  const lessonIds = new Set();
  const lessonsByConcept = new Map();

  for (const lesson of lessons) {
    const result = validateLesson(lesson);
    for (const error of result.errors) errors.push((lesson?.id || 'unknown') + ':invalid_lesson:' + error.code);
    if (!lesson?.id || lessonIds.has(lesson.id)) errors.push('duplicate_or_missing_lesson_id:' + (lesson?.id ?? 'unknown'));
    else lessonIds.add(lesson.id);
    if (!concepts.has(lesson?.conceptId)) errors.push('unknown_lesson_concept:' + (lesson?.conceptId ?? 'unknown'));
    if (lessonsByConcept.has(lesson?.conceptId)) errors.push('duplicate_lesson_for_concept:' + lesson.conceptId);
    else if (lesson?.conceptId) lessonsByConcept.set(lesson.conceptId, lesson);
  }

  for (const [conceptId, lesson] of lessonsByConcept) {
    const prerequisites = concepts.get(conceptId)?.prerequisiteIds ?? [];
    const related = new Set(lesson.relatedConceptIds ?? []);
    for (const prerequisiteId of prerequisites) {
      if (!related.has(prerequisiteId)) errors.push('lesson_prerequisite_relation_missing:' + conceptId + ':' + prerequisiteId);
      if (!lessonsByConcept.has(prerequisiteId)) errors.push('missing_prerequisite_lesson:' + conceptId + ':' + prerequisiteId);
    }
  }
  return { valid: errors.length === 0, errors: [...new Set(errors)] };
}

export function getLessonForConcept(lessons = [], conceptId) {
  if (!Array.isArray(lessons) || typeof conceptId !== 'string') return null;
  const lesson = lessons.find((candidate) => candidate?.conceptId === conceptId);
  return lesson ? structuredClone(lesson) : null;
}

export function getLessonCatalogCoverage(lessons = [], graph = {}) {
  const conceptIds = new Set((graph?.nodes ?? []).filter((node) => node?.type === 'concept').map((node) => node.id));
  const covered = new Set((Array.isArray(lessons) ? lessons : []).filter((lesson) =>
    conceptIds.has(lesson?.conceptId) && validateLesson(lesson).valid
  ).map((lesson) => lesson.conceptId));
  return {
    totalConcepts: conceptIds.size,
    authoredLessons: covered.size,
    uncoveredConcepts: [...conceptIds].filter((id) => !covered.has(id)),
    coverage: conceptIds.size ? covered.size / conceptIds.size : 0
  };
}
