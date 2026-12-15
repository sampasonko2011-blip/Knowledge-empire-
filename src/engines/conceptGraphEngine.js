import { humanKnowledgeDomains, validateHumanKnowledgeTaxonomy } from '../data/humanKnowledgeTaxonomy.js';

const NODE_TYPES = new Set(['domain', 'field', 'concept']);
const CONCEPT_EVIDENCE = new Set(['taxonomy_candidate', 'curated', 'source_verified', 'lesson_authored', 'assessment_validated']);

export function validateConceptGraph(graph) {
  const errors = [];
  if (!graph || !Array.isArray(graph.nodes)) return { errors: ['nodes_must_be_array'] };
  const byId = new Map();
  for (const node of graph.nodes) {
    if (!node || typeof node.id !== 'string' || !node.id) {
      errors.push('missing_id');
      continue;
    }
    if (byId.has(node.id)) errors.push('duplicate_id:' + node.id);
    else byId.set(node.id, node);
    if (!NODE_TYPES.has(node.type)) errors.push('invalid_type:' + node.id);
    if (typeof node.title !== 'string' || !node.title.trim()) errors.push('missing_title:' + node.id);
    if (node.type === 'concept' && !CONCEPT_EVIDENCE.has(node.evidenceStatus)) errors.push('invalid_evidence_status:' + node.id);
    if (node.type !== 'domain' && node.parentId && typeof node.parentId !== 'string') errors.push('invalid_parent:' + node.id);
    if (node.type === 'concept' && !Array.isArray(node.prerequisiteIds)) errors.push('prerequisites_must_be_array:' + node.id);
  }
  for (const node of graph.nodes) {
    if (!node?.id) continue;
    if (node.parentId && !byId.has(node.parentId)) errors.push('missing_parent:' + node.id);
    for (const prerequisiteId of node.prerequisiteIds ?? []) {
      if (!byId.has(prerequisiteId)) errors.push('missing_prerequisite:' + node.id + ':' + prerequisiteId);
      if (prerequisiteId === node.id) errors.push('self_prerequisite:' + node.id);
    }
  }
  const visiting = new Set();
  const visited = new Set();
  let cycle = false;
  function visit(id) {
    if (visiting.has(id)) { cycle = true; return; }
    if (visited.has(id)) return;
    visiting.add(id);
    const node = byId.get(id);
    for (const prerequisiteId of node?.prerequisiteIds ?? []) {
      if (byId.has(prerequisiteId)) visit(prerequisiteId);
    }
    visiting.delete(id);
    visited.add(id);
  }
  for (const node of graph.nodes) if (node?.id) visit(node.id);
  if (cycle) errors.push('prerequisite_cycle');
  return { errors };
}

export function getConceptPrerequisiteChain(graph, conceptId) {
  const byId = new Map((graph?.nodes ?? []).map((node) => [node.id, node]));
  if (!byId.has(conceptId)) return [];
  const ordered = [];
  const visited = new Set();
  function visit(id) {
    if (visited.has(id)) return;
    visited.add(id);
    for (const prerequisiteId of byId.get(id)?.prerequisiteIds ?? []) visit(prerequisiteId);
    ordered.push(id);
  }
  visit(conceptId);
  return ordered;
}

function evidenceProvesMastery(evidence) {
  return evidence?.mastered === true &&
    evidence?.independent === true &&
    evidence?.delayedRetention === true &&
    Number.isFinite(evidence.score) && evidence.score >= 0.8 && evidence.score <= 1;
}

export function getReadyConcepts(graph, masteryEvidence = {}) {
  if (validateConceptGraph(graph).errors.length) return [];
  return graph.nodes
    .filter((node) => node.type === 'concept')
    .filter((node) => !(node.prerequisiteIds ?? []).some((id) => !evidenceProvesMastery(masteryEvidence[id])))
    .filter((node) => !evidenceProvesMastery(masteryEvidence[node.id]))
    .map((node) => node.id);
}

export function buildConceptGraphFromTaxonomy() {
  const validation = validateHumanKnowledgeTaxonomy();
  if (validation.errors.length) return { status: 'invalid_taxonomy', errors: validation.errors, nodes: [] };
  const nodes = [];
  for (const domain of humanKnowledgeDomains) {
    nodes.push({ id: domain.id, type: 'domain', title: domain.name });
    for (const field of domain.fields) {
      const fieldId = domain.id + '/' + field.id;
      nodes.push({ id: fieldId, type: 'field', title: field.name, parentId: domain.id });
      const seen = new Set();
      for (const label of field.subfields) {
        const slug = String(label).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        let id = fieldId + '/' + slug;
        let suffix = 2;
        while (seen.has(id)) id = fieldId + '/' + slug + '-' + suffix++;
        seen.add(id);
        nodes.push({
          id,
          type: 'concept',
          title: label,
          parentId: fieldId,
          prerequisiteIds: [],
          evidenceStatus: 'taxonomy_candidate'
        });
      }
    }
  }
  return {
    status: 'available',
    version: 'concept-graph-v1',
    nodes,
    validation: validateConceptGraph({ nodes }),
    coverageBoundary: 'Nodes are taxonomy candidates, not yet authored lessons, source-verified explanations or assessment-validated concepts.'
  };
}
