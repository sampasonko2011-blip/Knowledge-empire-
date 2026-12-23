import { academyGameDesigns } from './gameDesignRegistry.js';

const MISSION_STATUSES = new Set(['ready']);
const ACTIVITY_TYPES = new Set([
  'retrieval',
  'simulation',
  'project',
  'discussion',
  'creative',
  'transfer',
  'lesson'
]);

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  for (const child of Object.values(value)) deepFreeze(child);
  return value;
}

function rejected(error) {
  return { status: 'rejected', errors: [error] };
}

export function validateLearningMission(mission) {
  const errors = [];
  if (!mission || typeof mission !== 'object' || Array.isArray(mission)) {
    return { valid: false, errors: ['mission_must_be_object'] };
  }
  if (mission.schemaVersion !== '1.0.0') errors.push('unsupported_schema_version');
  for (const field of ['id', 'academyId', 'gameId', 'objectiveId', 'sourceBlueprintId', 'adapterId', 'adapterVersion']) {
    if (typeof mission[field] !== 'string' || !mission[field].trim()) errors.push(`invalid_${field}`);
  }
  if (!ACTIVITY_TYPES.has(mission.activityType)) errors.push('unsupported_activity_type');
  if (!mission.activity || typeof mission.activity !== 'object' || Array.isArray(mission.activity)) {
    errors.push('invalid_activity');
  } else if (typeof mission.activity.activityId !== 'string' || !mission.activity.activityId.trim()) {
    errors.push('invalid_activity_id');
  }
  if (mission.completionStatus !== 'not_started') errors.push('invalid_completion_status');
  return { valid: errors.length === 0, errors };
}

export function createLearningMission({
  academyId,
  gameId,
  objectiveId,
  adapterRegistry = []
} = {}) {
  if (typeof academyId !== 'string' || !academyId.trim()
    || typeof gameId !== 'string' || !gameId.trim()
    || typeof objectiveId !== 'string' || !objectiveId.trim()) {
    return rejected('invalid_mission_request');
  }
  if (!Array.isArray(adapterRegistry)) return rejected('adapter_registry_must_be_array');

  const academyDesign = academyGameDesigns.find((entry) => entry.academyId === academyId);
  if (!academyDesign) return rejected('unknown_academy');
  const blueprint = academyDesign.games.find((entry) => entry.id === gameId);
  if (!blueprint) {
    const existsElsewhere = academyGameDesigns.some((entry) => entry.games.some((game) => game.id === gameId));
    return rejected(existsElsewhere ? 'cross_academy_blueprint' : 'unknown_blueprint');
  }

  let compatibleAdapter = null;
  try {
    compatibleAdapter = adapterRegistry.find((adapter) => {
      if (!adapter || typeof adapter.id !== 'string' || !adapter.id.trim()
        || typeof adapter.version !== 'string' || !adapter.version.trim()
        || !ACTIVITY_TYPES.has(adapter.activityType)
        || typeof adapter.supports !== 'function'
        || typeof adapter.createActivity !== 'function') return false;
      return adapter.supports({ academyId, blueprint, objectiveId }) === true;
    }) ?? null;
  } catch {
    return rejected('adapter_compatibility_check_failed');
  }

  if (!compatibleAdapter) {
    return { status: 'unavailable', mission: undefined, errors: ['no_compatible_activity_adapter'] };
  }

  let activity;
  try {
    activity = compatibleAdapter.createActivity({
      academyId,
      blueprint: structuredClone(blueprint),
      objectiveId
    });
  } catch {
    return rejected('activity_creation_failed');
  }
  if (!activity || typeof activity !== 'object' || Array.isArray(activity)
    || typeof activity.activityId !== 'string' || !activity.activityId.trim()) {
    return rejected('malformed_activity_result');
  }

  const mission = deepFreeze({
    schemaVersion: '1.0.0',
    id: `mission:${academyId}:${gameId}:${objectiveId}`,
    academyId,
    gameId,
    objectiveId,
    sourceBlueprintId: blueprint.id,
    adapterId: compatibleAdapter.id,
    adapterVersion: compatibleAdapter.version,
    activityType: compatibleAdapter.activityType,
    activity: structuredClone(activity),
    completionStatus: 'not_started'
  });

  const validation = validateLearningMission(mission);
  if (!validation.valid) return { status: 'rejected', errors: validation.errors };
  return { status: 'ready', mission, errors: [] };
}
