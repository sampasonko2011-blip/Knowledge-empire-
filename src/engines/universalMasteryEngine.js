import { humanKnowledgeDomains, validateHumanKnowledgeTaxonomy } from '../data/humanKnowledgeTaxonomy.js';
import { academies } from '../data/academies.js';

export const UNIVERSAL_PROGRESSION_LADDER = Object.freeze([
  { id: 'foundation', label: 'Fondations' },
  { id: 'competence', label: 'Compétence' },
  { id: 'application', label: 'Application' },
  { id: 'advanced', label: 'Avancé' },
  { id: 'integration', label: 'Intégration' },
  { id: 'creation', label: 'Création' },
  { id: 'simulation', label: 'Simulation' },
  { id: 'independent-capability', label: 'Capacité indépendante' },
  { id: 'frontier', label: 'Frontières de la discipline' }
]);

const ACADEMY_DOMAIN_LINKS = Object.freeze({
  'anglais-a': ['language-communication'],
  'arts-plastiques': ['arts-creative-domains'],
  civics: ['law-governance', 'history-politics-civilization'],
  economie: ['finance-economics', 'quantitative-intelligence'],
  espagnol: ['language-communication'],
  'geopolitics-ir': ['history-politics-civilization', 'geography-environment-navigation'],
  'hg-anglais': ['history-politics-civilization', 'geography-environment-navigation', 'language-communication'],
  'histoire-geographie': ['history-politics-civilization', 'geography-environment-navigation'],
  informatique: ['computing-ai-cybersecurity'],
  mathematiques: ['quantitative-intelligence'],
  'maths-anglais': ['quantitative-intelligence', 'language-communication'],
  musique: ['arts-creative-domains'],
  'physique-chimie': ['natural-sciences', 'quantitative-intelligence'],
  svt: ['natural-sciences'],
  technologie: ['engineering-technology', 'computing-ai-cybersecurity'],
  voltaire: ['language-communication']
});

const PROFESSIONAL_DOMAINS = new Set(['medicine-health', 'veterinary-one-health', 'law-governance']);

