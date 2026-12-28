import { evaluateLampPrototype, getLampParts } from './prototypeForge.js';

const missions = Object.freeze([
  {
    id: 'portable-field-lamp',
    title: 'Portable Field Lamp',
    zone: '01 · Student field kit',
    brief: 'Design a portable study lamp for a student who needs dependable light during travel.',
    learningGoal: 'Translate user needs into measurable engineering requirements and justify component choices.',
    story: 'A student research team is travelling between field stations. The team needs a dependable lamp that can survive transport and provide useful light without a wall outlet.',
    requirementIds: ['portable', 'runtime', 'durability', 'efficiency', 'control'],
    evaluate: properties => ({
      portable: properties.portable === true,
      runtime: properties.runtime >= 2,
      durability: properties.durability >= 2,
      efficiency: properties.efficiency >= 2 && properties.brightness >= 2,
      control: properties.control === true
    })
  },
  {
    id: 'expedition-signal-beacon',
    title: 'Expedition Signal Beacon',
    zone: '02 · Rescue communications',
    brief: 'Build a compact signal beacon that remains portable while producing a highly visible light output.',
    learningGoal: 'Resolve a design trade-off by prioritising visibility while maintaining portability and safe control.',
    story: 'A mapping team needs a visible marker for a fictional night-time training exercise. The beacon must be easy to carry, clearly visible and simple to operate.',
    requirementIds: ['portable', 'visibility', 'durability', 'control'],
    evaluate: properties => ({
      portable: properties.portable === true,
      visibility: properties.brightness >= 3,
      durability: properties.durability >= 2,
      control: properties.control === true
    })
  },
  {
    id: 'greenhouse-monitor',
    title: 'Greenhouse Night Monitor',
    zone: '03 · Sustainable systems lab',
    brief: 'Create a lightweight monitoring lamp that balances long runtime, efficient output and a transport-friendly enclosure.',
    learningGoal: 'Compare efficiency, energy capacity and mass as connected constraints in a small system.',
    story: 'A school greenhouse team wants a compact indicator lamp for evening observations. The brief favours efficient energy use and a light enclosure over maximum brightness.',
    requirementIds: ['portable', 'runtime', 'efficiency', 'lightweight', 'control'],
    evaluate: properties => ({
      portable: properties.portable === true,
      runtime: properties.runtime >= 2,
      efficiency: properties.efficiency >= 2,
      lightweight: properties.weight <= 4,
      control: properties.control === true
    })
  },
  {
    id: 'storm-ready-worklight',
    title: 'Storm-Ready Worklight',
    zone: '04 · Reliability workshop',
    brief: 'Deliver a robust portable worklight with useful runtime, protective housing, efficient illumination and safe control.',
    learningGoal: 'Integrate several constraints, identify compromises and defend a final design against a complete brief.',
    story: 'The final review asks your team to prepare a dependable worklight for a fictional school resilience drill. Every requirement must be met before the design is accepted.',
    requirementIds: ['portable', 'runtime', 'durability', 'efficiency', 'control'],
    evaluate: properties => ({
      portable: properties.portable === true,
      runtime: properties.runtime >= 2,
      durability: properties.durability >= 2,
      efficiency: properties.efficiency >= 2 && properties.brightness >= 2,
      control: properties.control === true
    })
  }
]);

const requirementLabels = {
  portable: 'Independent portable power',
  runtime: 'Useful operating time',
  durability: 'Protective housing',
  efficiency: 'Efficient illumination',
  control: 'Safe on/off control',
  visibility: 'High-visibility signal output',
  lightweight: 'Transport-friendly mass'
};

export function getForgeCampaign() {
  const componentGroups = getLampParts();
  return {
    id: 'prototype-forge-campaign',
    title: 'Prototype Forge',
    subtitle: 'An engineering studio campaign: interpret briefs, build systems, test evidence and iterate.',
    missions: missions.map(mission => ({
      id: mission.id,
      title: mission.title,
      zone: mission.zone,
      brief: mission.brief,
      story: mission.story,
      learningGoal: mission.learningGoal,
      requirements: mission.requirementIds.map(id => ({ id, label: requirementLabels[id] }))
    })),
    componentGroups,
    availableComponents: Object.values(componentGroups).reduce((total, items) => total + items.length, 0)
  };
}

