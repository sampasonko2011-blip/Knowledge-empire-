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
  const table = Array.from({ length: 7 }, (_, index) => {
    const x = index - 3;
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
