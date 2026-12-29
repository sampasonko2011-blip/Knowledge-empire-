const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const parseTime = (value) => {
  if (!isNonEmptyString(value)) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const clone = (value) => structuredClone(value);

const validatePolicy = (policy) => {
  const errors = [];
  if (!isRecord(policy) ||
      !isNonEmptyString(policy.policyId) ||
      !isNonEmptyString(policy.policyVersion) ||
      !isNonEmptyString(policy.evidenceId) ||
      !isNonEmptyString(policy.taskId) ||
      !isNonEmptyString(policy.taskVersion) ||
      !isNonEmptyString(policy.artifactId) ||
      !/^[a-f0-9]{64}$/i.test(policy.artifactSha256 ?? '') ||
      !isNonEmptyString(policy.rubricId) ||
      !isNonEmptyString(policy.rubricVersion) ||
      !isRecord(policy.criterionRules) ||
      !['mean', 'first_assessor', 'second_assessor'].includes(policy.agreementResolution) ||
      policy.adjudicationResolution !== 'third_assessor_decision') {
    errors.push('invalid_policy_contract');
    return errors;
  }

  const entries = Object.entries(policy.criterionRules);
  if (entries.length === 0) errors.push('criterion_rules_required');
  for (const [criterionId, rule] of entries) {
    if (!isNonEmptyString(criterionId) ||
        !isRecord(rule) ||
        !Number.isFinite(rule.maxScore) ||
        rule.maxScore <= 0 ||
        !Number.isFinite(rule.maxDisagreement) ||
        rule.maxDisagreement < 0 ||
        rule.maxDisagreement > rule.maxScore) {
      errors.push('invalid_criterion_disagreement_rule');
    }
  }
  return errors;
};

const validateRating = (rating, policy, expectedRole) => {
  const errors = [];
  if (!isRecord(rating)) return ['rating_record_required'];

  if (!isNonEmptyString(rating.ratingId) ||
      !isNonEmptyString(rating.assessorId) ||
      rating.role !== expectedRole ||
      !Array.isArray(rating.qualificationIds) ||
      rating.qualificationIds.length === 0 ||
      !rating.qualificationIds.every(isNonEmptyString) ||
      rating.trainingStatus !== 'qualified' ||
      typeof rating.conflictOfInterest !== 'boolean' ||
      rating.conflictOfInterest === true) {
    if (rating.trainingStatus !== 'qualified' ||
        !Array.isArray(rating.qualificationIds) ||
        rating.qualificationIds.length === 0 ||
        !rating.qualificationIds.every(isNonEmptyString)) {
      errors.push('assessor_not_qualified');
    }
    if (rating.conflictOfInterest === true) errors.push('assessor_conflict_of_interest');
    if (rating.role !== expectedRole) errors.push('assessor_role_invalid');
    if (!isNonEmptyString(rating.ratingId) || !isNonEmptyString(rating.assessorId)) {
      errors.push('assessor_identity_missing');
    }
  }

  if (expectedRole === 'assessor' && rating.scoredWithoutSeeingOtherRating !== true) {
    errors.push('independent_scoring_attestation_missing');
  }

  const submittedAt = parseTime(rating.submittedAt);
  if (submittedAt === null) errors.push('rating_timestamp_invalid');

  if (rating.evidenceId !== policy.evidenceId ||
      rating.taskId !== policy.taskId ||
      rating.taskVersion !== policy.taskVersion ||
      rating.artifactId !== policy.artifactId ||
      rating.artifactSha256 !== policy.artifactSha256 ||
      rating.rubricId !== policy.rubricId ||
      rating.rubricVersion !== policy.rubricVersion) {
    errors.push('rating_evidence_identity_mismatch');
  }

  if (!Array.isArray(rating.criteria)) {
    errors.push('rating_criteria_missing');
    return errors;
  }

  const ids = rating.criteria.map((criterion) => criterion?.criterionId);
  if (ids.some((id) => !isNonEmptyString(id)) || new Set(ids).size !== ids.length) {
    errors.push('duplicate_criterion_id');
  }

  const expectedIds = Object.keys(policy.criterionRules);
  if (ids.length !== expectedIds.length ||
      expectedIds.some((id) => !ids.includes(id))) {
    errors.push('rating_criteria_do_not_match_policy');
  }

  for (const criterion of rating.criteria) {
    const rule = policy.criterionRules[criterion?.criterionId];
    if (!isRecord(criterion) ||
        !rule ||
        !Number.isFinite(criterion.score) ||
        !Number.isFinite(criterion.maxScore) ||
        criterion.maxScore !== rule.maxScore ||
        criterion.score < 0 ||
        criterion.score > rule.maxScore) {
      errors.push('criterion_score_out_of_range');
      continue;
    }
    if (!isNonEmptyString(criterion.rationale) ||
        !Array.isArray(criterion.evidenceRefs) ||
        criterion.evidenceRefs.length === 0 ||
        !criterion.evidenceRefs.every(isNonEmptyString)) {
      errors.push('criterion_rationale_or_evidence_missing');
    }
  }

  return errors;
};

const compareRatings = (ratings, policy) => {
  const first = new Map(ratings[0].criteria.map(item => [item.criterionId, item]));
  const second = new Map(ratings[1].criteria.map(item => [item.criterionId, item]));
  const disagreements = [];

  for (const [criterionId, rule] of Object.entries(policy.criterionRules)) {
    const firstScore = first.get(criterionId).score;
    const secondScore = second.get(criterionId).score;
    const difference = Math.abs(firstScore - secondScore);
    if (difference > rule.maxDisagreement) {
      disagreements.push({
        criterionId,
        firstScore,
        secondScore,
        absoluteDifference: difference,
        maximumPermittedDifference: rule.maxDisagreement
      });
    }
  }
  return disagreements;
};

const buildScore = (criteria, method, assessors) => ({
  total: criteria.reduce((sum, item) => sum + item.score, 0),
  maxScore: criteria.reduce((sum, item) => sum + item.maxScore, 0),
  criteria,
  method,
  assessorIds: assessors,
  certifiesMastery: false
});

const buildAgreementScore = (ratings, policy) => {
  const first = new Map(ratings[0].criteria.map(item => [item.criterionId, item]));
  const second = new Map(ratings[1].criteria.map(item => [item.criterionId, item]));
  const criteria = Object.keys(policy.criterionRules).map((criterionId) => {
    const left = first.get(criterionId);
    const right = second.get(criterionId);
    const score = policy.agreementResolution === 'first_assessor' ? left.score :
      policy.agreementResolution === 'second_assessor' ? right.score :
        (left.score + right.score) / 2;
    return {
      criterionId,
      score,
      maxScore: policy.criterionRules[criterionId].maxScore,
      resolution: policy.agreementResolution,
      sourceRatingIds: [ratings[0].ratingId, ratings[1].ratingId]
    };
  });
  return buildScore(criteria, policy.agreementResolution === 'mean' ?
    'mean_of_independent_ratings' : policy.agreementResolution, ratings.map(item => item.assessorId));
};

export function adjudicateTransferEvidence({
  ratings,
  policy,
  adjudicatorRating = null
} = {}) {
  const policyErrors = validatePolicy(policy);
  if (policyErrors.length > 0) {
    return { status: 'rejected_invalid_policy', errors: [...new Set(policyErrors)], finalScore: null };
  }

  const errors = [];
  if (!Array.isArray(ratings) || ratings.length !== 2) {
    errors.push('exactly_two_initial_ratings_required');
  }

  if (errors.length === 0) {
    for (const rating of ratings) errors.push(...validateRating(rating, policy, 'assessor'));
    const assessorIds = ratings.map(item => item?.assessorId);
    if (assessorIds.every(isNonEmptyString) && new Set(assessorIds).size !== 2) {
      errors.push('assessor_identity_not_independent');
    }
    const ratingIds = ratings.map(item => item?.ratingId);
    if (ratingIds.every(isNonEmptyString) && new Set(ratingIds).size !== 2) {
      errors.push('rating_identity_not_unique');
    }
  }

  if (errors.length > 0) {
    return {
      status: 'rejected_invalid_ratings',
      errors: [...new Set(errors)],
      originalRatings: Array.isArray(ratings) ? clone(ratings) : [],
      adjudicatorRating: null,
      disagreements: [],
      finalScore: null
    };
  }

  const originalRatings = clone(ratings);
  const disagreements = compareRatings(ratings, policy);

  if (disagreements.length === 0) {
    if (adjudicatorRating !== null) {
      return {
        status: 'rejected_invalid_ratings',
        errors: ['unexpected_adjudicator_rating'],
        originalRatings,
        adjudicatorRating: clone(adjudicatorRating),
        disagreements,
        finalScore: null
      };
    }
    return {
      status: 'scored_by_agreement',
      errors: [],
      originalRatings,
      adjudicatorRating: null,
      disagreements,
      finalScore: buildAgreementScore(ratings, policy)
    };
  }

  if (adjudicatorRating === null) {
    return {
      status: 'pending_adjudication',
      errors: [],
      originalRatings,
      adjudicatorRating: null,
      disagreements,
      finalScore: null
    };
  }

  const adjudicatorErrors = validateRating(adjudicatorRating, policy, 'adjudicator');
  if (ratings.some(item => item.assessorId === adjudicatorRating.assessorId)) {
    adjudicatorErrors.push('adjudicator_must_be_independent');
  }
  const initialSubmissionTimes = ratings.map(item => parseTime(item.submittedAt));
  const adjudicatorSubmissionTime = parseTime(adjudicatorRating.submittedAt);
  if (initialSubmissionTimes.every(time => time !== null) &&
      adjudicatorSubmissionTime !== null &&
      adjudicatorSubmissionTime <= Math.max(...initialSubmissionTimes)) {
    adjudicatorErrors.push('adjudicator_timestamp_must_follow_initial_ratings');
  }
  if (adjudicatorErrors.length > 0) {
    return {
      status: 'rejected_invalid_ratings',
      errors: [...new Set(adjudicatorErrors)],
      originalRatings,
      adjudicatorRating: clone(adjudicatorRating),
      disagreements,
      finalScore: null
    };
  }

  const criteria = Object.keys(policy.criterionRules).map((criterionId) => {
    const decision = adjudicatorRating.criteria.find(item => item.criterionId === criterionId);
    return {
      criterionId,
      score: decision.score,
      maxScore: policy.criterionRules[criterionId].maxScore,
      resolution: 'third_assessor_decision',
      sourceRatingIds: [ratings[0].ratingId, ratings[1].ratingId, adjudicatorRating.ratingId]
    };
  });

  return {
    status: 'adjudicated',
    errors: [],
    originalRatings,
    adjudicatorRating: clone(adjudicatorRating),
    disagreements,
    finalScore: buildScore(criteria, 'third_assessor_decision', [
      ratings[0].assessorId,
      ratings[1].assessorId,
      adjudicatorRating.assessorId
    ])
  };
}