export function evaluateForgeMission(missionId, selection) {
  const mission = missions.find(item => item.id === missionId);
  if (!mission) return { status: 'invalid_mission', score: 0, passedCount: 0, requirements: [], outcome: 'revision_needed' };
  const base = evaluateLampPrototype(selection);
  if (base.status !== 'evaluated') return { ...base, missionId, outcome: 'revision_needed' };
  const parts = getLampParts();
  const propertiesByPart = {
    battery: {
      'compact-cell': { portable: true, runtime: 3, weight: 2 },
      'basic-cell': { portable: true, runtime: 1, weight: 1 },
      'mains-adapter': { portable: false, runtime: 3, weight: 1 },
      'high-density-cell': { portable: true, runtime: 3, weight: 2 }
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
  const selectedProperties = Object.entries(selection).map(([group, id]) => propertiesByPart[group][id]);
  const properties = Object.assign({}, ...selectedProperties);
  properties.weight = selectedProperties.reduce((total, item) => total + (Number.isFinite(item.weight) ? item.weight : 0), 0);
  const evaluated = mission.evaluate(properties);
  const requirements = mission.requirementIds.map(id => ({
    id,
    label: requirementLabels[id],
    passed: evaluated[id],
    explanation: evaluated[id]
      ? requirementLabels[id] + ' meets the target for this brief.'
      : id === 'visibility'
        ? 'Select a higher-output light source; this brief prioritises visibility.'
        : id === 'lightweight'
          ? 'Reduce the combined mass by choosing a lighter housing or power source.'
          : id === 'runtime'
            ? 'Choose a power source with more useful operating time.'
            : id === 'durability'
              ? 'Choose a more protective housing.'
              : id === 'efficiency'
                ? 'Balance useful illumination against energy demand.'
                : id === 'portable'
                  ? 'Replace the mains-only source with an independent power option.'
                  : 'Choose a protected on/off control.'
  }));
  const passedCount = requirements.filter(item => item.passed).length;
  const score = Math.round(passedCount / requirements.length * 100);
  return {
    status: 'evaluated',
    missionId,
    score,
    passedCount,
    requirements,
    outcome: passedCount === requirements.length ? 'meets_brief' : 'revision_needed',
    nextStep: passedCount === requirements.length
      ? 'Explain which evidence shows that each design constraint is satisfied.'
      : 'Revise the components connected to the failed requirements, then run the test bench again.'
  };
}

export function createForgeProgress() {
  return { version: 1, activeMissionId: missions[0].id, completedMissionIds: [], attempts: 0 };
}

export function advanceForgeProgress(progress, result) {
  const valid = progress && progress.version === 1 && Array.isArray(progress.completedMissionIds) &&
    Number.isSafeInteger(progress.attempts) && progress.attempts >= 0 &&
    missions.some(item => item.id === progress.activeMissionId);
  if (!valid || !result || typeof result !== 'object') return { status: 'invalid_state', progress };
  if (progress.completedMissionIds.includes(result.missionId)) return { status: 'already_completed', progress };
  if (result.missionId !== progress.activeMissionId) return { status: 'mission_locked', progress };
  if (!result.selection || typeof result.selection !== 'object' || Array.isArray(result.selection)) {
    return { status: 'invalid_evidence', progress };
  }
  const verified = evaluateForgeMission(result.missionId, result.selection);
  if (verified.status !== 'evaluated' || verified.outcome !== 'meets_brief') {
    return {
      status: 'mission_not_passed',
      verification: verified,
      progress: { ...progress, attempts: progress.attempts + 1 }
    };
  }
  const index = missions.findIndex(item => item.id === progress.activeMissionId);
  const completedMissionIds = [...progress.completedMissionIds, result.missionId];
  const next = missions[index + 1];
  return {
    status: 'advanced',
    verification: verified,
    progress: {
      ...progress,
      completedMissionIds,
      activeMissionId: next?.id ?? null,
      attempts: progress.attempts + 1
    },
    campaignComplete: completedMissionIds.length === missions.length
  };
}

export function restoreForgeProgress(raw) {
  const initial = createForgeProgress();
  if (!raw || typeof raw !== 'object' || raw.version !== 1 || !Array.isArray(raw.completedMissionIds)) return initial;
  const allowed = new Set(missions.map(item => item.id));
  const completed = new Set(raw.completedMissionIds.filter(id => allowed.has(id)));
  const completedMissionIds = [];
  for (const mission of missions) {
    if (!completed.has(mission.id)) break;
    completedMissionIds.push(mission.id);
  }
  const activeMissionId = missions[completedMissionIds.length]?.id ?? null;
  return {
    version: 1,
    activeMissionId,
    completedMissionIds,
    attempts: Number.isSafeInteger(raw.attempts) && raw.attempts >= 0 ? raw.attempts : 0
  };
}
