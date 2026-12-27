import { evaluateLampPrototype, getLampMission, getLampParts } from './prototypeForge.js';

const slotIds = Object.freeze(['battery', 'housing', 'light', 'switch']);
const tradeOffs = Object.freeze([
  { id: 'runtime', label: 'Runtime', description: 'Energy capacity trades off against portability and mass.' },
  { id: 'weight', label: 'Mass', description: 'A heavier design may be durable but harder to carry.' },
  { id: 'illumination', label: 'Illumination', description: 'Higher output can increase energy demand.' }
]);

const catalog = getLampParts();
const validParts = Object.freeze(Object.fromEntries(
  slotIds.map(slot => [slot, new Set(catalog[slot].map(part => part.id))])
));

function isAssembly(value) {
  return Boolean(value && typeof value === 'object' && value.slots &&
    slotIds.every(slot => Object.hasOwn(value.slots, slot)));
}

function invalidAction(assembly, reason) {
  return { ...assembly, status: 'invalid_action', error: reason };
}

export function createAssembly() {
  return {
    status: 'building',
    slots: Object.fromEntries(slotIds.map(slot => [slot, null])),
    lastTest: null
  };
}

export function placeComponent(assembly, slot, componentId) {
  if (!isAssembly(assembly) || !slotIds.includes(slot) ||
      typeof componentId !== 'string' || !validParts[slot].has(componentId)) {
    return invalidAction(assembly ?? createAssembly(), 'Unknown station or incompatible component.');
  }

  return {
    ...assembly,
    status: 'building',
    slots: { ...assembly.slots, [slot]: componentId },
    lastTest: null,
    error: null
  };
}

export function removeComponent(assembly, slot) {
  if (!isAssembly(assembly) || !slotIds.includes(slot)) {
    return invalidAction(assembly ?? createAssembly(), 'Unknown station.');
  }

  return {
    ...assembly,
    status: 'building',
    slots: { ...assembly.slots, [slot]: null },
    lastTest: null,
    error: null
  };
}

export function inspectAssembly(assembly) {
  if (!isAssembly(assembly)) {
    return {
      ready: false,
      missingSlots: [...slotIds],
      tradeOffs: tradeOffs.map(item => ({ ...item })),
      error: 'Assembly state is invalid.'
    };
  }

  const missingSlots = slotIds.filter(slot => !assembly.slots[slot]);
  return {
    ready: missingSlots.length === 0,
    missingSlots,
    tradeOffs: tradeOffs.map(item => ({ ...item })),
    selectedCount: slotIds.length - missingSlots.length
  };
}

export function runAssemblyTest(assembly) {
  const inspection = inspectAssembly(assembly);
  if (!inspection.ready) {
    return {
      status: 'incomplete',
      score: 0,
      passedCount: 0,
      evidence: [],
      missingSlots: inspection.missingSlots,
      explanation: 'Complete every station before running the virtual test bench.'
    };
  }

  const result = evaluateLampPrototype(assembly.slots);
  if (result.status !== 'evaluated') {
    return {
      status: 'invalid_design',
      score: 0,
      passedCount: 0,
      evidence: [],
      explanation: 'The assembly contains an invalid component selection.'
    };
  }

  const mission = getLampMission();
  const evidence = result.requirements.map(check => ({
    id: check.id,
    label: check.label,
    passed: check.passed,
    explanation: check.explanation
  }));

  return {
    status: 'tested',
    score: result.score,
    passedCount: result.passedCount,
    totalCount: mission.requirements.length,
    evidence,
    tradeOffs: inspection.tradeOffs,
    outcome: result.outcome,
    nextStep: result.nextStep
  };
}
