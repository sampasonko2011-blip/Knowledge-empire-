const REQUIRED_HINTS = ['orientation', 'method', 'unblock'];
const VALID_SOURCE_STATES = new Set(['taxonomy_candidate', 'curated', 'source_verified', 'lesson_authored', 'assessment_validated']);

export function validateConceptLearningUnit(unit = {}) {
  const errors = [];
  if (typeof unit.id !== 'string' || !unit.id.trim()) errors.push('missing_unit_id');
  if (typeof unit.conceptId !== 'string' || !unit.conceptId.trim()) errors.push('missing_concept_id');
  if (typeof unit.domainId !== 'string' || !unit.domainId.trim()) errors.push('missing_domain_id');
  if (typeof unit.title !== 'string' || !unit.title.trim()) errors.push('missing_title');
  if (!Array.isArray(unit.learningObjectives) || unit.learningObjectives.length === 0) errors.push('missing_learning_objectives');
  if (!Array.isArray(unit.prerequisiteConceptIds)) errors.push('invalid_prerequisites');
  if (!unit.explanation || typeof unit.explanation.core !== 'string' || !unit.explanation.core.trim()) errors.push('missing_core_explanation');
  if (!Array.isArray(unit.explanation?.examples) || unit.explanation.examples.length === 0) errors.push('missing_explanatory_examples');
  if (!Array.isArray(unit.explanation?.commonMisconceptions)) errors.push('missing_misconceptions');
  const experiences = unit.learningExperiences ?? {};
  if (!experiences.guidedExploration || experiences.guidedExploration.type !== 'guided') errors.push('missing_guided_exploration');
  if (!experiences.applicationMission || experiences.applicationMission.type !== 'mission') errors.push('missing_application_mission');
  if (!experiences.transferMission || experiences.transferMission.type !== 'transfer') errors.push('missing_transfer_mission');
  if (!Array.isArray(unit.practice?.retrievalQuestions) || unit.practice.retrievalQuestions.length === 0) errors.push('missing_retrieval_practice');
  if (!Array.isArray(unit.practice?.progressiveExercises) || unit.practice.progressiveExercises.length < 2) errors.push('insufficient_progressive_practice');
  if (!unit.assessment?.conceptExamId) errors.push('missing_concept_exam');
  if (!unit.assessment?.appliedChallengeId) errors.push('missing_applied_challenge');
  if (!Array.isArray(unit.assessment?.delayedRetentionSchedule) || !unit.assessment.delayedRetentionSchedule.some((day) => Number.isFinite(day) && day >= 1)) errors.push('missing_delayed_retention_schedule');
  if (!unit.simulation?.modelId || unit.simulation.modelStatus !== 'validated' || !unit.simulation.parameterBoundsId) errors.push('simulation_model_not_validated');
  if (unit.tutorContext?.enabled !== true || unit.tutorContext?.conceptAware !== true) errors.push('tutor_must_be_concept_aware');
  if (!Array.isArray(unit.tutorContext?.hintLevels) || REQUIRED_HINTS.some((hint) => !unit.tutorContext.hintLevels.includes(hint))) errors.push('invalid_hint_progression');
  if (unit.tutorContext?.debriefEnabled !== true) errors.push('missing_tutor_debrief');
  if (!VALID_SOURCE_STATES.has(unit.sourceStatus)) errors.push('invalid_source_status');
  return { valid: errors.length === 0, errors };
}

export function getConceptLearningUnitCoverage(units = []) {
  const safe = Array.isArray(units) ? units : [];
  const ids = new Set();
  let authored = 0;
  let taxonomyCandidates = 0;
  let validated = 0;
  for (const unit of safe) {
    if (!unit || typeof unit.id !== 'string' || !unit.id || ids.has(unit.id)) continue;
    ids.add(unit.id);
    if (['curated', 'source_verified', 'lesson_authored', 'assessment_validated'].includes(unit.sourceStatus)) authored++;
    if (unit.sourceStatus === 'taxonomy_candidate') taxonomyCandidates++;
    if (unit.sourceStatus === 'assessment_validated' && validateConceptLearningUnit(unit).valid) validated++;
  }
  return { total: ids.size, authored, taxonomyCandidates, validated, coverage: ids.size === 0 ? 0 : authored / ids.size };
}
