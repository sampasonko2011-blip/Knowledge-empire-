import { evaluateTransferEvidence } from './knowledgeTransferEngine.js';
import { adjudicateTransferEvidence } from './transferAdjudicationEngine.js';
import { knowledgeGraphs } from '../data/knowledgeGraphs.js';

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const cloneEvidence = (value) => structuredClone(value);

export function createKnowledgeTransferRecord({
  sourceConceptId,
  targetConceptId,
  sourceAcademyId,
  targetAcademyId,
  sourceEvidence,
  targetEvidence,
  independent
} = {}) {
  const errors = [];
  const identifiers = [
    sourceConceptId,
    targetConceptId,
    sourceAcademyId,
    targetAcademyId
  ];

  if (!identifiers.every(isNonEmptyString)) {
    errors.push('missing_concept_or_academy_identifier');
  }
  if (isNonEmptyString(sourceConceptId) &&
      isNonEmptyString(targetConceptId) &&
      sourceConceptId.trim() === targetConceptId.trim()) {
    errors.push('source_target_concept_must_differ');
  }

  if (errors.length > 0) {
    return {
      status: 'rejected',
      errors,
      transfer: null,
      record: null,
      masteryMutation: null
    };
  }

  const sourceGraph = Object.values(knowledgeGraphs).find((graph) =>
    graph.subjectId === sourceAcademyId
  );
  if (!sourceGraph?.concepts?.some((concept) => concept.id === sourceConceptId)) {
    errors.push('unknown_source_concept:' + sourceAcademyId + ':' + sourceConceptId);
  }

  const targetGraph = Object.values(knowledgeGraphs).find((graph) =>
    graph.subjectId === targetAcademyId
  );
  if (!targetGraph?.concepts?.some((concept) => concept.id === targetConceptId)) {
    errors.push('unknown_target_concept:' + targetAcademyId + ':' + targetConceptId);
  }

  if (errors.length > 0) {
    return {
      status: 'rejected',
      errors,
      transfer: null,
      record: null,
      masteryMutation: null
    };
  }

  const transfer = evaluateTransferEvidence({
    sourceEvidence,
    targetEvidence,
    sourceContext: sourceAcademyId,
    targetContext: targetAcademyId,
    sourceConceptId,
    targetConceptId,
    independent
  });

  if (!transfer.transferred) {
    return {
      status: transfer.errors.length > 0 ? 'rejected' : 'not_validated',
      errors: [...transfer.errors],
      transfer: { ...transfer, missing: [...transfer.missing], errors: [...transfer.errors] },
      record: null,
      masteryMutation: null
    };
  }

  const record = Object.freeze({
    sourceConceptId: sourceConceptId.trim(),
    targetConceptId: targetConceptId.trim(),
    sourceAcademyId: sourceAcademyId.trim(),
    targetAcademyId: targetAcademyId.trim(),
    sourceEvidence: Object.freeze(cloneEvidence(sourceEvidence)),
    targetEvidence: Object.freeze(cloneEvidence(targetEvidence)),
    independent: true,
    reviewStatus: 'pending_review'
  });

  return {
    status: 'pending_review',
    errors: [],
    transfer: { ...transfer, missing: [], errors: [] },
    record: {
      sourceConceptId: record.sourceConceptId,
      targetConceptId: record.targetConceptId,
      sourceAcademyId: record.sourceAcademyId,
      targetAcademyId: record.targetAcademyId,
      independent: record.independent,
      reviewStatus: record.reviewStatus,
      get sourceEvidence() {
        return cloneEvidence(record.sourceEvidence);
      },
      get targetEvidence() {
        return cloneEvidence(record.targetEvidence);
      }
    },
    masteryMutation: null
  };
}


export function adjudicateKnowledgeTransferRecord({
  transferRecord,
  ratings,
  policy,
  adjudicatorRating = null
} = {}) {
  if (transferRecord?.status !== 'pending_review' ||
      !transferRecord.record ||
      transferRecord.record.reviewStatus !== 'pending_review') {
    return {
      status: 'rejected',
      errors: ['transfer_not_pending_review'],
      adjudication: null,
      transferRecord: null,
      masteryMutation: null
    };
  }

  const targetEvidence = transferRecord.record.targetEvidence?.applied_challenge;
  const targetTask = targetEvidence?.task;
  const targetArtifact = targetEvidence?.artifact;
  const targetScoring = targetEvidence?.scoring;

  if (!targetEvidence ||
      policy?.evidenceId !== targetEvidence.evidenceId ||
      policy?.taskId !== targetTask?.taskId ||
      policy?.taskVersion !== targetTask?.version ||
      policy?.artifactId !== targetArtifact?.artifactId ||
      policy?.artifactSha256 !== targetArtifact?.sha256 ||
      policy?.rubricId !== targetScoring?.rubricId ||
      policy?.rubricVersion !== targetScoring?.rubricVersion) {
    return {
      status: 'rejected',
      errors: ['review_policy_target_evidence_mismatch'],
      adjudication: null,
      transferRecord: {
        status: transferRecord.status,
        record: transferRecord.record
      },
      masteryMutation: null
    };
  }

  const adjudication = adjudicateTransferEvidence({
    ratings,
    policy,
    adjudicatorRating
  });

  const rejected = adjudication.status === 'rejected_invalid_policy' ||
    adjudication.status === 'rejected_invalid_ratings';

  return {
    status: rejected ? 'rejected' : adjudication.status,
    errors: [...(adjudication.errors ?? [])],
    adjudication,
    transferRecord: {
      status: transferRecord.status,
      record: transferRecord.record
    },
    masteryMutation: null
  };
}
