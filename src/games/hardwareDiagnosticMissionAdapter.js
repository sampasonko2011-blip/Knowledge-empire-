export function createHardwareDiagnosticMissionAdapter(activityType = 'practice') {
  if (activityType !== 'practice') throw new TypeError('hardware_diagnostic_supports_practice_only');
  return Object.freeze({
    id: 'informatique-hardware-diagnostic-adapter',
    version: '1.0.0',
    activityType,
    supports({ academyId, blueprint, objectiveId } = {}) {
      return academyId === 'informatique' &&
        blueprint?.id === 'informatique-hardware-diagnostic-lab' &&
        objectiveId === 'pc-hardware-diagnostics';
    },
    createActivity({ blueprint, objectiveId } = {}) {
      if (blueprint?.id !== 'informatique-hardware-diagnostic-lab' || objectiveId !== 'pc-hardware-diagnostics') {
        throw new TypeError('unsupported_hardware_diagnostic_objective');
      }
      return {
        activityId: 'hardware-diagnostic-session',
        objectiveId,
        sourceBlueprintId: blueprint.id,
        caseIds: ['no-display-after-build', 'memory-training-loop', 'thermal-throttling'],
        interactionMode: 'evidence-led-hardware-diagnosis',
        safetyBoundary: 'diagnostic_only_no_live_hardware_intervention',
        masteryDecision: 'not_assessed',
        learningEvidence: 'none'
      };
    }
  });
}
