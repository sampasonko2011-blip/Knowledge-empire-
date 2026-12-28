import { evaluateForgeMission, getForgeCampaign } from './prototypeForgeCampaign.js';

const challengeCatalog = Object.freeze({
  'portable-field-lamp': [
    {
      id: 'micro-build',
      title: 'Micro-build constraint',
      brief: 'Meet the field-lamp brief while keeping the complete assembly at or below five mass units.',
      evaluate: p => p.weight <= 5,
      explanation: 'Choose a lighter power source or housing; the total mass must not exceed five units.'
    },
    {
      id: 'long-shift',
      title: 'Long-shift endurance',
      brief: 'Meet the field-lamp brief and use a power source rated for extended operating time.',
      evaluate: p => p.runtime >= 3 && p.weight <= 3,
      explanation: 'This contract requires the compact high-runtime cell.'
    },
    {
      id: 'balanced-output',
      title: 'Balanced output',
      brief: 'Meet the field-lamp brief with an output efficiency rating of at least three.',
      evaluate: p => p.efficiency >= 3 && p.brightness >= 3,
      explanation: 'Choose the efficient LED rather than the high-output LED.'
    }
  ],
  'expedition-signal-beacon': [
    {
      id: 'micro-beacon',
      title: 'Trail marker',
      brief: 'Meet the beacon brief while keeping assembly mass at or below five units.',
      evaluate: p => p.weight <= 5,
      explanation: 'Keep the signal beacon light enough to transport.'
    },
    {
      id: 'extended-signal',
      title: 'Extended signal',
      brief: 'Meet the beacon brief with an extended-runtime power source.',
      evaluate: p => p.runtime >= 3,
      explanation: 'Use the high-runtime compact cell.'
    },
    {
      id: 'rugged-signal',
      title: 'Rugged signal',
      brief: 'Meet the beacon brief with reinforced housing and protected control while keeping assembly mass at or below four units.',
      evaluate: p => p.durability >= 3 && p.weight <= 4 && p.control === true,
      explanation: 'Use reinforced housing and a protected switch without exceeding four mass units.'
    }
  ],
  'greenhouse-monitor': [
    {
      id: 'ultra-light',
      title: 'Ultra-light monitor',
      brief: 'Meet the greenhouse brief while keeping total assembly mass at or below three units.',
      evaluate: p => p.weight <= 3,
      explanation: 'Choose the three-mass combination: high-density cell and composite shell.'
    },
    {
      id: 'night-shift',
      title: 'Night-shift monitor',
      brief: 'Meet the greenhouse brief with extended runtime, efficient illumination and brightness rating of at least three.',
      evaluate: p => p.runtime >= 3 && p.efficiency >= 3 && p.brightness >= 3,
      explanation: 'Use the high-runtime cell and balanced-output LED together.'
    },
    {
      id: 'service-ready',
      title: 'Service-ready monitor',
      brief: 'Meet the greenhouse brief with reinforced housing and a protected control.',
      evaluate: p => p.durability >= 3 && p.control === true,
      explanation: 'Prioritise the reinforced enclosure and protected switch.'
    }
  ],
  'storm-ready-worklight': [
    {
      id: 'lightweight-resilience',
      title: 'Portable resilience kit',
      brief: 'Meet the final worklight brief while keeping total assembly mass at or below five units.',
      evaluate: p => p.weight <= 5,
      explanation: 'Use a lightweight but adequately protective housing.'
    },
    {
      id: 'extended-response',
      title: 'Extended response',
      brief: 'Meet the final worklight brief with runtime rating four and an assembly mass at or below five units.',
      evaluate: p => p.runtime >= 4 && p.weight <= 5,
      explanation: 'Use the high-density cell for runtime rating four and keep the assembly within five mass units.'
    },
    {
      id: 'robust-service',
      title: 'Robust service',
      brief: 'Meet the final worklight brief with reinforced housing and a protected control while keeping assembly mass at or below three units.',
      evaluate: p => p.durability >= 3 && p.weight <= 3 && p.control === true,
      explanation: 'Use the composite shell and protected control to stay within the three-mass budget.'
    }
  ]
});