function slugify(value) {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function makeTree() {
  const errors = validateHumanKnowledgeTaxonomy();
  if (errors.errors.length) return { status: 'invalid_taxonomy', errors: errors.errors, roots: [], nodes: [] };

  const nodes = [];
  const roots = [];
  for (const domain of humanKnowledgeDomains) {
    const root = {
      id: domain.id,
      type: 'domain',
      domainId: domain.id,
      title: domain.name,
      description: domain.description,
      qualificationBoundary: PROFESSIONAL_DOMAINS.has(domain.id)
        ? 'education_is_not_professional_licensure' : null,
      childIds: []
    };
    roots.push(root);
    nodes.push(root);

    for (const field of domain.fields) {
      const fieldId = domain.id + '/' + field.id;
      const fieldNode = {
        id: fieldId,
        type: 'field',
        domainId: domain.id,
        title: field.name,
        parentId: domain.id,
        childIds: [],
        qualificationBoundary: PROFESSIONAL_DOMAINS.has(domain.id)
          ? 'education_is_not_professional_licensure' : null
      };
      root.childIds.push(fieldId);
      nodes.push(fieldNode);

      const usedSubfieldIds = new Set();
      for (const subfield of field.subfields) {
        const suffix = slugify(subfield);
        let subfieldId = fieldId + '/' + suffix;
        let disambiguator = 2;
        while (usedSubfieldIds.has(subfieldId)) {
          subfieldId = fieldId + '/' + suffix + '-' + disambiguator++;
        }
        usedSubfieldIds.add(subfieldId);
        fieldNode.childIds.push(subfieldId);
        nodes.push({
          id: subfieldId,
          type: 'subfield',
          domainId: domain.id,
          title: subfield,
          parentId: fieldId,
          childIds: [],
          qualificationBoundary: PROFESSIONAL_DOMAINS.has(domain.id)
            ? 'education_is_not_professional_licensure' : null
        });
      }
    }

    for (const step of domain.pathway) {
      nodes.push({
        id: domain.id + '/pathway/' + step.id,
        type: 'mastery-step',
        domainId: domain.id,
        title: step.title,
        prerequisites: [...step.prerequisites],
        parentId: domain.id
      });
    }
  }

  const academyLinks = academies.map((academy) => ({
    academyId: academy.id,
    academyName: academy.name,
    domainIds: [...(ACADEMY_DOMAIN_LINKS[academy.id] ?? [])],
    pathwayPreserved: true
  }));

  return {
    status: 'available',
    version: 'universal-mastery-tree-v1',
    scope: 'expanding-curated-knowledge-map',
    roots,
    nodes,
    academyLinks,
    progressionLadder: UNIVERSAL_PROGRESSION_LADDER.map((item) => ({ ...item })),
    coverageBoundary: 'This is an extensible structured map, not a claim that every human concept has already been catalogued.'
  };
}

let cachedTree;
export function buildUniversalMasteryTree() {
  if (!cachedTree) cachedTree = makeTree();
  return {
    ...cachedTree,
    roots: cachedTree.roots.map((node) => ({ ...node, childIds: [...node.childIds] })),
    nodes: cachedTree.nodes.map((node) => ({
      ...node,
      ...(node.childIds ? { childIds: [...node.childIds] } : {}),
      ...(node.prerequisites ? { prerequisites: [...node.prerequisites] } : {})
    })),
    academyLinks: cachedTree.academyLinks.map((item) => ({ ...item, domainIds: [...item.domainIds] })),
    progressionLadder: cachedTree.progressionLadder.map((item) => ({ ...item }))
  };
}

export function getUniversalMasteryNode(tree, nodeId) {
  if (!tree || !Array.isArray(tree.nodes) || typeof nodeId !== 'string') return null;
  const node = tree.nodes.find((item) => item.id === nodeId);
  if (!node) return null;
  return {
    ...node,
    ...(node.childIds ? { childIds: [...node.childIds] } : {}),
    ...(node.prerequisites ? { prerequisites: [...node.prerequisites] } : {})
  };
}

function isReliableCognitiveMeasurement(measurement) {
  return measurement && Number.isFinite(measurement.score) &&
    measurement.score >= 0 && measurement.score <= 1 &&
    Number.isFinite(measurement.confidence) && measurement.confidence >= 0.7 &&
    measurement.confidence <= 1 &&
    Number.isInteger(measurement.sampleCount) && measurement.sampleCount >= 5;
}

function selectLearningSupport(cognitiveProfile) {
  if (!cognitiveProfile || typeof cognitiveProfile !== 'object') {
    return { primaryFocus: null, measurementStatus: 'insufficient_evidence', prerequisiteOrderChanged: false };
  }
  const reliable = Object.entries(cognitiveProfile)
    .filter(([, measurement]) => isReliableCognitiveMeasurement(measurement))
    .sort((a, b) => a[1].score - b[1].score);
  if (!reliable.length) {
    return { primaryFocus: null, measurementStatus: 'insufficient_evidence', prerequisiteOrderChanged: false };
  }
  const [primaryFocus, measurement] = reliable[0];
  return {
    primaryFocus: measurement.score < 0.8 ? primaryFocus : null,
    measurementStatus: 'reliable_measurements_available',
    sampleCount: measurement.sampleCount,
    confidence: measurement.confidence,
    prerequisiteOrderChanged: false
  };
}

function isStepProven(evidence) {
  return evidence?.completed === true && evidence?.independent === true &&
    Number.isFinite(evidence.score) && evidence.score >= 0.8 && evidence.score <= 1;
}

export function buildAdaptiveMasteryPlan({
  domainId,
  masteryEvidence = {},
  claimedCompletedStepIds = [],
  cognitiveProfile = {}
} = {}) {
  const domain = humanKnowledgeDomains.find((item) => item.id === domainId);
  if (!domain) return { status: 'domain_unavailable', nextStepId: null, remainingStepIds: [] };

  const evidence = masteryEvidence && typeof masteryEvidence === 'object' ? masteryEvidence : {};
  const claimed = new Set(Array.isArray(claimedCompletedStepIds) ? claimedCompletedStepIds : []);
  const completed = domain.pathway
    .filter((step) => isStepProven(evidence[step.id]))
    .map((step) => step.id);
  const completedSet = new Set(completed);
  const remaining = domain.pathway.filter((step) => !completedSet.has(step.id));
  const next = remaining.find((step) => step.prerequisites.every((id) => completedSet.has(id))) ?? null;
  const ignored = [...claimed].filter((id) => !completedSet.has(id));
  const learningSupport = selectLearningSupport(cognitiveProfile);

  return {
    status: 'plan_available',
    domainId,
    completedStepIds: completed,
    remainingStepIds: remaining.map((step) => step.id),
    nextStepId: next?.id ?? null,
    nextStepTitle: next?.title ?? null,
    allStepsProven: remaining.length === 0,
    claimedCompletionIgnored: ignored,
    learningSupport,
    evidenceBoundary: 'Step evidence guides this pathway only; concept mastery still requires the separate exam, independent application and delayed-retention evidence gates.'
  };
}
