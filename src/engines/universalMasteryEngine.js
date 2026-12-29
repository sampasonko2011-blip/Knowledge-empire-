import { humanKnowledgeDomains, validateHumanKnowledgeTaxonomy, createStableSubfieldId } from '../data/humanKnowledgeTaxonomy.js';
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

const ACADEMY_DOMAIN_LINKS = {
  'anglais-a': ['language-communication'], 'arts-plastiques': ['arts-creative-domains'],
  civics: ['law-governance', 'history-politics-civilization'], economie: ['finance-economics', 'quantitative-intelligence'],
  espagnol: ['language-communication'], 'geopolitics-ir': ['history-politics-civilization', 'geography-environment-navigation'],
  'hg-anglais': ['history-politics-civilization', 'geography-environment-navigation', 'language-communication'],
  'histoire-geographie': ['history-politics-civilization', 'geography-environment-navigation'],
  informatique: ['computing-ai-cybersecurity'], mathematiques: ['quantitative-intelligence'],
  'maths-anglais': ['quantitative-intelligence', 'language-communication'], musique: ['arts-creative-domains'],
  'physique-chimie': ['natural-sciences', 'quantitative-intelligence'], svt: ['natural-sciences'],
  technologie: ['engineering-technology', 'computing-ai-cybersecurity'], voltaire: ['language-communication']
};
const PROFESSIONAL = new Set(['medicine-health', 'veterinary-one-health', 'law-governance']);

function buildTree() {
  const validation = validateHumanKnowledgeTaxonomy();
  if (validation.errors.length) return { status: 'invalid_taxonomy', errors: validation.errors, roots: [], nodes: [] };
  const nodes = [];
  const roots = [];
  for (const domain of humanKnowledgeDomains) {
    const root = { id: domain.id, type: 'domain', domainId: domain.id, title: domain.name, description: domain.description, qualificationBoundary: PROFESSIONAL.has(domain.id) ? 'education_is_not_professional_licensure' : 'educational_pathway_only', childIds: [] };
    roots.push(root); nodes.push(root);
    for (const field of domain.fields) {
      const fid = domain.id + '/' + field.id;
      const fn = { id: fid, type: 'field', domainId: domain.id, title: field.name, parentId: domain.id, childIds: [], qualificationBoundary: root.qualificationBoundary };
      root.childIds.push(fid); nodes.push(fn);
      const used = new Set();
      for (const sub of field.subfields) {
        const subfieldName = typeof sub === 'string' ? sub : sub.name;
        const stableSubfieldId = typeof sub === 'string'
          ? createStableSubfieldId(field.id, sub)
          : sub.id;
        let sid = fid + '/' + stableSubfieldId, n = 2;
        while (used.has(sid)) sid = fid + '/' + stableSubfieldId + '-' + n++;
        used.add(sid); fn.childIds.push(sid);
        nodes.push({ id: sid, type: 'subfield', domainId: domain.id, title: subfieldName, parentId: fid, childIds: [], qualificationBoundary: root.qualificationBoundary });
      }
    }
    for (const step of domain.pathway) nodes.push({ id: domain.id + '/pathway/' + step.id, type: 'mastery-step', domainId: domain.id, title: step.title, prerequisites: [...step.prerequisites], parentId: domain.id, qualificationBoundary: root.qualificationBoundary });
  }
  return {
    status: 'available', version: 'universal-mastery-tree-v1', scope: 'expanding-curated-knowledge-map',
    roots, nodes,
    academyLinks: academies.map((a) => ({ academyId: a.id, academyName: a.name, domainIds: [...(ACADEMY_DOMAIN_LINKS[a.id] ?? [])], pathwayPreserved: true })),
    progressionLadder: UNIVERSAL_PROGRESSION_LADDER.map((s) => ({ ...s })),
    coverageBoundary: 'Extensible curated knowledge map; not a claim that every human concept has been catalogued.'
  };
}
let cached;
export function buildUniversalMasteryTree() {
  if (!cached) cached = buildTree();
  return { ...cached, roots: cached.roots.map((n) => ({ ...n, childIds: [...n.childIds] })), nodes: cached.nodes.map((n) => ({ ...n, ...(n.childIds ? { childIds: [...n.childIds] } : {}), ...(n.prerequisites ? { prerequisites: [...n.prerequisites] } : {}) })), academyLinks: cached.academyLinks.map((n) => ({ ...n, domainIds: [...n.domainIds] })), progressionLadder: cached.progressionLadder.map((n) => ({ ...n })) };
}
export function getUniversalMasteryNode(tree, id) {
  const node = tree?.nodes?.find((n) => n.id === id);
  return node ? { ...node, ...(node.childIds ? { childIds: [...node.childIds] } : {}) } : null;
}
function reliable(m) { return m && Number.isFinite(m.score) && m.score >= 0 && m.score <= 1 && Number.isFinite(m.confidence) && m.confidence >= 0.7 && Number.isInteger(m.sampleCount) && m.sampleCount >= 5; }
function proven(e) { return e?.completed === true && e?.independent === true && Number.isFinite(e.score) && e.score >= 0.8 && e.score <= 1; }
function support(profile) {
  const entries = Object.entries(profile ?? {}).filter(([,m]) => reliable(m)).sort((a,b) => a[1].score-b[1].score);
  const weakest = entries[0];
  return weakest && weakest[1].score < 0.8
    ? { primaryFocus: weakest[0], measurementStatus: 'reliable_measurements_available', sampleCount: weakest[1].sampleCount, confidence: weakest[1].confidence, prerequisiteOrderChanged: false }
    : { primaryFocus: null, measurementStatus: 'insufficient_evidence', prerequisiteOrderChanged: false };
}
export function buildAdaptiveMasteryPlan({ domainId, masteryEvidence = {}, claimedCompletedStepIds = [], cognitiveProfile = {} } = {}) {
  const domain = humanKnowledgeDomains.find((d) => d.id === domainId);
  if (!domain) return { status: 'domain_unavailable', nextStepId: null, remainingStepIds: [] };
  const completed = domain.pathway.filter((s) => proven(masteryEvidence?.[s.id])).map((s) => s.id);
  const done = new Set(completed);
  const remaining = domain.pathway.filter((s) => !done.has(s.id));
  const next = remaining.find((s) => s.prerequisites.every((p) => done.has(p))) ?? null;
  return { status: 'plan_available', domainId, completedStepIds: completed, remainingStepIds: remaining.map((s) => s.id), nextStepId: next?.id ?? null, nextStepTitle: next?.title ?? null, claimedCompletionIgnored: (Array.isArray(claimedCompletedStepIds) ? claimedCompletedStepIds : []).filter((id) => !done.has(id)), learningSupport: support(cognitiveProfile), evidenceBoundary: 'Mastery steps are separate from concept exam, independent application and delayed retention evidence.' };
}
