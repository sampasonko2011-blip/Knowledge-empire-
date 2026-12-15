const OBJECTIVE_TYPES = new Set(['single_choice', 'multiple_select', 'short_text']);
const MANUAL_TYPES = new Set(['constructed_response']);

function normalizeText(value) {
  return typeof value === 'string'
    ? value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLocaleLowerCase().replace(/\s+/g, ' ')
    : '';
}

function validateQuestion(question) {
  const errors = [];
  if (!question || typeof question !== 'object') return ['question_not_an_object'];
  for (const key of ['id', 'subjectId', 'conceptId', 'prompt', 'type', 'explanation']) {
    if (typeof question[key] !== 'string' || !question[key].trim()) errors.push(`missing_${key}`);
  }
  if (!Number.isFinite(question.points) || question.points <= 0) errors.push('invalid_points');

  if (question.type === 'single_choice' || question.type === 'multiple_select') {
    if (!Array.isArray(question.options) || question.options.length < 2) errors.push('invalid_options');
    const ids = new Set((question.options ?? []).map((option) => option?.id));
    if (ids.size !== (question.options ?? []).length || [...ids].some((id) => typeof id !== 'string' || !id)) errors.push('invalid_option_ids');
    if (question.type === 'single_choice' && (typeof question.answer !== 'string' || !ids.has(question.answer))) errors.push('invalid_answer_key');
    if (question.type === 'multiple_select' && (!Array.isArray(question.answer) || question.answer.length === 0 || question.answer.some((id) => !ids.has(id)))) errors.push('invalid_answer_key');
  } else if (question.type === 'short_text') {
    if (!Array.isArray(question.acceptedAnswers) || question.acceptedAnswers.length === 0 || question.acceptedAnswers.some((answer) => !normalizeText(answer))) errors.push('invalid_accepted_answers');
  } else if (question.type === 'constructed_response') {
    if (!Array.isArray(question.rubric) || question.rubric.length === 0) errors.push('missing_rubric');
    else {
      const ids = new Set();
      let rubricTotal = 0;
      for (const criterion of question.rubric) {
        if (!criterion || typeof criterion.criterion !== 'string' || !criterion.criterion.trim() ||
            !Number.isFinite(criterion.points) || criterion.points <= 0 || ids.has(criterion.criterion)) {
          errors.push('invalid_rubric_criterion');
        } else {
          ids.add(criterion.criterion);
          rubricTotal += criterion.points;
        }
      }
      if (Math.abs(rubricTotal - question.points) > 1e-9) errors.push('rubric_points_must_match_question');
    }
  } else {
    errors.push('unsupported_question_type');
  }
  return errors;
}

export function buildAssessmentPaper({
  subjectIds = [],
  conceptIds = [],
  questionBank = [],
  title = 'Évaluation scolaire'
} = {}) {
  if (!Array.isArray(subjectIds) || subjectIds.length === 0 ||
      !Array.isArray(conceptIds) || conceptIds.length === 0 ||
      !Array.isArray(questionBank)) {
    return { status: 'invalid_request', errors: ['subjects_concepts_and_question_bank_required'] };
  }
  const subjects = new Set(subjectIds);
  const concepts = new Set(conceptIds);
  const selected = questionBank.filter((question) =>
    question && subjects.has(question.subjectId) && concepts.has(question.conceptId)
  );
  const coveredConcepts = new Set(selected.map((question) => question.conceptId));
  const missingConceptIds = [...concepts].filter((conceptId) => !coveredConcepts.has(conceptId));
  if (selected.length === 0 || missingConceptIds.length > 0) {
    return { status: 'insufficient_question_coverage', missingConceptIds };
  }

  const errors = [];
  const ids = new Set();
  for (const question of selected) {
    if (ids.has(question.id)) errors.push({ questionId: question.id, errors: ['duplicate_question_id'] });
    ids.add(question.id);
    const questionErrors = validateQuestion(question);
    if (questionErrors.length) errors.push({ questionId: question.id ?? null, errors: questionErrors });
  }
  if (errors.length) return { status: 'invalid_question_bank', errors };

  const questions = selected.map((question) => ({
    ...question,
    options: question.options?.map((option) => ({ ...option })),
    rubric: question.rubric?.map((criterion) => ({ ...criterion }))
  }));
  const totalPoints = questions.reduce((sum, question) => sum + question.points, 0);
  return {
    status: 'ready',
    paper: {
      title,
      subjectIds: [...subjects],
      conceptIds: [...concepts],
      questions,
      totalPoints,
      scoreScale: '0_to_20',
      questionCount: questions.length,
      gradingPolicy: 'objective_auto_constructed_response_rubric'
    }
  };
}

