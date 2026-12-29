import { evaluateConversationTurn, listConversationRouteScenarios } from './conversationRoute.js';

const STORAGE_KEY = 'knowledge-empire:conversation-route:session:v1';
const VERSION = 1;
const STATE_KEYS = [
  'version',
  'scenarioIndex',
  'selectedOptionId',
  'submittedOptionId',
  'consecutiveSuccesses'
];

export function getConversationRouteSessionStorageKey() {
  return STORAGE_KEY;
}

export function createConversationRouteSessionState() {
  return {
    version: VERSION,
    scenarioIndex: 0,
    selectedOptionId: null,
    submittedOptionId: null,
    consecutiveSuccesses: 0
  };
}

function resolveStorage(storage) {
  if (storage) return storage;
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function isValidState(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const keys = Object.keys(value).sort();
  const expectedKeys = [...STATE_KEYS].sort();
  if (keys.length !== expectedKeys.length || !expectedKeys.every((key, index) => key === keys[index])) return false;
  if (value.version !== VERSION) return false;
  if (!Number.isInteger(value.scenarioIndex) || !Number.isSafeInteger(value.scenarioIndex)) return false;
  if (!Number.isSafeInteger(value.consecutiveSuccesses) || value.consecutiveSuccesses < 0) return false;

  const scenarios = listConversationRouteScenarios();
  const scenario = scenarios[value.scenarioIndex];
  if (!scenario) return false;

  const isOption = (id) => id === null || (
    typeof id === 'string' && scenario.options.some(option => option.id === id)
  );
  if (!isOption(value.selectedOptionId) || !isOption(value.submittedOptionId)) return false;
  if (value.submittedOptionId !== null && value.submittedOptionId !== value.selectedOptionId) return false;

  if (value.submittedOptionId !== null) {
    const evaluated = evaluateConversationTurn({
      scenarioId: scenario.id,
      optionId: value.submittedOptionId
    });
    if (evaluated.status !== 'evaluated') return false;
    if (evaluated.communicativeOutcome === 'success' && value.consecutiveSuccesses < 1) return false;
    if (evaluated.communicativeOutcome !== 'success' && value.consecutiveSuccesses !== 0) return false;
  }
  return true;
}

export function restoreConversationRouteSession(storage) {
  const target = resolveStorage(storage);
  if (!target) return createConversationRouteSessionState();
  try {
    const raw = target.getItem(STORAGE_KEY);
    if (raw === null) return createConversationRouteSessionState();
    const parsed = JSON.parse(raw);
    return isValidState(parsed) ? { ...parsed } : createConversationRouteSessionState();
  } catch {
    return createConversationRouteSessionState();
  }
}

export function saveConversationRouteSession(state, storage) {
  const target = resolveStorage(storage);
  if (!target || !isValidState(state)) return false;
  try {
    target.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function resetConversationRouteSession(storage) {
  const target = resolveStorage(storage);
  if (!target) return false;
  try {
    target.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
