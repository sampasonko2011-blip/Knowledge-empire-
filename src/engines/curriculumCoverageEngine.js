export function getCurriculumCoverage({ academies = [], knowledgeGraphs = {}, lessons = [] } = {}) {
  if (!Array.isArray(academies)) throw new TypeError('academies_must_be_array');
  if (!Array.isArray(lessons)) throw new TypeError('lessons_must_be_array');
  if (!knowledgeGraphs || typeof knowledgeGraphs !== 'object' || Array.isArray(knowledgeGraphs)) {
    throw new TypeError('knowledge_graphs_must_be_object');
  }

  const academyIds = new Set(academies.map((academy) => academy?.id).filter(Boolean));
  const graphByAcademy = new Map();
  const conceptKeys = new Set();

  for (const graph of Object.values(knowledgeGraphs)) {
    const academyId = graph?.subjectId;
    if (!academyIds.has(academyId)) throw new TypeError('unknown_academy_graph:' + (academyId ?? 'unknown'));
    if (graphByAcademy.has(academyId)) throw new TypeError('duplicate_academy_graph:' + academyId);
    const concepts = Array.isArray(graph?.concepts) ? graph.concepts : [];
    const localIds = new Set();
    for (const concept of concepts) {
      if (!concept?.id || typeof concept.id !== 'string') throw new TypeError('invalid_concept_identity:' + academyId);
      if (localIds.has(concept.id)) throw new TypeError('duplicate_concept_identity:' + academyId + ':' + concept.id);
      localIds.add(concept.id);
      conceptKeys.add(academyId + ':' + concept.id);
    }
    graphByAcademy.set(academyId, concepts);
  }

  for (const [academyId, concepts] of graphByAcademy) {
    const conceptIds = new Set(concepts.map((concept) => concept.id));
    for (const concept of concepts) {
      for (const prerequisite of concept.prerequisites ?? []) {
        if (!conceptIds.has(prerequisite)) {
          throw new TypeError('unknown_prerequisite:' + academyId + ':' + concept.id + ':' + prerequisite);
        }
      }
    }

    const byId = new Map(concepts.map((concept) => [concept.id, concept]));
    const visiting = new Set();
    const visited = new Set();
    const visit = (conceptId) => {
      if (visiting.has(conceptId)) throw new TypeError('cyclic_prerequisite_graph:' + academyId);
      if (visited.has(conceptId)) return;
      visiting.add(conceptId);
      for (const prerequisite of byId.get(conceptId)?.prerequisites ?? []) visit(prerequisite);
      visiting.delete(conceptId);
      visited.add(conceptId);
    };
    for (const conceptId of byId.keys()) visit(conceptId);
  }

  const lessonKeys = new Set();
  const authoredByAcademy = new Map([...academyIds].map((id) => [id, new Map()]));
  for (const lesson of lessons) {
    const academyId = lesson?.subjectId;
    const conceptId = lesson?.conceptId;
    if (!academyIds.has(academyId) || !graphByAcademy.has(academyId)) {
      throw new TypeError('unknown_lesson_academy:' + (academyId ?? 'unknown'));
    }
    const key = academyId + ':' + conceptId;
    if (!conceptKeys.has(key)) throw new TypeError('unknown_lesson_concept:' + key);
    if (lessonKeys.has(key)) throw new TypeError('duplicate_lesson_concept:' + key);
    lessonKeys.add(key);
    authoredByAcademy.get(academyId).set(conceptId, lesson.id);
  }

  const rows = academies.map((academy) => {
    const concepts = graphByAcademy.get(academy.id) ?? [];
    const authored = authoredByAcademy.get(academy.id) ?? new Map();
    const uncoveredConcepts = concepts
      .filter((concept) => !authored.has(concept.id))
      .map((concept) => ({
        academyId: academy.id,
        conceptId: concept.id,
        title: concept.title ?? concept.id,
        level: concept.level ?? 'unspecified',
        prerequisites: [...(concept.prerequisites ?? [])]
      }));
    const authoredConceptIds = [...authored.keys()];
    return {
      academyId: academy.id,
      academyName: academy.name ?? academy.id,
      totalConcepts: concepts.length,
      authoredLessons: authoredConceptIds.length,
      authoredConceptIds,
      uncoveredConcepts,
      coverage: concepts.length ? authoredConceptIds.length / concepts.length : 0
    };
  });

  const totalConcepts = rows.reduce((sum, row) => sum + row.totalConcepts, 0);
  const authoredLessons = rows.reduce((sum, row) => sum + row.authoredLessons, 0);
  const uncoveredConcepts = rows.flatMap((row) => row.uncoveredConcepts);

  return Object.freeze({
    academyCount: rows.length,
    totalConcepts,
    authoredLessons,
    uncoveredConcepts,
    coverage: totalConcepts ? authoredLessons / totalConcepts : 0,
    academies: rows
  });
}
