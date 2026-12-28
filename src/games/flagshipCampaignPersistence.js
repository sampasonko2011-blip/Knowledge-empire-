import { getFlagshipExperience } from './flagshipAcademyGames.js';
import { createFlagshipCampaignState } from './flagshipCampaignState.js';

const STORAGE_PREFIX = 'knowledge-empire:flagship-campaign:';
const STORAGE_VERSION = 1;

export function getFlagshipCampaignStorageKey(academyId) {
  return getFlagshipExperience(academyId)
    ? `${STORAGE_PREFIX}${academyId}:v${STORAGE_VERSION}`
    : null;
}

function resolveStorage(storage) {
  if (storage) return storage;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function isValidState(academyId, value) {
  const game = getFlagshipExperience(academyId);
  if (!game || !value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (value.version !== STORAGE_VERSION || value.academyId !== academyId || value.gameId !== game.id) return false;
  if (!Number.isSafeInteger(value.missionIndex) || value.missionIndex < 0 || value.missionIndex > game.missions.length) return false;
  if (!Array.isArray(value.completedMissionIds)) return false;
  const completedCount = value.completedMissionIds.length;
  const validCompletedCount = completedCount === value.missionIndex
    || (value.missionIndex < game.missions.length && completedCount === value.missionIndex + 1);
  const expectedPrefix = game.missions.slice(0, completedCount).map(mission => mission.id);
  if (!validCompletedCount
    || value.completedMissionIds.some((id, index) => id !== expectedPrefix[index])) return false;
  if (!Number.isSafeInteger(value.stars) || value.stars < 0 || value.stars > completedCount * 3) return false;
  if (!Number.isSafeInteger(value.attempts) || value.attempts < completedCount) return false;
  return true;
}

export function restoreFlagshipCampaignState(academyId, storage) {
  const fresh = createFlagshipCampaignState(academyId);
  const key = getFlagshipCampaignStorageKey(academyId);
  const target = resolveStorage(storage);
  if (!fresh || !key || !target) return fresh;
  try {
    const raw = target.getItem(key);
    if (!raw) return fresh;
    const value = JSON.parse(raw);
    if (!isValidState(academyId, value)) return fresh;
    const { version, ...state } = value;
    return state;
  } catch {
    return fresh;
  }
}

export function saveFlagshipCampaignState(state, storage) {
  const key = getFlagshipCampaignStorageKey(state?.academyId);
  const target = resolveStorage(storage);
  if (!key || !target || !isValidState(state.academyId, { ...state, version: STORAGE_VERSION })) return false;
  try {
    target.setItem(key, JSON.stringify({ ...state, version: STORAGE_VERSION }));
    return true;
  } catch {
    return false;
  }
}

export function resetFlagshipCampaignState(academyId, storage) {
  const key = getFlagshipCampaignStorageKey(academyId);
  const target = resolveStorage(storage);
  if (!key || !target) return false;
  try {
    target.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
