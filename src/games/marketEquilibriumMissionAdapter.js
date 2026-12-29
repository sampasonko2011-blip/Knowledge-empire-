import { listMarketEquilibriumScenarios } from './marketEquilibrium.js';

export function createMarketEquilibriumMissionAdapter(activityType = 'practice') {
  if (activityType !== 'practice') throw new TypeError('market_equilibrium_supports_practice_only');
  return Object.freeze({
    id: 'economie-market-equilibrium-adapter',
    version: '1.0.0',
    activityType,
    supports({ academyId, blueprint, objectiveId } = {}) {
      return academyId === 'economie' &&
        blueprint?.id === 'economie-market-equilibrium' &&
        objectiveId === 'supply-demand-equilibrium';
    },
    createActivity({ blueprint, objectiveId } = {}) {
      return {
        activityId: 'market-equilibrium-session',
        objectiveId,
        sourceBlueprintId: blueprint.id,
        scenarioIds: listMarketEquilibriumScenarios().map(item => item.id),
        interactionMode: 'guided_prediction_then_model_comparison',
        masteryDecision: 'not_assessed'
      };
    }
  });
}
