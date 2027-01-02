import { academies } from '../data/academies.js';
import { flagshipGamePortfolio } from './flagshipGamePortfolio.js';

export const REQUIRED_FLAGSHIP_QUALITY_DIMENSIONS = Object.freeze([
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

const createUnprovenDimension = () => Object.freeze({
  status: 'UNPROVEN',
  score: null,
  evidence: Object.freeze([])
});

const createRecord = game => Object.freeze({
  academyId: game.academyId,
  flagshipId: game.id,
  title: game.title,
  status: 'UNPROVEN',
  validatedDimensions: 0,
  requiredDimensions: REQUIRED_FLAGSHIP_QUALITY_DIMENSIONS.length,
  dimensions: Object.freeze(Object.fromEntries(
    REQUIRED_FLAGSHIP_QUALITY_DIMENSIONS.map(key => [key, createUnprovenDimension()])
  ))
});

export const flagshipQualityLedger = Object.freeze(
  flagshipGamePortfolio.map(createRecord)
);

export function getFlagshipQualityRecord(flagshipId) {
  return flagshipQualityLedger.find(record => record.flagshipId === flagshipId) ?? null;
}

export function validateFlagshipQualityLedger(ledger = flagshipQualityLedger) {
  const errors = [];
  if (!Array.isArray(ledger)) return ['ledger_must_be_array'];
  const expected = new Map(flagshipGamePortfolio.map(game => [game.id, game.academyId]));
  const seen = new Set();

  for (const record of ledger) {
    if (!record || typeof record.flagshipId !== 'string' || !expected.has(record.flagshipId)) {
      errors.push('unknown_flagship:' + (record?.flagshipId ?? 'missing'));
      continue;
    }
    if (seen.has(record.flagshipId)) errors.push('duplicate_flagship:' + record.flagshipId);
    seen.add(record.flagshipId);
    if (record.academyId !== expected.get(record.flagshipId)) {
      errors.push('academy_mismatch:' + record.flagshipId);
    }
    const dimensions = record.dimensions;
    if (!dimensions || typeof dimensions !== 'object') {
      errors.push('missing_dimensions:' + record.flagshipId);
      continue;
    }
    for (const key of REQUIRED_FLAGSHIP_QUALITY_DIMENSIONS) {
      const dimension = dimensions[key];
      if (!dimension || dimension.status !== 'UNPROVEN' || dimension.score !== null ||
          !Array.isArray(dimension.evidence) || dimension.evidence.length !== 0) {
        errors.push('unverified_baseline_must_not_claim_evidence:' + record.flagshipId + ':' + key);
      }
    }
  }

  for (const flagshipId of expected.keys()) {
    if (!seen.has(flagshipId)) errors.push('missing_flagship:' + flagshipId);
  }
  return errors;
}
