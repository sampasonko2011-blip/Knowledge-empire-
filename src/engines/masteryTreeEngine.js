import { humanKnowledgeDomains, validateHumanKnowledgeTaxonomy } from '../data/humanKnowledgeTaxonomy.js';
import { evaluateConceptMastery } from './masteryOrchestrator.js';

export const MASTERY_LADDER = Object.freeze([
  { id: 'foundation', label: 'Fondations' },
  { id: 'competence', label: 'Compétence' },
  { id: 'application', label: 'Application' },
  { id: 'advanced', label: 'Avancé' },
  { id: 'integration', label: 'Intégration' },
  { id: 'creation', label: 'Création' },
  { id: 'simulation', label: 'Simulation' },
  { id: 'independent-capability', label: 'Capacité indépendante' },
  { id: 'frontier', label: 'Frontières' }
]);

const PROFESSIONAL_DOMAINS = new Set(['medicine-health', 'veterinary-one-health', 'law-governance']);

export function getMasteryLadder() {
  return MASTERY_LADDER.map((stage) => ({ ...stage }));
}

export function validateCognitiveProfile(profile) {
  if (profile == null) return { status: 'not_assessed', profile: {} };
  if (typeof profile !== 'object' || !profile.dimensions || typeof profile.dimensions !== 'object') {
    return { status: 'invalid_profile', profile: {} };
  }
  const dimensions = {};
  for (const [key, value] of Object.entries(profile.dimensions)) {
    if (!value || !Number.isFinite(value.score) || value.score < 0 || value.score > 1 ||
        !Number.isFinite(value.confidence) || value.confidence < 0 || value.confidence > 1) {
      return { status: 'invalid_profile', profile: {} };
    }
    dimensions[key] = { score: value.score, confidence: value.confidence };
    if (Number.isInteger(value.sampleCount) && value.sampleCount > 0) dimensions[key].sampleCount = value.sampleCount;
  }
  if (profile.status !== 'assessed') return { status: 'not_assessed', profile: {} };
  return { status: 'valid', profile: { status: 'assessed', dimensions } };
}

export function buildUniversalMasteryTree() {
  const validation = validateHumanKnowledgeTaxonomy();
  if (validation.errors.length) return { status: 'invalid_taxonomy', errors: validation.errors, source: 'human_knowledge_taxonomy', domains: [] };
  return {
    status: 'available',
    source: 'human_knowledge_taxonomy',
    version: 'universal-mastery-tree-v1',
    coverageBoundary: 'Extensible curated taxonomy; not a claim that every human concept has been catalogued.',
    domains: humanKnowledgeDomains.map((domain) => ({
      id: domain.id,
      name: domain.name,
      description: domain.description,
      fields: domain.fields.map((field) => ({
        id: field.id,
        name: field.name,
        subfields: [...field.subfields]
      })),
      sectors: [...domain.sectors],
      pathway: domain.pathway.map((step) => ({
        ...step,
        prerequisites: [...step.prerequisites]
      })),
      qualificationBoundary: PROFESSIONAL_DOMAINS.has(domain.id)
        ? 'education_is_not_professional_licensure' : 'educational_pathway_only',
      formalQualificationRequirement: PROFESSIONAL_DOMAINS.has(domain.id)
        ? 'formal_accredited_training_and_licensure_required' : null
    })),
    academyLinks: [
      { academyId: 'anglais-a', domainIds: ['language-communication'] },
      { academyId: 'arts-plastiques', domainIds: ['arts-creative-domains'] },
      { academyId: 'civics', domainIds: ['law-governance', 'history-politics-civilization'] },
      { academyId: 'economie', domainIds: ['finance-economics', 'quantitative-intelligence'] },
      { academyId: 'espagnol', domainIds: ['language-communication'] },
      { academyId: 'geopolitics-ir', domainIds: ['history-politics-civilization', 'geography-environment-navigation'] },
      { academyId: 'hg-anglais', domainIds: ['history-politics-civilization', 'geography-environment-navigation', 'language-communication'] },
      { academyId: 'histoire-geographie', domainIds: ['history-politics-civilization', 'geography-environment-navigation'] },
      { academyId: 'informatique', domainIds: ['computing-ai-cybersecurity'] },
      { academyId: 'mathematiques', domainIds: ['quantitative-intelligence'] },
      { academyId: 'maths-anglais', domainIds: ['quantitative-intelligence', 'language-communication'] },
      { academyId: 'musique', domainIds: ['arts-creative-domains'] },
      { academyId: 'physique-chimie', domainIds: ['natural-sciences', 'quantitative-intelligence'] },
      { academyId: 'svt', domainIds: ['natural-sciences'] },
      { academyId: 'technologie', domainIds: ['engineering-technology', 'computing-ai-cybersecurity'] },
      { academyId: 'voltaire', domainIds: ['language-communication'] }
    ]
  };
}

