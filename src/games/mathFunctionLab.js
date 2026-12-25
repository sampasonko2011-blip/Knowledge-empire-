const isFiniteNumber = value => typeof value === 'number' && Number.isFinite(value);

export function createFunctionLabState({ slope, intercept, targetX }) {
  if (![slope, intercept, targetX].every(isFiniteNumber) ||
      Math.abs(slope) > 20 || Math.abs(intercept) > 100 || Math.abs(targetX) > 20) {
    throw new TypeError('invalid_function_parameters');
  }
  return Object.freeze({ slope, intercept, targetX });
}

export function deriveFunctionRepresentations(state) {
  if (!state || ![state.slope, state.intercept, state.targetX].every(isFiniteNumber)) {
    throw new TypeError('invalid_function_state');
  }
  const { slope, intercept, targetX } = state;
  const targetY = slope * targetX + intercept;
  const signedIntercept = intercept < 0 ? ` - ${Math.abs(intercept)}` : intercept > 0 ? ` + ${intercept}` : '';
  const coefficient = slope === 1 ? '' : slope === -1 ? '-' : String(slope);
  const equation = `y = ${coefficient}x${signedIntercept}`;
  const table = Array.from({ length: 9 }, (_, index) => {
    const x = index - 4;
    return { x, y: slope * x + intercept };
  });
  const graphPoints = Array.from({ length: 9 }, (_, index) => {
    const x = index - 4;
    return { x, y: slope * x + intercept };
  });
  return Object.freeze({
    equation,
    targetY,
    table: Object.freeze(table),
    graphPoints: Object.freeze(graphPoints)
  });
}

export function evaluateFunctionPrediction({ state, prediction, hintUsed = false }) {
  if (!isFiniteNumber(prediction)) throw new TypeError('invalid_prediction');
  const view = deriveFunctionRepresentations(state);
  const correct = Math.abs(prediction - view.targetY) < 1e-9;
  const likelySlopeConfusion = Math.abs(prediction - state.slope * state.targetX) < 1e-9;
  const likelyInterceptConfusion = Math.abs(prediction - state.intercept) < 1e-9;
  const message = correct
    ? `Exact : ${state.slope} × ${state.targetX} ${state.intercept < 0 ? '-' : '+'} ${Math.abs(state.intercept)} = ${view.targetY}. Le coefficient directeur règle la variation, puis l’ordonnée à l’origine décale toute la droite.`
    : likelySlopeConfusion
      ? "Tu as appliqué le coefficient directeur, mais tu as oublié l’ordonnée à l’origine. Calcule d’abord ax, puis ajoute b."
      : likelyInterceptConfusion
        ? "Tu as repris l’ordonnée à l’origine seule. La valeur dépend aussi de x : multiplie x par le coefficient directeur."
        : "Repars de y = ax + b : multiplie d’abord x par le coefficient directeur a, puis ajoute l’ordonnée à l’origine b.";
  return Object.freeze({
    status: correct ? 'correct' : 'incorrect',
    feedback: Object.freeze({ kind: 'explain', message }),
    evidence: Object.freeze({
      conceptId: 'linear-function-evaluation',
      independent: correct && !hintUsed,
      assisted: Boolean(hintUsed),
      submittedPrediction: prediction,
      expectedValue: view.targetY
    })
  });
}

export function mapFunctionGraphPoints(points, { width = 390, height = 150, padding = 18 } = {}) {
  if (!Array.isArray(points) || points.length === 0 ||
      ![width, height, padding].every(isFiniteNumber) ||
      width <= padding * 2 || height <= padding * 2 ||
      points.some(point => !point || !isFiniteNumber(point.x) || !isFiniteNumber(point.y))) {
    throw new TypeError('invalid_graph_geometry');
  }
  const xs = points.map(point => point.x);
  const ys = points.map(point => point.y);
  const minX = Math.min(0, ...xs);
  const maxX = Math.max(0, ...xs);
  const minY = Math.min(0, ...ys);
  const maxY = Math.max(0, ...ys);
  const xSpan = Math.max(1, maxX - minX);
  const ySpan = Math.max(1, maxY - minY);
  const x = value => padding + ((value - minX) / xSpan) * (width - 2 * padding);
  const y = value => height - padding - ((value - minY) / ySpan) * (height - 2 * padding);
  return Object.freeze(points.map(point => Object.freeze({ x: x(point.x), y: y(point.y) })));
}

export function mapFunctionGraph(points, options = {}) {
  const coordinates = mapFunctionGraphPoints(points, options);
  const { width = 390, height = 150, padding = 18 } = options;
  const xs = points.map(point => point.x);
  const ys = points.map(point => point.y);
  const minX = Math.min(0, ...xs), maxX = Math.max(0, ...xs);
  const minY = Math.min(0, ...ys), maxY = Math.max(0, ...ys);
  const xSpan = Math.max(1, maxX - minX), ySpan = Math.max(1, maxY - minY);
  const mapX = value => padding + ((value - minX) / xSpan) * (width - 2 * padding);
  const mapY = value => height - padding - ((value - minY) / ySpan) * (height - 2 * padding);
  return Object.freeze({
    points: Object.freeze(coordinates),
    origin: Object.freeze({ x: mapX(0), y: mapY(0) })
  });
}