function hashSeed(value) {
  let hash = 2166136261;
  for (const char of String(value)) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const propertyByPart = {
  battery: {
    'compact-cell': { runtime: 3, weight: 2 },
    'basic-cell': { runtime: 1, weight: 1 },
    'mains-adapter': { runtime: 3, weight: 1 },
    'high-density-cell': { runtime: 4, weight: 2 }
  },
  housing: {
    'reinforced-polymer': { durability: 3, weight: 2 },
    'light-shell': { durability: 1, weight: 1 },
    'metal-case': { durability: 3, weight: 4 },
    'carbon-composite-shell': { durability: 3, weight: 1 }
  },
  light: {
    'efficient-led': { efficiency: 3, brightness: 2 },
    'bright-led': { efficiency: 1, brightness: 3 },
    'low-output-led': { efficiency: 3, brightness: 1 },
    'balanced-led': { efficiency: 3, brightness: 3 }
  },
  switch: {
    'sealed-switch': { control: true },
    'open-switch': { control: false }
  }
};

export function getForgeChallenge(missionId, seed) {
  const entries = challengeCatalog[missionId];
  if (!entries) return null;
  const normalizedSeed = String(seed ?? '');
  const challenge = entries[hashSeed(normalizedSeed) % entries.length];
  return {
    id: challenge.id,
    title: challenge.title,
    brief: challenge.brief,
    seed: normalizedSeed,
    missionId
  };
}

export function evaluateForgeChallenge(missionId, selection, seed) {
  const challenge = getForgeChallenge(missionId, seed);
  if (!challenge) return {
    status: 'invalid_mission',
    outcome: 'challenge_retry',
    score: 0,
    passedCount: 0,
    requirements: []
  };
  const base = evaluateForgeMission(missionId, selection);
  if (base.status !== 'evaluated' || base.outcome !== 'meets_brief') {
    return {
      ...base,
      challenge,
      baseOutcome: base.outcome,
      outcome: 'challenge_retry'
    };
  }
  const validKeys = {
    battery: ['compact-cell', 'basic-cell', 'mains-adapter', 'high-density-cell'],
    housing: ['reinforced-polymer', 'light-shell', 'metal-case', 'carbon-composite-shell'],
    light: ['efficient-led', 'bright-led', 'low-output-led', 'balanced-led'],
    switch: ['sealed-switch', 'open-switch']
  };
  if (!selection || Object.keys(validKeys).some(key => !validKeys[key].includes(selection[key])) ||
      Object.keys(selection).some(key => !Object.hasOwn(validKeys, key))) {
    return { ...base, status: 'invalid_design', challenge, outcome: 'challenge_retry' };
  }
  const selectedProperties = Object.entries(selection).map(([group, id]) => propertyByPart[group][id]);
  const properties = Object.assign({}, ...selectedProperties);
  properties.weight = selectedProperties.reduce((total, item) => total + (Number.isFinite(item.weight) ? item.weight : 0), 0);
  const requirement = challengeCatalog[missionId].find(item => item.id === challenge.id);
  const passed = requirement.evaluate(properties);
  const extra = {
    id: 'challenge-' + challenge.id,
    label: challenge.title,
    passed,
    explanation: passed ? 'The extra challenge contract is satisfied.' : requirement.explanation
  };
  const requirements = [...base.requirements, extra];
  const passedCount = requirements.filter(item => item.passed).length;
  const score = Math.round(passedCount / requirements.length * 100);
  return {
    status: 'evaluated',
    missionId,
    challenge,
    baseOutcome: base.outcome,
    score,
    passedCount,
    requirements,
    outcome: passed ? 'challenge_met' : 'challenge_retry',
    nextStep: passed
      ? 'Challenge cleared. Try another seed to test a different engineering constraint.'
      : requirement.explanation
  };
}

export function getForgeChallengeCatalog() {
  return getForgeCampaign().missions.map(mission => ({
    missionId: mission.id,
    challenges: challengeCatalog[mission.id].map(({ id, title, brief }) => ({ id, title, brief }))
  }));
}