function resolveTarget(targetNodeId) {
  if (typeof targetNodeId !== 'string') return null;
  const separator = targetNodeId.includes(':') ? ':' : '/';
  const [domainId, fieldId] = targetNodeId.split(separator);
  const domainAliases = { mathematics: 'quantitative-intelligence' };
  const resolvedDomainId = domainAliases[domainId] ?? domainId;
  const domain = humanKnowledgeDomains.find((item) => item.id === resolvedDomainId);
  if (!domain) return null;
  const fieldAliases = { algebra: 'mathematics' };
  const resolvedFieldId = fieldAliases[fieldId] ?? fieldId;
  const field = domain.fields.find((item) => item.id === resolvedFieldId);
  if (!field) return null;
  return { domain, field };
}

function proofForStage(evidence) {
  return evaluateConceptMastery({
    conceptId: 'mastery-stage',
    ...(evidence && typeof evidence === 'object' ? evidence : {})
  });
}

export function buildPersonalizedMasteryPath({
  targetNodeId,
  evidenceByStage = {},
  cognitiveProfile = null
} = {}) {
  const target = resolveTarget(targetNodeId);
  if (!target) return { status: 'invalid_target', nextStageId: null, canonicalStageIds: getMasteryLadder().map((stage) => stage.id) };

  const masteredStageIds = [];
  const missingEvidence = {};
  for (const stage of MASTERY_LADDER) {
    const proof = proofForStage(evidenceByStage?.[stage.id]);
    missingEvidence[stage.id] = [...proof.missingEvidence];
    if (proof.mastered) masteredStageIds.push(stage.id);
  }
  const mastered = new Set(masteredStageIds);
  const next = MASTERY_LADDER.find((stage) => !mastered.has(stage.id));
  const profile = validateCognitiveProfile(cognitiveProfile);
  const recommendedSupports = [];
  if (profile.status === 'valid') {
    const dimensions = profile.profile.dimensions;
    for (const [dimension, measurement] of Object.entries(dimensions)) {
      if (measurement.score < 0.75 && measurement.confidence >= 0.7) {
        if (dimension === 'workingMemory') recommendedSupports.push('externalize_intermediate_steps');
        if (dimension === 'quantitativeReasoning') recommendedSupports.push('use_stepwise_quantitative_models');
        if (dimension === 'visualSpatial') recommendedSupports.push('use_visual_representations');
      }
      if (dimension === 'verbalReasoning' && measurement.score >= 0.85 && measurement.confidence >= 0.7) {
        recommendedSupports.push('use_precise_verbal_explanations');
      }
    }
  }
  return {
    status: 'pathway_available',
    targetNodeId,
    domainId: target.domain.id,
    fieldId: target.field.id,
    nextStageId: next?.id ?? null,
    masteredStageIds,
    missingEvidence,
    canonicalStageIds: getMasteryLadder().map((stage) => stage.id),
    recommendedSupports: [...new Set(recommendedSupports)],
    cognitiveProfileStatus: profile.status,
    pathwayOrderChanged: false,
    qualificationBoundary: PROFESSIONAL_DOMAINS.has(target.domain.id)
      ? 'formal_accredited_training_and_licensure_required' : 'educational_pathway_only'
  };
}
