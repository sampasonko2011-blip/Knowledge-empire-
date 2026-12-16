export function dispatchSimulationMission({ registry, mission, parameterOverrides, prediction } = {}) {
  if (!registry || typeof registry.resolve !== 'function' ||
      !mission || typeof mission !== 'object' || Array.isArray(mission)) {
    return { status: 'invalid_dispatch_input' };
  }

  const resolved = registry.resolve({
    academyId: mission.academyId,
    modelId: mission.domainModelId
  });

  if (!resolved || resolved.status !== 'found' || !resolved.adapter) {
    return { status: 'adapter_not_found' };
  }

  const { adapter } = resolved;
  if (typeof adapter.validateMission !== 'function' || typeof adapter.run !== 'function') {
    return { status: 'invalid_adapter', adapterId: adapter.id };
  }

  let validation;
  try {
    validation = adapter.validateMission(mission);
  } catch {
    return { status: 'invalid_adapter_result', adapterId: adapter.id };
  }

  if (!validation || typeof validation !== 'object' ||
      !Array.isArray(validation.errors)) {
    return { status: 'invalid_adapter_result', adapterId: adapter.id };
  }

  if (validation.errors.length > 0) {
    return {
      status: 'invalid_mission',
      errors: [...validation.errors],
      adapterId: adapter.id
    };
  }

  try {
    const result = adapter.run({ mission, parameterOverrides, prediction });
    if (!result || typeof result !== 'object' || Array.isArray(result) ||
        typeof result.status !== 'string') {
      return { status: 'invalid_adapter_execution_result', adapterId: adapter.id };
    }
    return { ...result, adapterId: adapter.id };
  } catch {
    return { status: 'adapter_execution_failed', adapterId: adapter.id };
  }
}
