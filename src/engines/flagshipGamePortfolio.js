import { academies } from '../data/academies.js';
import { academyFlagshipDesigns } from './gameDesignRegistry.js';

const REQUIRED_DIMENSIONS = Object.freeze([
  'disciplinaryAuthenticity',
  'coreLoop',
  'playerAgency',
  'mechanicalDepth',
  'missionDesign',
  'feedback',
  'progressionReplayability',
  'accessibility',
  'responsiveInputs',
  'reliabilitySaveResume',
  'performancePolish',
  'evidenceIntegrity'
]);

const EXPERIENCE_BY_ACADEMY = Object.freeze({
  'anglais-a': { id: 'listening-detective', title: 'Listening Detective', coreSkill: 'Listening comprehension and evidence-based English communication', coreLoop: 'Listen → locate evidence → infer meaning → respond → review feedback.' },
  'arts-plastiques': { id: 'composition-lab', title: 'Composition Lab', coreSkill: 'Visual composition and artistic intention', coreLoop: 'Observe → compose → manipulate visual elements → critique → revise.' },
  civics: { id: 'institution-mapper', title: 'Institution Mapper', coreSkill: 'Institutions, rights and civic reasoning', coreLoop: 'Inspect a civic case → map actors and powers → test a decision → justify consequences.' },
  economie: { id: 'market-equilibrium', title: 'Market Equilibrium', coreSkill: 'Economic models, incentives and market dynamics', coreLoop: 'Change a market variable → observe system response → compare models → explain trade-offs.' },
  espagnol: { id: 'conversation-route', title: 'Conversation Route', coreSkill: 'Spanish comprehension and contextual conversation', coreLoop: 'Interpret a situation → choose language → interact → receive contextual feedback → retry.' },
  'geopolitics-ir': { id: 'source-intelligence', title: 'Source Intelligence', coreSkill: 'Geopolitical source analysis and strategic reasoning', coreLoop: 'Inspect sources → assess reliability → map actors → compare scenarios → justify a forecast.' },
  'hg-anglais': { id: 'map-narrator', title: 'Map Narrator', coreSkill: 'Geographical and historical reasoning in English', coreLoop: 'Read a map or source → identify spatial or temporal evidence → narrate → challenge an inference.' },
  'histoire-geographie': { id: 'time-architect', title: 'Time Architect', coreSkill: 'Historical chronology, causality and spatial reasoning', coreLoop: 'Investigate sources → build a timeline or map → test causality → defend an interpretation.' },
  informatique: { id: 'hardware-diagnostic-lab', title: 'Hardware Diagnostic Lab', coreSkill: 'Computer architecture, motherboard, VRM, memory, GPU and hardware diagnostics', coreLoop: 'Inspect a virtual system → trace dependencies → test hypotheses → diagnose → verify compatibility.' },
  mathematiques: { id: 'function-lab', title: 'Function Lab', coreSkill: 'Mathematical modelling and functional reasoning', coreLoop: 'Manipulate a model → inspect representations → predict outcomes → test → explain.' },
  'maths-anglais': { id: 'equation-expedition', title: 'Equation Expedition', coreSkill: 'Mathematical modelling and reasoning in English', coreLoop: 'Interpret a brief → model quantities → solve → justify the model in English → transfer.' },
  musique: { id: 'rhythm-engine', title: 'Rhythm Engine', coreSkill: 'Rhythm, listening, performance and musical structure', coreLoop: 'Listen → construct or perform a pattern → receive timing feedback → vary → perform again.' },
  'physique-chimie': { id: 'motion-pilot', title: 'Motion Pilot', coreSkill: 'Physical modelling, measurement and experimental reasoning', coreLoop: 'Set variables → run a simulation → measure → compare prediction → refine the model.' },
  svt: { id: 'ecosystem-balance', title: 'Ecosystem Balance', coreSkill: 'Living systems, ecosystems and evidence-based scientific reasoning', coreLoop: 'Manipulate a system variable → observe interactions → predict → test → explain system balance.' },
  technologie: { id: 'prototype-forge', title: 'Prototype Forge', coreSkill: 'Technical design, prototyping, testing and reliability', coreLoop: 'Define requirements → assemble a virtual prototype → test → inspect failures → iterate.' },
  voltaire: { id: 'atelier-des-mots', title: 'Atelier des Mots', coreSkill: 'French language, grammar, editing and rhetoric', coreLoop: 'Analyse a text → edit or compose → inspect language feedback → revise → publish.' }
});

const canonicalIdFor = academyId => EXPERIENCE_BY_ACADEMY[academyId]?.id ?? null;

