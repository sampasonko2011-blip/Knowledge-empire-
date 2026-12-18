const MAX_DURATION = 120;
const MIN_SAMPLES = 2;
const MAX_SAMPLES = 1000;

function isFiniteVector(value) {
  return value !== null && typeof value === 'object' &&
    Number.isFinite(value.x) && Number.isFinite(value.y);
}

function validateSimulationInput(input) {
  const errors = [];
  if (!input || typeof input !== 'object') return ['input_must_be_object'];
  if (!isFiniteVector(input.position)) errors.push('invalid_position');
  if (!isFiniteVector(input.velocity)) errors.push('invalid_velocity');
  if (!isFiniteVector(input.acceleration)) errors.push('invalid_acceleration');
  if (!Number.isFinite(input.duration) || input.duration <= 0 || input.duration > MAX_DURATION) {
    errors.push('invalid_duration');
  }
  if (!Number.isInteger(input.samples) || input.samples < MIN_SAMPLES || input.samples > MAX_SAMPLES) {
    errors.push('invalid_samples');
  }
  return errors;
}

function stateAt(input, time) {
  const t2 = time * time;
  return {
    time,
    position: {
      x: input.position.x + input.velocity.x * time + 0.5 * input.acceleration.x * t2,
      y: input.position.y + input.velocity.y * time + 0.5 * input.acceleration.y * t2
    },
    velocity: {
      x: input.velocity.x + input.acceleration.x * time,
      y: input.velocity.y + input.acceleration.y * time
    },
    acceleration: { x: input.acceleration.x, y: input.acceleration.y }
  };
}

function finiteState(state) {
  return isFiniteVector(state.position) && isFiniteVector(state.velocity) &&
    isFiniteVector(state.acceleration);
}

export function simulateMotion(input = {}) {
  const errors = validateSimulationInput(input);
  if (errors.length) return { status: 'invalid_input', errors };

  const trajectory = Array.from({ length: input.samples }, (_, index) => {
    const time = input.duration * index / (input.samples - 1);
    return stateAt(input, time);
  });
  const final = trajectory[trajectory.length - 1];
  if (trajectory.some((state) => !finiteState(state))) {
    return { status: 'invalid_input', errors: ['non_finite_simulation_result'] };
  }
  return {
    status: 'success',
    model: 'two_dimensional_constant_acceleration',
    assumptions: [
      'Acceleration is constant during the simulated interval.',
      'The model represents two-dimensional translational motion.',
      'Effects not represented by the supplied acceleration are excluded.'
    ],
    duration: input.duration,
    trajectory,
    final: {
      time: final.time,
      position: { ...final.position },
      velocity: { ...final.velocity },
      acceleration: { ...final.acceleration }
    },
    graphs: {
      position: trajectory.map(({ time, position }) => ({ time, x: position.x, y: position.y })),
      velocity: trajectory.map(({ time, velocity }) => ({ time, x: velocity.x, y: velocity.y })),
      acceleration: trajectory.map(({ time, acceleration }) => ({ time, x: acceleration.x, y: acceleration.y }))
    }
  };
}

export function evaluateMotionPrediction({
  predictedPosition,
  actualPosition,
  tolerance = 0.05
} = {}) {
  if (!isFiniteVector(predictedPosition) || !isFiniteVector(actualPosition) ||
      !Number.isFinite(tolerance) || tolerance < 0) {
    return { status: 'invalid_input', errors: ['finite_positions_and_non_negative_tolerance_required'] };
  }
  const dx = predictedPosition.x - actualPosition.x;
  const dy = predictedPosition.y - actualPosition.y;
  const errorDistance = Math.hypot(dx, dy);
  return {
    status: 'evaluated',
    prediction: { ...predictedPosition },
    reference: { ...actualPosition },
    errorVector: { x: dx, y: dy },
    errorDistance,
    tolerance,
    withinTolerance: errorDistance <= tolerance,
    mastery: 'not_assessed'
  };
}

export function getMotionStateAtTime(input, time) {
  const errors = validateSimulationInput(input);
  if (errors.length) return { status: 'invalid_input', errors };
  if (!Number.isFinite(time) || time < 0 || time > input.duration) {
    return { status: 'invalid_time', errors: ['time_must_be_within_simulation_duration'] };
  }
  const state = stateAt(input, time);
  if (!finiteState(state)) {
    return { status: 'invalid_input', errors: ['non_finite_simulation_result'] };
  }
  return { status: 'success', state };
}
