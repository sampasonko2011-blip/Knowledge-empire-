const SCENARIOS = Object.freeze([
  Object.freeze({
    id: 'demand-surge',
    title: 'La demande augmente',
    context: 'Un événement attire davantage de visiteurs dans le quartier. Les vendeurs et leurs capacités restent inchangés.',
    mechanic: 'demand_shift_right',
    demandIntercept: 120,
    supplyIntercept: 20,
    baselineDemandIntercept: 100,
    baselineSupplyIntercept: 20,
    demandSlope: 2,
    supplySlope: 2,
    explanation: 'La demande se déplace vers la droite. À chaque prix, davantage d’unités sont demandées ; le nouvel équilibre combine un prix et une quantité plus élevés.'
  }),
  Object.freeze({
    id: 'supply-disruption',
    title: 'L’offre se contracte',
    context: 'Un problème logistique réduit les quantités que les vendeurs peuvent mettre sur le marché. La demande ne change pas.',
    mechanic: 'supply_shift_left',
    demandIntercept: 100,
    supplyIntercept: 0,
    baselineDemandIntercept: 100,
    baselineSupplyIntercept: 20,
    demandSlope: 2,
    supplySlope: 2,
    explanation: 'L’offre se déplace vers la gauche. À chaque prix, moins d’unités sont proposées ; le nouvel équilibre combine un prix plus élevé et une quantité plus faible.'
  }),
  Object.freeze({
    id: 'demand-contraction',
    title: 'La demande diminue',
    context: 'Les ménages réduisent leurs achats. Les conditions de production et les coûts des vendeurs restent inchangés.',
    mechanic: 'demand_shift_left',
    demandIntercept: 80,
    supplyIntercept: 20,
    baselineDemandIntercept: 100,
    baselineSupplyIntercept: 20,
    demandSlope: 2,
    supplySlope: 2,
    explanation: 'La demande se déplace vers la gauche. À chaque prix, moins d’unités sont demandées ; le nouvel équilibre combine un prix et une quantité plus faibles.'
  })
]);

function solve(interceptDemand, interceptSupply, demandSlope, supplySlope) {
  const price = (interceptDemand - interceptSupply) / (demandSlope + supplySlope);
  const quantity = interceptDemand - demandSlope * price;
  return {
    price,
    quantity,
    demandAtPrice: interceptDemand - demandSlope * price,
    supplyAtPrice: interceptSupply + supplySlope * price
  };
}

export function listMarketEquilibriumScenarios() {
  return SCENARIOS.map(({ id, title, context, mechanic }) => ({ id, title, context, mechanic }));
}

export function getMarketEquilibriumScenario(scenarioId) {
  const scenario = SCENARIOS.find(item => item.id === scenarioId);
  if (!scenario) return { status: 'unavailable', errors: ['unknown_market_scenario'] };
  return {
    status: 'ready',
    id: scenario.id,
    title: scenario.title,
    context: scenario.context,
    mechanic: scenario.mechanic,
    baseline: solve(scenario.baselineDemandIntercept, scenario.baselineSupplyIntercept, scenario.demandSlope, scenario.supplySlope),
    outcome: solve(scenario.demandIntercept, scenario.supplyIntercept, scenario.demandSlope, scenario.supplySlope),
    explanation: scenario.explanation,
    assumptions: [
      'Les courbes sont linéaires sur l’intervalle étudié.',
      'Les autres facteurs sont maintenus constants (ceteris paribus).',
      'Le résultat est un modèle pédagogique stylisé, pas une prévision de marché réel.'
    ]
  };
}

export function evaluateMarketPrediction({ scenarioId, predictedPrice, predictedQuantity } = {}) {
  const scenario = getMarketEquilibriumScenario(scenarioId);
  const allowed = new Set(['up', 'down', 'unchanged']);
  if (scenario.status !== 'ready' || !allowed.has(predictedPrice) || !allowed.has(predictedQuantity)) {
    return { status: 'invalid_input', errors: ['known_scenario_and_directional_predictions_required'], masteryDecision: 'not_assessed', learningEvidence: 'none' };
  }
  const direction = value => value > 0 ? 'up' : value < 0 ? 'down' : 'unchanged';
  const expectedPrice = direction(scenario.outcome.price - scenario.baseline.price);
  const expectedQuantity = direction(scenario.outcome.quantity - scenario.baseline.quantity);
  const feedback = [];
  if (predictedPrice !== expectedPrice) {
    feedback.push({
      dimension: 'price',
      expected: expectedPrice,
      explanation: 'Le prix d’équilibre devrait ' + (expectedPrice === 'up' ? 'augmenter' : expectedPrice === 'down' ? 'diminuer' : 'rester stable') + '. ' + scenario.explanation
    });
  }
  if (predictedQuantity !== expectedQuantity) {
    feedback.push({
      dimension: 'quantity',
      expected: expectedQuantity,
      explanation: 'La quantité d’équilibre devrait ' + (expectedQuantity === 'up' ? 'augmenter' : expectedQuantity === 'down' ? 'diminuer' : 'rester stable') + '. Repars du déplacement de la courbe concernée, puis repère l’intersection avec l’autre courbe.'
    });
  }
  const score = 100 - feedback.length * 50;
  return {
    status: 'evaluated',
    scenarioId,
    expected: { price: expectedPrice, quantity: expectedQuantity },
    predicted: { price: predictedPrice, quantity: predictedQuantity },
    score,
    feedback,
    explanation: scenario.explanation,
    modelComparison: {
      baseline: scenario.baseline,
      outcome: scenario.outcome
    },
    masteryDecision: 'not_assessed',
    learningEvidence: 'none'
  };
}
