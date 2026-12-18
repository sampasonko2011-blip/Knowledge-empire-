const MAX_TRAJECTORY_SAMPLES = 5000;

function validVector(vector) {
  return vector && Number.isFinite(vector.x) && Number.isFinite(vector.y);
}

function validateMotionInput({ initialPosition, initialVelocity, acceleration, duration, timeStep }) {
  const errors = [];
  if (!validVector(initialPosition)) errors.push('invalid_initial_position');
  if (!validVector(initialVelocity)) errors.push('invalid_initial_velocity');
  if (!validVector(acceleration)) errors.push('invalid_acceleration');
  if (!Number.isFinite(duration) || duration <= 0) errors.push('invalid_duration');
  if (!Number.isFinite(timeStep) || timeStep <= 0) errors.push('invalid_time_step');
  if (errors.length === 0 && Math.ceil(duration / timeStep) + 1 > MAX_TRAJECTORY_SAMPLES) errors.push('too_many_samples');
  return errors;
}

function stateAt({ initialPosition, initialVelocity, acceleration }, time) {
  return {
    time,
    position: {
      x: initialPosition.x + initialVelocity.x * time + 0.5 * acceleration.x * time * time,
      y: initialPosition.y + initialVelocity.y * time + 0.5 * acceleration.y * time * time
    },
    velocity: {
      x: initialVelocity.x + acceleration.x * time,
      y: initialVelocity.y + acceleration.y * time
    },
    acceleration: { x: acceleration.x, y: acceleration.y }
  };
}

export function predictKinematicsState(input = {}) {
  const { initialPosition, initialVelocity, acceleration, time } = input;
  if (!validVector(initialPosition) || !validVector(initialVelocity) ||
      !validVector(acceleration) || !Number.isFinite(time) || time < 0) {
    return { status: 'invalid_input', errors: ['finite_vectors_and_non_negative_time_required'] };
  }
  const state = stateAt(input, time);
  return { status: 'predicted', position: state.position, velocity: state.velocity, acceleration: state.acceleration, time };
}

export function simulateKinematics(input = {}) {
  const { initialPosition, initialVelocity, acceleration, duration, timeStep } = input;
  const errors = validateMotionInput(input);
  if (errors.length) return { status: 'invalid_input', errors };

  const sampleCount = Math.ceil(duration / timeStep);
  const trajectory = [];
  for (let index = 0; index <= sampleCount; index++) {
    const time = Math.min(index * timeStep, duration);
    if (index > 0 && time <= trajectory[index - 1].time) continue;
    trajectory.push(stateAt(input, time));
  }
  const finalState = stateAt(input, duration);
  if (trajectory[trajectory.length - 1].time !== duration) trajectory.push(finalState);

  return {
    status: 'completed',
    model: 'two_dimensional_constant_acceleration',
    assumptions: [
      'Acceleration remains constant throughout the simulated interval.',
      'Motion is represented in two dimensions.',
      'Effects not included in the supplied acceleration are excluded from this model.'
    ],
    duration,
    timeStep,
    sampleCount: trajectory.length,
    trajectory,
    finalState
  };
}

export function compareKinematicsPrediction({ predicted, observed, tolerance = 0.05 } = {}) {
  if (!validVector(predicted) || !validVector(observed) ||
      !Number.isFinite(tolerance) || tolerance < 0) {
    return { status: 'invalid_input', errors: ['finite_vectors_and_non_negative_tolerance_required'] };
  }
  const dx = predicted.x - observed.x;
  const dy = predicted.y - observed.y;
  const euclideanError = Math.hypot(dx, dy);
  const observedMagnitude = Math.hypot(observed.x, observed.y);
  const relativeError = observedMagnitude === 0
    ? (euclideanError === 0 ? 0 : null)
    : euclideanError / observedMagnitude;
  const withinTolerance = relativeError === null
    ? euclideanError <= tolerance
    : relativeError <= tolerance;
  return {
    status: 'compared',
    predicted: { ...predicted },
    observed: { ...observed },
    difference: { x: dx, y: dy },
    euclideanError,
    relativeError,
    tolerance,
    withinTolerance
  };
}

export function solveKinematicsForInitialVelocity({
  initialPosition,
  targetPosition,
  acceleration,
  time
} = {}) {
  if (!validVector(initialPosition) || !validVector(targetPosition) ||
      !validVector(acceleration) || !Number.isFinite(time) || time <= 0) {
    return { status: 'invalid_input', errors: ['finite_vectors_and_positive_time_required'] };
  }
  const initialVelocity = {
    x: (targetPosition.x - initialPosition.x - 0.5 * acceleration.x * time * time) / time,
    y: (targetPosition.y - initialPosition.y - 0.5 * acceleration.y * time * time) / time
  };
  const verification = stateAt({ initialPosition, initialVelocity, acceleration }, time);
  return {
    status: 'solved',
    method: 'rearranged_constant_acceleration_equation',
    solution: { initialVelocity, verification }
  };
}

export function solveKinematicsForAcceleration({
  initialPosition,
  initialVelocity,
  targetPosition,
  time
} = {}) {
  if (!validVector(initialPosition) || !validVector(initialVelocity) ||
      !validVector(targetPosition) || !Number.isFinite(time) || time <= 0) {
    return { status: 'invalid_input', errors: ['finite_vectors_and_positive_time_required'] };
  }
  const acceleration = {
    x: 2 * (targetPosition.x - initialPosition.x - initialVelocity.x * time) / (time * time),
    y: 2 * (targetPosition.y - initialPosition.y - initialVelocity.y * time) / (time * time)
  };
  const verification = stateAt({ initialPosition, initialVelocity, acceleration }, time);
  return {
    status: 'solved',
    method: 'rearranged_constant_acceleration_equation',
    solution: { acceleration, verification }
  };
}
