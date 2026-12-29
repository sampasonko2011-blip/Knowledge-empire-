import { getPrerequisiteGaps, validateKnowledgeGraph } from './knowledgeGraph.js';

const REQUIRED_PROOFS = Object.freeze([
  'concept_exam',
  'applied_challenge',
  'delayed_retention'
]);

export const MASTERY_QUALITY_THRESHOLDS = Object.freeze({
  concept_exam: 0.85,
  applied_challenge: 0.8,
  delayed_retention: 0.8
});

function hasValidProof(proof, { delayed = false, threshold = 0 } = {}) {
  if (!proof || proof.completed !== true || proof.independent !== true) return false;
  if (typeof proof.score !== 'number' || !Number.isFinite(proof.score) ||
      proof.score < threshold || proof.score > 1) return false;
  if (delayed && (!Number.isFinite(proof.daysAfterLearning) || proof.daysAfterLearning < 1)) return false;
  return true;
}

export function evaluateConceptMastery({
  conceptId,
  conceptExam,
  appliedChallenge,
  delayedRetention
} = {}) {
  if (typeof conceptId !== 'string' || !conceptId.trim()) {
    return { status: 'insufficient_evidence', mastered: false, conceptId: null, missingEvidence: [...REQUIRED_PROOFS] };
  }

  const proofs = { concept_exam: conceptExam, applied_challenge: appliedChallenge, delayed_retention: delayedRetention };
  const missingEvidence = REQUIRED_PROOFS.filter((key) =>
    !hasValidProof(proofs[key], {
      delayed: key === 'delayed_retention',
      threshold: MASTERY_QUALITY_THRESHOLDS[key]
    })
  );
  if (appliedChallenge?.completed === true && appliedChallenge?.independent !== true &&
      !missingEvidence.includes('independent_application')) {
    missingEvidence.push('independent_application');
  }

  return {
    status: missingEvidence.length === 0 ? 'mastered' : 'in_progress',
    mastered: missingEvidence.length === 0,
    conceptId,
    missingEvidence,
    evidence: {
      conceptExam: hasValidProof(conceptExam, { threshold: MASTERY_QUALITY_THRESHOLDS.concept_exam }),
      appliedChallenge: hasValidProof(appliedChallenge, { threshold: MASTERY_QUALITY_THRESHOLDS.applied_challenge }),
      delayedRetention: hasValidProof(delayedRetention, {
        delayed: true,
        threshold: MASTERY_QUALITY_THRESHOLDS.delayed_retention
      })
    }
  };
}

export function buildConceptPathway({ graph, targetConceptId, masteredConceptIds = [] } = {}) {
  if (!graph || !Array.isArray(graph.concepts)) {
    return { status: 'invalid_graph', conceptIds: [], errors: [{ code: 'INVALID_GRAPH', message: 'A valid knowledge graph is required.' }] };
  }
  const validation = validateKnowledgeGraph(graph);
  if (!validation.valid) {
    return { status: 'invalid_graph', conceptIds: [], errors: validation.errors };
  }
  if (typeof targetConceptId !== 'string' || !graph.concepts.some((concept) => concept.id === targetConceptId)) {
    return { status: 'invalid_goal', conceptIds: [], errors: [] };
  }

  const mastered = new Set(Array.isArray(masteredConceptIds) ? masteredConceptIds : []);
  const prerequisiteIds = getPrerequisiteGaps(graph, targetConceptId, [...mastered]);
  const conceptIds = [...prerequisiteIds, ...(mastered.has(targetConceptId) ? [] : [targetConceptId])];
  return {
    status: 'pathway_available',
    targetConceptId,
    conceptIds,
    completedPrerequisiteIds: graph.concepts
      .filter((concept) => mastered.has(concept.id) && concept.id !== targetConceptId)
      .map((concept) => concept.id)
  };
}
