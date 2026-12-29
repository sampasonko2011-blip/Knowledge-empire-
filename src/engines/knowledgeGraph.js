const LEVELS = new Set(['foundation', 'beginner', 'intermediate', 'advanced', 'expert', 'research', 'creation']);

export function validateKnowledgeGraph(graph = {}) {
  const errors = [];
  if (!graph.subjectId || typeof graph.subjectId !== 'string') {
    errors.push({ code: 'INVALID_SUBJECT', message: 'A subjectId is required.' });
  }
  if (!Array.isArray(graph.concepts)) {
    return { valid: false, errors: [...errors, { code: 'INVALID_CONCEPTS', message: 'concepts must be an array.' }] };
  }

  const byId = new Map();
  for (const concept of graph.concepts) {
    if (!concept || typeof concept.id !== 'string' || !concept.id.trim()) {
      errors.push({ code: 'INVALID_ID', message: 'Every concept needs a non-empty id.' });
      continue;
    }
    if (byId.has(concept.id)) errors.push({ code: 'DUPLICATE_ID', conceptId: concept.id, message: `Duplicate concept id: ${concept.id}` });
    else byId.set(concept.id, concept);
    if (typeof concept.title !== 'string' || !concept.title.trim()) errors.push({ code: 'INVALID_TITLE', conceptId: concept.id, message: 'Every concept needs a title.' });
    if (!LEVELS.has(concept.level)) errors.push({ code: 'INVALID_LEVEL', conceptId: concept.id, message: 'Unknown mastery level.' });
    if (concept.prerequisites !== undefined && !Array.isArray(concept.prerequisites)) errors.push({ code: 'INVALID_PREREQUISITES', conceptId: concept.id, message: 'prerequisites must be an array.' });
  }

  for (const concept of byId.values()) {
    for (const prerequisite of Array.isArray(concept.prerequisites) ? concept.prerequisites : []) {
      if (!byId.has(prerequisite)) errors.push({ code: 'MISSING_PREREQUISITE', conceptId: concept.id, prerequisiteId: prerequisite, message: `Unknown prerequisite: ${prerequisite}` });
    }
  }

  const visiting = new Set();
  const visited = new Set();
  function visit(id) {
    if (visiting.has(id)) return true;
    if (visited.has(id)) return false;
    visiting.add(id);
    const concept = byId.get(id);
    for (const dependency of Array.isArray(concept?.prerequisites) ? concept.prerequisites : []) {
      if (byId.has(dependency) && visit(dependency)) return true;
    }
    visiting.delete(id);
    visited.add(id);
    return false;
  }
  for (const id of byId.keys()) {
    if (visit(id)) {
      errors.push({ code: 'CYCLE', conceptId: id, message: 'Prerequisite graph contains a cycle.' });
      break;
    }
  }
  return { valid: errors.length === 0, errors };
}

export function getAvailableConcepts(graph = {}, masteredIds = []) {
  const mastered = new Set(masteredIds);
  return (Array.isArray(graph.concepts) ? graph.concepts : []).filter((concept) =>
    !mastered.has(concept.id) &&
    (Array.isArray(concept.prerequisites) ? concept.prerequisites : []).every((id) => mastered.has(id))
  );
}

export function getPrerequisiteGaps(graph = {}, conceptId, masteredIds = []) {
  const byId = new Map((Array.isArray(graph.concepts) ? graph.concepts : []).map((concept) => [concept.id, concept]));
  const mastered = new Set(masteredIds);
  const ordered = [];
  const visited = new Set();
  function collect(id) {
    if (visited.has(id) || mastered.has(id)) return;
    visited.add(id);
    const concept = byId.get(id);
    if (!concept) return;
    for (const prerequisite of Array.isArray(concept.prerequisites) ? concept.prerequisites : []) collect(prerequisite);
    ordered.push(id);
  }
  const target = byId.get(conceptId);
  if (!target) return [];
  for (const prerequisite of target.prerequisites ?? []) collect(prerequisite);
  return ordered;
}
