import { evaluateConceptMastery, buildConceptPathway } from './masteryOrchestrator.js';
import { validateKnowledgeGraph } from './knowledgeGraph.js';

export function buildEvidenceBasedLearningPath({
  graph,
  targetConceptId,
  evidenceByConcept = {},
  claimedMasteredConceptIds = []
} = {}) {
  if (!graph || !Array.isArray(graph.concepts)) {
    return { status: 'invalid_graph', nextConceptId: null, masteredConceptIds: [], remainingConceptIds: [], errors: ['valid_knowledge_graph_required'] };
  }
  const graphValidation = validateKnowledgeGraph(graph);
  if (!graphValidation.valid) {
    return { status: 'invalid_graph', nextConceptId: null, masteredConceptIds: [], remainingConceptIds: [], errors: graphValidation.errors };
  }
  if (typeof targetConceptId !== 'string' || !graph.concepts.some((concept) => concept.id === targetConceptId)) {
    return { status: 'invalid_goal', nextConceptId: null, masteredConceptIds: [], remainingConceptIds: [], errors: ['target_concept_not_found'] };
  }

  const suppliedEvidence = evidenceByConcept && typeof evidenceByConcept === 'object' && !Array.isArray(evidenceByConcept)
    ? evidenceByConcept : {};
  const claimed = new Set(Array.isArray(claimedMasteredConceptIds) ? claimedMasteredConceptIds : []);
  const masteryByConcept = {};
  const masteredConceptIds = [];
  const masteryGaps = {};
  let observedProofCount = 0;

  for (const concept of graph.concepts) {
    const evidence = suppliedEvidence[concept.id];
    const hasEvidence = evidence && typeof evidence === 'object' &&
      ['conceptExam', 'appliedChallenge', 'delayedRetention'].some((key) => evidence[key] !== undefined);
    if (hasEvidence) observedProofCount += 1;
    const result = evaluateConceptMastery({
      conceptId: concept.id,
      ...(evidence && typeof evidence === 'object' ? evidence : {})
    });
    masteryByConcept[concept.id] = result;
    masteryGaps[concept.id] = [...result.missingEvidence];
    if (result.mastered) masteredConceptIds.push(concept.id);
  }

  const pathway = buildConceptPathway({
    graph,
    targetConceptId,
    masteredConceptIds
  });
  if (pathway.status !== 'pathway_available') {
    return {
      status: pathway.status,
      nextConceptId: null,
      masteredConceptIds,
      remainingConceptIds: [],
      masteryByConcept,
      masteryGaps,
      errors: pathway.errors ?? []
    };
  }

  const remainingConceptIds = [...pathway.conceptIds];
  const targetMastered = masteredConceptIds.includes(targetConceptId);
  const evidenceStatus = observedProofCount > 0 ? 'evidence_recorded' : 'insufficient_evidence';
  return {
    status: 'pathway_available',
    targetConceptId,
    masteredConceptIds,
    remainingConceptIds,
    nextConceptId: remainingConceptIds[0] ?? null,
    targetMastered,
    evidenceStatus,
    masteryByConcept,
    masteryGaps,
    claimedMasteryIgnored: [...claimed].filter((id) => !masteredConceptIds.includes(id)),
    pathwayRationale: remainingConceptIds.length
      ? 'The next concept is the earliest unmastered prerequisite or the requested target.'
      : 'The target and its prerequisite chain have sufficient mastery evidence.'
  };
}