function sameSet(left, right) {
  return left.length === right.length && [...left].sort().every((value, index) => value === [...right].sort()[index]);
}

export function gradeAssessment({ paper, responses = {}, rubricScores = {} } = {}) {
  if (!paper || !Array.isArray(paper.questions) || paper.questions.length === 0 ||
      !Number.isFinite(paper.totalPoints) || paper.totalPoints <= 0) {
    return { status: 'invalid_paper', errors: ['valid_paper_required'] };
  }
  const paperErrors = paper.questions.flatMap((question) => validateQuestion(question).map((error) => ({ questionId: question.id, error })));
  if (paperErrors.length) return { status: 'invalid_paper', errors: paperErrors };

  const items = [];
  let earnedPoints = 0;
  let pendingManualReview = 0;
  const gradingErrors = [];

  for (const question of paper.questions) {
    const hasResponse = Object.prototype.hasOwnProperty.call(responses, question.id);
    const response = responses[question.id];
    if (question.type === 'constructed_response' && hasResponse) {
      if (!Object.prototype.hasOwnProperty.call(rubricScores, question.id)) {
        pendingManualReview++;
        items.push({
          questionId: question.id,
          gradingStatus: 'pending_manual_review',
          earnedPoints: null,
          maxPoints: question.points,
          explanation: question.explanation
        });
        continue;
      }
      const scores = rubricScores[question.id];
      const criterionIds = question.rubric.map((criterion) => criterion.criterion);
      if (!scores || typeof scores !== 'object' || Object.keys(scores).length !== criterionIds.length ||
          criterionIds.some((id) => !Number.isFinite(scores[id]) || scores[id] < 0 ||
            scores[id] > question.rubric.find((criterion) => criterion.criterion === id).points)) {
        gradingErrors.push({ questionId: question.id, error: 'rubric_score_out_of_bounds_or_incomplete' });
        continue;
      }
      const points = question.rubric.reduce((sum, criterion) => sum + scores[criterion.criterion], 0);
      earnedPoints += points;
      items.push({
        questionId: question.id,
        gradingStatus: 'rubric_graded',
        earnedPoints: points,
        maxPoints: question.points,
        explanation: question.explanation,
        criterionScores: { ...scores }
      });
      continue;
    }

    if (!hasResponse || response === null || response === '') {
      items.push({ questionId: question.id, gradingStatus: 'unanswered', earnedPoints: 0, maxPoints: question.points, explanation: question.explanation });
      continue;
    }

    let correct = false;
    if (question.type === 'single_choice') correct = response === question.answer;
    if (question.type === 'multiple_select') {
      correct = Array.isArray(response) && sameSet(response, question.answer);
    }
    if (question.type === 'short_text') {
      correct = question.acceptedAnswers.some((answer) => normalizeText(answer) === normalizeText(response));
    }
    const points = correct ? question.points : 0;
    earnedPoints += points;
    items.push({
      questionId: question.id,
      gradingStatus: 'auto_graded',
      correct,
      earnedPoints: points,
      maxPoints: question.points,
      explanation: question.explanation
    });
  }

  if (gradingErrors.length) return { status: 'invalid_grading', errors: gradingErrors };
  if (pendingManualReview > 0) {
    return {
      status: 'pending_review',
      scoreOutOf20: null,
      earnedPoints,
      maxScore: paper.totalPoints,
      pendingManualReview,
      items
    };
  }

  const scoreOutOf20 = Math.round((earnedPoints / paper.totalPoints) * 2000) / 100;
  return {
    status: 'graded',
    scoreOutOf20,
    earnedPoints,
    maxScore: paper.totalPoints,
    pendingManualReview: 0,
    items
  };
}
