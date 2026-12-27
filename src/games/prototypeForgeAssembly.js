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
  return Boolean(value && typeof value === 'object' && !Array.isArray(value) &&
    value.slots && typeof value.slots === 'object' && !Array.isArray(value.slots) &&
    slotIds.every(slot => Object.hasOwn(value.slots, slot)));
}

function invalidAction(assembly, reason) {
  return { ...(isAssembly(assembly) ? assembly : createAssembly()), status: 'invalid_action', error: reason };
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
    return invalidAction(assembly, 'Unknown station or incompatible component.');
  }

  const inspection = inspectAssembly(assembly);
  if (inspection.invalidSlots.length || inspection.invalidStations.length) {
    return invalidAction(assembly, 'Repair invalid station selections before changing this assembly.');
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
    return invalidAction(assembly, 'Unknown station.');
  }

  return {
    ...assembly,
    status: 'building',
    slots: {
      ...Object.fromEntries(slotIds.map(id => [id, assembly.slots[id] ?? null])),
      [slot]: null
    },
    lastTest: null,
    error: null
  };
}

export function inspectAssembly(assembly) {
  if (!isAssembly(assembly)) {
    return {
      ready: false,
      missingSlots: [...slotIds],
      invalidSlots: [],
      invalidStations: [],
      tradeOffs: tradeOffs.map(item => ({ ...item })),
      error: 'Assembly state is invalid.'
    };
  }

  const invalidStations = Object.keys(assembly.slots).filter(slot => !slotIds.includes(slot));
  const missingSlots = slotIds.filter(slot => assembly.slots[slot] === null);
  const invalidSlots = slotIds.filter(slot =>
    assembly.slots[slot] !== null &&
    (typeof assembly.slots[slot] !== 'string' || !validParts[slot].has(assembly.slots[slot]))
  );

  return {
    ready: missingSlots.length === 0 && invalidSlots.length === 0 && invalidStations.length === 0,
    missingSlots,
    invalidSlots,
    invalidStations,
    tradeOffs: tradeOffs.map(item => ({ ...item })),
    selectedCount: slotIds.length - missingSlots.length - invalidSlots.length
  };
}

export function runAssemblyTest(assembly) {
  const inspection = inspectAssembly(assembly);
  if (inspection.error) {
    return {
      status: 'invalid_design',
      score: 0,
      passedCount: 0,
      evidence: [],
      invalidSlots: inspection.invalidSlots,
      invalidStations: inspection.invalidStations,
      missingSlots: inspection.missingSlots,
      explanation: inspection.error
    };
  }

  if (inspection.invalidSlots.length || inspection.invalidStations.length) {
    return {
      status: 'invalid_design',
      score: 0,
      passedCount: 0,
      evidence: [],
      invalidSlots: inspection.invalidSlots,
      invalidStations: inspection.invalidStations,
      explanation: 'One or more stations contain unknown or malformed components. Repair the assembly before testing.'
    };
  }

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
      invalidSlots: [...slotIds],
      explanation: 'The assembly contains an invalid component selection.'
    };
  }

  const mission = getLampMission();
  const stationByRequirement = Object.freeze({
    portable: 'battery',
    runtime: 'battery',
    durability: 'housing',
    efficiency: 'light',
    control: 'switch'
  });
  const repairHints = Object.freeze({
    portable: 'Replace the mains-only power source with a portable rechargeable option.',
    runtime: 'Choose a power source with a longer useful runtime.',
    durability: 'Select a more protective housing material.',
    efficiency: 'Balance illumination output with energy efficiency.',
    control: 'Install a protected, clearly operable on/off control.'
  });
  const evidence = result.requirements.map(check => ({
    id: check.id,
    label: check.label,
    passed: check.passed,
    explanation: check.explanation
  }));
  const diagnosis = evidence.filter(check => !check.passed).map(check => ({
    requirementId: check.id,
    station: stationByRequirement[check.id],
    title: check.label,
    explanation: check.explanation,
    repairHint: repairHints[check.id]
  }));

  return {
    status: 'tested',
    score: result.score,
    passedCount: result.passedCount,
    totalCount: mission.requirements.length,
    evidence,
    diagnosis,
    tradeOffs: inspection.tradeOffs,
    outcome: result.outcome,
    nextStep: result.nextStep
  };
}
