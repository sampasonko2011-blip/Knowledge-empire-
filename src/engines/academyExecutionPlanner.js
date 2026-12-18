const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const invalidResult = (errors) => ({
  status: 'invalid_request',
  errors,
  waves: [],
  orderedAcademyIds: [],
  coverage: { routedAcademies: 0, scheduledAcademies: 0 }
});

/**
 * Converts an explicit dependency graph into deterministic parallel execution waves.
 * Dependencies are never inferred: callers must provide them when task knowledge
 * establishes that one academy needs another academy's output.
 */
export function planAcademyExecutionOrder({ routePlan, dependencies = [] } = {}) {
  if (!routePlan || typeof routePlan !== 'object' || Array.isArray(routePlan)) {
    return invalidResult(['route_plan_must_be_object']);
  }
  if (!Array.isArray(routePlan.routes)) {
    return invalidResult(['route_plan_routes_must_be_array']);
  }
  if (routePlan.status === 'no_matching_routes' && routePlan.routes.length === 0) {
    return {
      status: 'no_work',
      errors: [],
      waves: [],
      orderedAcademyIds: [],
      coverage: { routedAcademies: 0, scheduledAcademies: 0 }
    };
  }
  if (routePlan.status !== 'routed' && routePlan.status !== 'partially_routed') {
    return invalidResult([`invalid_route_plan:${String(routePlan.status ?? 'missing_status')}`]);
  }
  if (!Array.isArray(dependencies)) {
    return invalidResult(['dependencies_must_be_array']);
  }

  const errors = [];
  const academyIds = [];
  const academySet = new Set();

  routePlan.routes.forEach((route, index) => {
    if (!route || typeof route !== 'object' || Array.isArray(route) ||
        !isNonEmptyString(route.academyId)) {
      errors.push(`invalid_route_academy:${index}`);
      return;
    }
    if (academySet.has(route.academyId)) {
      errors.push(`duplicate_routed_academy:${route.academyId}`);
      return;
    }
    academySet.add(route.academyId);
    academyIds.push(route.academyId);
  });

  const dependencyMap = new Map(academyIds.map((id) => [id, new Set()]));
  dependencies.forEach((entry, index) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry) ||
        !isNonEmptyString(entry.academyId)) {
      errors.push(`invalid_dependency_entry:${index}`);
      return;
    }
    if (!academySet.has(entry.academyId)) {
      errors.push(`unknown_dependency_owner:${entry.academyId}`);
      return;
    }
    if (!Array.isArray(entry.dependsOnAcademyIds)) {
      errors.push(`dependency_academy_ids_must_be_array:${entry.academyId}`);
      return;
    }
    for (const dependencyId of entry.dependsOnAcademyIds) {
      if (!isNonEmptyString(dependencyId)) {
        errors.push(`invalid_dependency_id:${entry.academyId}`);
        continue;
      }
      if (!academySet.has(dependencyId)) {
        errors.push(`unknown_dependency_academy:${dependencyId}`);
        continue;
      }
      dependencyMap.get(entry.academyId).add(dependencyId);
    }
  });

  if (errors.length > 0) return invalidResult(errors);
  if (academyIds.length === 0) {
    return {
      status: 'no_work',
      errors: [],
      waves: [],
      orderedAcademyIds: [],
      coverage: { routedAcademies: 0, scheduledAcademies: 0 }
    };
  }

  const completed = new Set();
  const waves = [];
  while (completed.size < academyIds.length) {
    const wave = academyIds.filter((academyId) =>
      !completed.has(academyId) &&
      [...dependencyMap.get(academyId)].every((dependencyId) => completed.has(dependencyId))
    );

    if (wave.length === 0) {
      return invalidResult(['cyclic_academy_dependencies']);
    }

    waves.push(wave);
    wave.forEach((academyId) => completed.add(academyId));
  }

  const orderedAcademyIds = waves.flat();
  return {
    status: 'scheduled',
    errors: [],
    waves,
    orderedAcademyIds,
    coverage: {
      routedAcademies: academyIds.length,
      scheduledAcademies: orderedAcademyIds.length
    }
  };
}
