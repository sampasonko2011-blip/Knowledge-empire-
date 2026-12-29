function validateAdapter(adapter) {
  const errors = [];
  if (!adapter || typeof adapter !== 'object' || Array.isArray(adapter)) {
    return ['adapter_must_be_object'];
  }
  for (const field of ['id', 'academyId']) {
    if (typeof adapter[field] !== 'string' || !adapter[field].trim()) {
      errors.push(`adapter_${field}_required`);
    }
  }
  if (!Array.isArray(adapter.modelIds) || adapter.modelIds.length === 0 ||
      adapter.modelIds.some((id) => typeof id !== 'string' || !id.trim()) ||
      new Set(adapter.modelIds).size !== adapter.modelIds.length) {
    errors.push('adapter_model_ids_must_be_unique_non_empty_strings');
  }
  if (typeof adapter.validateMission !== 'function') {
    errors.push('adapter_validate_mission_function_required');
  }
  if (typeof adapter.run !== 'function') {
    errors.push('adapter_run_function_required');
  }
  return errors;
}

function descriptor(adapter) {
  return {
    id: adapter.id,
    academyId: adapter.academyId,
    modelIds: [...adapter.modelIds]
  };
}

export function createSimulationDomainRegistry(initialAdapters = []) {
  const adapters = new Map();
  const routes = new Map();

  function register(adapter) {
    const errors = validateAdapter(adapter);
    if (errors.length) return { status: 'invalid_adapter', errors };
    if (adapters.has(adapter.id)) {
      return { status: 'invalid_adapter', errors: ['duplicate_adapter_id'] };
    }
    const conflicting = adapter.modelIds.filter((modelId) =>
      routes.has(`${adapter.academyId}::${modelId}`)
    );
    if (conflicting.length) {
      return {
        status: 'invalid_adapter',
        errors: ['duplicate_academy_model_route'],
        conflictingModelIds: conflicting
      };
    }

    const stored = {
      ...adapter,
      modelIds: [...adapter.modelIds]
    };
    adapters.set(stored.id, stored);
    for (const modelId of stored.modelIds) {
      routes.set(`${stored.academyId}::${modelId}`, stored.id);
    }
    return { status: 'registered', adapterId: stored.id };
  }

  for (const adapter of initialAdapters) {
    const result = register(adapter);
    if (result.status !== 'registered') {
      throw new TypeError(`Invalid initial simulation adapter: ${result.errors.join(', ')}`);
    }
  }

  return Object.freeze({
    register,
    resolve({ academyId, modelId } = {}) {
      if (typeof academyId !== 'string' || typeof modelId !== 'string') {
        return { status: 'not_found' };
      }
      const adapterId = routes.get(`${academyId}::${modelId}`);
      const adapter = adapters.get(adapterId);
      return adapter ? { status: 'found', adapter: { ...adapter, modelIds: [...adapter.modelIds] } } : { status: 'not_found' };
    },
    list() {
      return [...adapters.values()].map(descriptor);
    }
  });
}
