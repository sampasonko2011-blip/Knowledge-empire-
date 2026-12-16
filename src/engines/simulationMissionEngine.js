const MISSION_TYPES = new Set(['guided_exploration', 'application', 'transfer']);

const DOMAIN_MODELS = [
  {
    id: 'kinematics-constant-acceleration-2d',
    academyId: 'physique-chimie',
    concepts: ['constant-acceleration', 'projectile-motion', 'kinematics'],
    title: 'Two-dimensional constant-acceleration model',
    assumptions: [
      'Acceleration is constant during the modeled interval.',
      'Motion is represented in two dimensions.',
      'Air resistance and spin are excluded unless represented in the supplied acceleration.'
    ],
    requiredPrerequisites: ['vectors', 'speed'],
    parameters: [
      { id: 'initialX', label: 'Initial horizontal position', initial: 0, min: -20, max: 20, unit: 'm' },
      { id: 'initialY', label: 'Initial vertical position', initial: 1, min: 0, max: 10, unit: 'm' },
      { id: 'velocityX', label: 'Initial horizontal velocity', initial: 12, min: 0, max: 30, unit: 'm/s' },
      { id: 'velocityY', label: 'Initial vertical velocity', initial: 8, min: -10, max: 25, unit: 'm/s' },
      { id: 'gravity', label: 'Gravitational acceleration magnitude', initial: 9.81, min: 9.7, max: 9.9, unit: 'm/s²' },
      { id: 'duration', label: 'Simulation duration', initial: 1.5, min: 0.1, max: 5, unit: 's' }
    ]
  }
];