function buildPortfolio(designs, academyList) {
  return academyList.map(academy => {
    const design = designs.find(item => item.academyId === academy.id);
    const experience = EXPERIENCE_BY_ACADEMY[academy.id];
    const flagship = design?.games?.[0];
    if (!design || !flagship || !experience) return null;

    return {
      id: experience.id,
      academyId: academy.id,
      title: experience.title,
      experienceId: experience.id,
      coreSkill: experience.coreSkill,
      coreLoop: experience.coreLoop,
      simulation: design.simulation,
      primaryBlueprintId: flagship.primaryBlueprintId,
      modes: flagship.modes.map(blueprint => ({
        id: blueprint.id,
        legacyBlueprintId: blueprint.legacyId ?? blueprint.id,
        title: blueprint.title,
        coreSkill: blueprint.coreSkill,
        mechanic: blueprint.mechanic,
        winCondition: blueprint.winCondition,
        feedback: blueprint.feedback,
        progression: blueprint.progression,
        modeType: blueprint.modeType
      }))
    };
  }).filter(Boolean);
}

export const flagshipGamePortfolio = Object.freeze(
  buildPortfolio(academyFlagshipDesigns, academies).map(game => Object.freeze({
    ...game,
    modes: Object.freeze(game.modes.map(mode => Object.freeze(mode)))
  }))
);

export function getAcademyFlagship(academyId) {
  return flagshipGamePortfolio.find(game => game.academyId === academyId) ?? null;
}

export function getFlagshipMode(academyId, modeId) {
  const game = getAcademyFlagship(academyId);
  return game?.modes.find(mode => mode.id === modeId) ?? null;
}

export function validateFlagshipPortfolio(portfolio = flagshipGamePortfolio, academyList = academies) {
  const errors = [];
  if (!Array.isArray(portfolio)) return { errors: ['portfolio_must_be_array'] };
  const expected = new Set(academyList.map(academy => academy.id));
  const seenAcademies = new Set();
  const seenFlagshipIds = new Set();
  const seenModeIds = new Set();

  for (const game of portfolio) {
    if (!game || !expected.has(game.academyId)) {
      errors.push('unknown_academy');
      continue;
    }
    if (seenAcademies.has(game.academyId)) errors.push('duplicate_academy:' + game.academyId);
    seenAcademies.add(game.academyId);

    if (typeof game.id !== 'string' || !game.id.trim()) errors.push('missing_flagship_id:' + game.academyId);
    else if (seenFlagshipIds.has(game.id)) errors.push('duplicate_flagship_id:' + game.id);
    else seenFlagshipIds.add(game.id);

    for (const field of ['title', 'experienceId', 'coreSkill', 'coreLoop']) {
      if (typeof game[field] !== 'string' || !game[field].trim()) errors.push('missing_' + field + ':' + game.academyId);
    }
    if (!Array.isArray(game.modes) || game.modes.length < 2) {
      errors.push('insufficient_modes:' + game.academyId);
      continue;
    }
    const localModes = new Set();
    for (const mode of game.modes) {
      if (!mode || typeof mode.id !== 'string' || !mode.id.trim()) {
        errors.push('missing_mode_id:' + game.academyId);
        continue;
      }
      if (localModes.has(mode.id) || seenModeIds.has(mode.id)) errors.push('duplicate_mode_id:' + mode.id);
      localModes.add(mode.id);
      seenModeIds.add(mode.id);
      if (mode.legacyBlueprintId !== mode.id) errors.push('legacy_mode_id_mismatch:' + mode.id);
    }
  }

  for (const academyId of expected) {
    if (!seenAcademies.has(academyId)) errors.push('missing_academy:' + academyId);
  }
  if (portfolio.length !== expected.size) errors.push('flagship_count_must_match_academy_count');
  return { errors };
}

export function evaluateFlagshipQuality(assessment = {}) {
  const dimensions = assessment?.dimensions && typeof assessment.dimensions === 'object'
    ? assessment.dimensions
    : {};
  const failedDimensions = [];
  let validatedDimensions = 0;

  for (const key of REQUIRED_DIMENSIONS) {
    const item = dimensions[key];
    const score = item?.score;
    const evidence = Array.isArray(item?.evidence) ? item.evidence : [];
    const hasEvidence = evidence.some(entry =>
      entry && typeof entry.reference === 'string' && entry.reference.trim() &&
      typeof entry.method === 'string' && entry.method.trim() &&
      typeof entry.type === 'string' && entry.type.trim()
    );
    if (Number.isInteger(score) && score >= 0 && score <= 4 && hasEvidence) {
      validatedDimensions += 1;
      if (score < 3) failedDimensions.push(key);
    }
  }

  const status = failedDimensions.length
    ? 'REJECTED'
    : validatedDimensions === REQUIRED_DIMENSIONS.length
      ? 'VALIDATED'
      : 'UNPROVEN';

  return {
    status,
    validatedDimensions,
    requiredDimensions: REQUIRED_DIMENSIONS.length,
    failedDimensions
  };
}