const MISSION_TEMPLATES = {
  guided_exploration: {
    title: 'Explore the motion model',
    brief: 'Change one parameter at a time, predict the effect, then compare the prediction with the live model.',
    tasks: [
      'Record the initial position and velocity.',
      'Predict how horizontal and vertical motion change when one parameter changes.',
      'Run the model and compare the predicted and calculated states.',
      'Explain which assumptions make the comparison valid.'
    ],
    autonomy: 'guided'
  },
  application: {
    title: 'Reach a target state',
    brief: 'Use the model to estimate a launch state that reaches a specified target position within the mission time window.',
    tasks: [
      'Identify the target position and time constraint.',
      'Choose the relevant kinematic relationship and calculate a prediction.',
      'Adjust bounded model parameters and test the prediction.',
      'Justify the final choice with numerical evidence.'
    ],
    autonomy: 'independent'
  },
  transfer: {
    title: 'Transfer the model to a new context',
    brief: 'Analyze a new motion context, decide whether the constant-acceleration model is appropriate, and state what it cannot explain.',
    tasks: [
      'Identify known quantities, unknowns and contextual constraints.',
      'Decide whether the model assumptions are defensible.',
      'Predict a state and compare it with the model output.',
      'Identify missing physics and propose what additional evidence or model would be needed.'
    ],
    autonomy: 'high'
  }
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function findModel(academyId, conceptId) {
  return DOMAIN_MODELS.find((model) =>
    model.academyId === academyId && model.concepts.includes(conceptId)
  ) ?? null;
}

export function getAvailableSimulationModels() {
  return DOMAIN_MODELS.map((model) => ({
    id: model.id,
    academyId: model.academyId,
    concepts: [...model.concepts],
    title: model.title,
    assumptions: [...model.assumptions],
    requiredPrerequisites: [...model.requiredPrerequisites],
    parameters: clone(model.parameters)
  }));
}

export function validateSimulationMission(mission) {
  const errors = [];
  if (!mission || typeof mission !== 'object') return { errors: ['mission_required'] };
  for (const field of ['id', 'title', 'academyId', 'conceptId', 'domainModelId', 'missionType', 'brief']) {
    if (typeof mission[field] !== 'string' || !mission[field].trim()) errors.push(`missing_${field}`);
  }
  if (!MISSION_TYPES.has(mission.missionType)) errors.push('invalid_mission_type');
  if (!Array.isArray(mission.tasks) || mission.tasks.length < 3) {
    errors.push('mission_tasks_required');
  } else if (mission.tasks.some((task) => typeof task !== 'string' || !task.trim())) {
    errors.push('mission_tasks_invalid');
  }
  if (!Array.isArray(mission.assumptions) || mission.assumptions.length < 1) errors.push('model_assumptions_required');
  if (!mission.interactiveModel || !Array.isArray(mission.interactiveModel.parameters) ||
      mission.interactiveModel.parameters.length < 2) errors.push('interactive_parameters_required');
  const registeredModel = DOMAIN_MODELS.find((model) => model.id === mission.domainModelId);
  if (!registeredModel) errors.push('unregistered_domain_model');
  if (registeredModel) {
    if (mission.academyId !== registeredModel.academyId) errors.push('domain_model_academy_mismatch');
    if (!registeredModel.concepts.includes(mission.conceptId)) errors.push('domain_model_concept_mismatch');
    const suppliedAssumptions = Array.isArray(mission.assumptions) ? mission.assumptions : [];
    const expectedAssumptions = registeredModel.assumptions;
    const assumptionsMatch = suppliedAssumptions.length === expectedAssumptions.length &&
      new Set(suppliedAssumptions).size === suppliedAssumptions.length &&
      expectedAssumptions.every((assumption) => suppliedAssumptions.includes(assumption));
    if (!assumptionsMatch) errors.push('model_assumptions_contract_mismatch');
    if (mission.interactiveModel?.type !== 'kinematics_2d_constant_acceleration') {
      errors.push('domain_model_runtime_type_mismatch');
    }
  }
  const parameterIds = new Set();
  for (const parameter of mission.interactiveModel?.parameters ?? []) {
    if (!parameter?.id || parameterIds.has(parameter.id)) errors.push('duplicate_or_missing_parameter_id');
    if (parameter?.id) parameterIds.add(parameter.id);
    if (!parameter || typeof parameter !== 'object') continue;
    if (![parameter.initial, parameter.min, parameter.max].every(Number.isFinite) ||
        parameter.min > parameter.max || parameter.initial < parameter.min || parameter.initial > parameter.max) {
      errors.push(`invalid_parameter_bounds:${parameter.id ?? 'unknown'}`);
    }
  }
  if (registeredModel) {
    const registeredParameters = new Map(registeredModel.parameters.map((parameter) => [parameter.id, parameter]));
    for (const parameter of mission.interactiveModel?.parameters ?? []) {
      if (!parameter || typeof parameter !== 'object') continue;
      const registered = registeredParameters.get(parameter.id);
      if (!registered) {
        errors.push(`unregistered_model_parameter:${parameter.id}`);
        continue;
      }
      if (parameter.label !== registered.label || parameter.initial !== registered.initial ||
          parameter.min !== registered.min || parameter.max !== registered.max ||
          parameter.unit !== registered.unit) {
        errors.push(`model_parameter_contract_mismatch:${parameter.id}`);
      }
    }
    for (const id of registeredParameters.keys()) {
      if (!parameterIds.has(id)) errors.push(`missing_model_parameter:${id}`);
    }
  }
  if (!Array.isArray(mission.evaluation?.criteria) || mission.evaluation.criteria.length < 3) {
    errors.push('evaluation_criteria_required');
  } else if (mission.evaluation.criteria.some((criterion) =>
    !criterion || typeof criterion !== 'object' ||
    typeof criterion.id !== 'string' || !criterion.id.trim() ||
    typeof criterion.label !== 'string' || !criterion.label.trim() ||
    typeof criterion.evidence !== 'string' || !criterion.evidence.trim()
  )) {
    errors.push('evaluation_criteria_invalid');
  }
  if (mission.professionalQualification !== false) errors.push('professional_qualification_boundary_required');
  return { errors };
}

export function generateSimulationMission({
  academyId,
  conceptId,
  missionType,
  learnerProfile = { masteredPrerequisites: [], hintLevel: 0 }
} = {}) {
  if (typeof academyId !== 'string' || typeof conceptId !== 'string' ||
      !MISSION_TYPES.has(missionType)) {
    return { status: 'invalid_request', errors: ['academy_concept_and_supported_mission_type_required'] };
  }
  const model = findModel(academyId, conceptId);
  if (!model) {
    const academyHasModels = DOMAIN_MODELS.some((item) => item.academyId === academyId);
    return academyHasModels
      ? { status: 'invalid_request', errors: ['concept_not_supported_by_registered_domain_model'] }
      : { status: 'model_unavailable' };
  }
  const mastered = new Set(Array.isArray(learnerProfile?.masteredPrerequisites)
    ? learnerProfile.masteredPrerequisites : []);
  const missingPrerequisites = model.requiredPrerequisites.filter((item) => !mastered.has(item));
  if (missingPrerequisites.length) return { status: 'prerequisites_missing', missingPrerequisites };

  const template = MISSION_TEMPLATES[missionType];
  const mission = {
    id: `${academyId}:${conceptId}:${missionType}:v1`,
    title: template.title,
    academyId,
    conceptId,
    missionType,
    domainModelId: model.id,
    brief: template.brief,
    tasks: [...template.tasks],
    assumptions: [...model.assumptions],
    interactiveModel: {
      type: 'kinematics_2d_constant_acceleration',
      parameters: clone(model.parameters),
      outputs: ['position', 'velocity', 'trajectory', 'position_time_graph', 'velocity_time_graph'],
      controls: ['change_parameter', 'run', 'pause', 'reset', 'compare_prediction']
    },
    evaluation: {
      criteria: [
        { id: 'prediction', label: 'Prediction quality', evidence: 'learner_prediction_compared_with_model' },
        { id: 'reasoning', label: 'Physical reasoning', evidence: 'written_or_selected_explanation' },
        { id: 'model_limits', label: 'Model assumptions and limits', evidence: 'assumption_check' },
        { id: 'transfer', label: 'Transfer to mission context', evidence: 'contextual_application' }
      ],
      scoring: 'Separate numerical accuracy, reasoning quality, autonomy and model-limit awareness.'
    },
    learnerSupport: {
      hintLevel: Number.isInteger(learnerProfile?.hintLevel)
        ? Math.max(0, Math.min(2, learnerProfile.hintLevel)) : 0,
      autonomyTarget: template.autonomy,
      tutorContext: ['current_concept', 'mastered_prerequisites', 'prediction', 'model_output', 'error_history']
    },
    professionalQualification: false,
    evidenceBoundary: 'Simulation performance is evidence of learning in this model only; it does not certify real-world skill or professional competence.'
  };
  const validation = validateSimulationMission(mission);
  if (validation.errors.length) return { status: 'invalid_generated_mission', errors: validation.errors };
  return { status: 'generated', mission };
}
