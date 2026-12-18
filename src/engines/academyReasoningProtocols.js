import { academies } from '../data/academies.js';

const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const isNonEmptyStringArray = (value) =>
  Array.isArray(value) && value.length > 0 && value.every(isNonEmptyString);

export function validateAcademyExpertReasoningProtocol(protocol, {
  knownAcademyIds = []
} = {}) {
  const errors = [];

  if (!isRecord(protocol)) {
    return { valid: false, errors: ['reasoning_protocol_must_be_object'] };
  }

  if (!isNonEmptyString(protocol.protocolVersion)) {
    errors.push('reasoning_protocol_version_required');
  }

  if (!isNonEmptyString(protocol.academyId)) {
    errors.push('reasoning_protocol_academy_required');
  } else if (!knownAcademyIds.includes(protocol.academyId)) {
    errors.push(`unknown_reasoning_protocol_academy:${protocol.academyId}`);
  }

  if (!isNonEmptyStringArray(protocol.methods)) {
    errors.push('reasoning_methods_required');
  }
  if (!isNonEmptyStringArray(protocol.evidenceCriteria)) {
    errors.push('reasoning_evidence_criteria_required');
  }
  if (!isNonEmptyStringArray(protocol.verificationChecks)) {
    errors.push('reasoning_verification_checks_required');
  }
  if (!isNonEmptyStringArray(protocol.limitations)) {
    errors.push('reasoning_protocol_limitations_required');
  }
  if (!isNonEmptyStringArray(protocol.escalationTriggers)) {
    errors.push('reasoning_protocol_escalation_triggers_required');
  }

  return { valid: errors.length === 0, errors };
}


const canonicalProtocolDefinitions = [
  { protocolVersion: '1.0.0', academyId: 'anglais-a', methods: ['communicative-language-analysis', 'close-reading', 'genre-and-register-analysis'], evidenceCriteria: ['comprehension-in-context', 'grammatical-control', 'appropriate-register'], verificationChecks: ['meaning-preservation', 'pronunciation-and-usage-check'], limitations: ['idiom-and-cultural-context-may-be-ambiguous'], escalationTriggers: ['specialist-linguistic-analysis-required'] },
  { protocolVersion: '1.0.0', academyId: 'arts-plastiques', methods: ['visual-observation', 'composition-analysis', 'material-experimentation'], evidenceCriteria: ['intentional-formal-choices', 'material-process-evidence', 'contextual-art-reference'], verificationChecks: ['visual-coherence-review', 'material-constraint-review'], limitations: ['interpretation-is-not-uniquely-deterministic'], escalationTriggers: ['historical-or-technical-art-context-required'] },
  { protocolVersion: '1.0.0', academyId: 'civics', methods: ['institutional-analysis', 'legal-source-interpretation', 'structured-argumentation'], evidenceCriteria: ['traceable-primary-source', 'jurisdiction-and-date', 'claim-evidence-warrant'], verificationChecks: ['source-hierarchy-check', 'counterargument-review'], limitations: ['legal-rules-vary-by-jurisdiction-and-time'], escalationTriggers: ['current-law-or-specialist-legal-analysis-required'] },
  { protocolVersion: '1.0.0', academyId: 'economie', methods: ['incentive-analysis', 'economic-modelling', 'empirical-comparison'], evidenceCriteria: ['explicit-model-assumptions', 'defined-outcome-measures', 'relevant-data-source'], verificationChecks: ['sensitivity-analysis', 'causal-versus-correlational-check'], limitations: ['models-simplify-real-world-behaviour'], escalationTriggers: ['missing-data-or-cross-disciplinary-causality'] },
  { protocolVersion: '1.0.0', academyId: 'espagnol', methods: ['communicative-language-analysis', 'close-reading', 'genre-and-register-analysis'], evidenceCriteria: ['comprehension-in-context', 'grammatical-control', 'appropriate-register'], verificationChecks: ['meaning-preservation', 'regional-usage-check'], limitations: ['regional-variation-and-idiom-may-be-ambiguous'], escalationTriggers: ['specialist-linguistic-analysis-required'] },
  { protocolVersion: '1.0.0', academyId: 'geopolitics-ir', methods: ['actor-interest-mapping', 'multi-level-system-analysis', 'scenario-comparison'], evidenceCriteria: ['source-provenance', 'actor-and-interest-identification', 'time-bounded-context'], verificationChecks: ['competing-explanations-review', 'uncertainty-and-bias-check'], limitations: ['strategic-intentions-are-often-unobservable'], escalationTriggers: ['current-events-or-specialist-regional-context-required'] },
  { protocolVersion: '1.0.0', academyId: 'hg-anglais', methods: ['historical-source-criticism', 'spatial-analysis', 'disciplinary-language-production'], evidenceCriteria: ['source-context-and-provenance', 'spatial-and-temporal-accuracy', 'subject-specific-english-usage'], verificationChecks: ['chronology-and-map-check', 'bilingual-meaning-preservation'], limitations: ['translation-may-obscure-discipline-specific-nuance'], escalationTriggers: ['specialist-history-geography-or-language-review-required'] },
  { protocolVersion: '1.0.0', academyId: 'histoire-geographie', methods: ['historical-source-criticism', 'chronological-causality-analysis', 'spatial-analysis'], evidenceCriteria: ['source-provenance', 'chronological-context', 'map-and-scale-validity'], verificationChecks: ['corroboration-across-sources', 'causality-versus-sequence-check'], limitations: ['historical-records-and-geographical-data-may-be-incomplete'], escalationTriggers: ['specialist-period-or-geospatial-method-required'] },
  { protocolVersion: '1.0.0', academyId: 'informatique', methods: ['algorithmic-decomposition', 'computational-model-analysis', 'systems-architecture-review'], evidenceCriteria: ['reproducible-behaviour', 'complexity-and-constraint-accounting', 'hardware-software-context'], verificationChecks: ['test-and-edge-case-review', 'security-and-resource-review'], limitations: ['runtime-behaviour-depends-on-environment'], escalationTriggers: ['electronic-hardware-or-specialist-security-analysis-required'] },
  { protocolVersion: '1.0.0', academyId: 'mathematiques', methods: ['formal-proof', 'mathematical-modelling', 'abstraction-and-generalisation'], evidenceCriteria: ['valid-derivation', 'defined-assumptions', 'domain-and-units-consistency'], verificationChecks: ['independent-recalculation', 'boundary-and-counterexample-check'], limitations: ['model-conclusions-hold-only-under-stated-assumptions'], escalationTriggers: ['empirical-validation-or-specialist-domain-model-required'] },
  { protocolVersion: '1.0.0', academyId: 'maths-anglais', methods: ['formal-proof', 'mathematical-modelling', 'mathematical-language-translation'], evidenceCriteria: ['valid-derivation', 'defined-assumptions', 'accurate-english-mathematical-terminology'], verificationChecks: ['independent-recalculation', 'notation-and-translation-check'], limitations: ['language-transfer-can-introduce-terminology-ambiguity'], escalationTriggers: ['advanced-linguistic-or-specialist-mathematical-review-required'] },
  { protocolVersion: '1.0.0', academyId: 'musique', methods: ['aural-analysis', 'music-theory-analysis', 'iterative-composition-and-performance'], evidenceCriteria: ['audible-or-notated-evidence', 'structural-and-rhythmic-coherence', 'intentional-creative-choices'], verificationChecks: ['score-and-audio-consistency', 'performance-feedback-review'], limitations: ['aesthetic-judgement-is-partly-contextual'], escalationTriggers: ['specialist-instrumental-or-acoustic-analysis-required'] },
  { protocolVersion: '1.0.0', academyId: 'physique-chimie', methods: ['physical-modelling', 'controlled-experimentation', 'measurement-and-uncertainty-analysis'], evidenceCriteria: ['units-and-dimensional-consistency', 'reproducible-measurement', 'explicit-conditions-and-uncertainty'], verificationChecks: ['conservation-and-limit-check', 'model-versus-observation-comparison'], limitations: ['idealised-models-have-defined-validity-ranges'], escalationTriggers: ['advanced-mathematical-or-specialist-laboratory-method-required'] },
  { protocolVersion: '1.0.0', academyId: 'svt', methods: ['biological-systems-analysis', 'observation-and-experiment-design', 'evidence-based-causal-reasoning'], evidenceCriteria: ['observable-data-and-provenance', 'biological-scale-and-context', 'testable-hypothesis'], verificationChecks: ['alternative-hypothesis-review', 'sample-and-method-limitations-check'], limitations: ['living-systems-show-variation-and-context-dependence'], escalationTriggers: ['specialist-ecological-medical-or-geoscience-context-required'] },
  { protocolVersion: '1.0.0', academyId: 'technologie', methods: ['engineering-design-cycle', 'systems-and-component-analysis', 'prototype-test-iteration'], evidenceCriteria: ['requirements-and-constraints', 'measurable-performance-criteria', 'safety-and-material-context'], verificationChecks: ['failure-mode-and-usability-review', 'prototype-versus-requirement-check'], limitations: ['prototype-results-may-not-generalise-to-production'], escalationTriggers: ['specialist-electronics-materials-or-safety-review-required'] },
  { protocolVersion: '1.0.0', academyId: 'voltaire', methods: ['grammatical-and-syntactic-analysis', 'rhetorical-close-reading', 'revision-and-style-control'], evidenceCriteria: ['grammatical-justification', 'meaning-and-register-fit', 'reliable-language-reference'], verificationChecks: ['agreement-and-syntax-review', 'meaning-preservation-and-style-review'], limitations: ['style-choices-depend-on-audience-and-register'], escalationTriggers: ['historical-linguistic-or-specialist-literary-analysis-required'] }
];

export function createAcademyReasoningProtocolRegistry({
  academyList = academies,
  protocolDefinitions = canonicalProtocolDefinitions
} = {}) {
  const knownAcademyIds = academyList.map(({ id }) => id);
  const definitions = protocolDefinitions.map((protocol) => structuredClone(protocol));
  const entries = new Map();
  const errors = [];

  if (new Set(knownAcademyIds).size !== knownAcademyIds.length) {
    errors.push('duplicate_reasoning_registry_academy_id');
  }

  for (const protocol of definitions) {
    const validation = validateAcademyExpertReasoningProtocol(protocol, {
      knownAcademyIds: knownAcademyIds.length ? knownAcademyIds : definitions.map(({ academyId }) => academyId)
    });
    errors.push(...validation.errors);
    if (entries.has(protocol.academyId)) {
      errors.push(`duplicate_reasoning_protocol:${protocol.academyId}`);
    } else {
      entries.set(protocol.academyId, protocol);
    }
  }

  const expectedIds = knownAcademyIds.length ? knownAcademyIds : definitions.map(({ academyId }) => academyId);
  for (const id of expectedIds) {
    if (!entries.has(id)) errors.push(`missing_reasoning_protocol:${id}`);
  }
  for (const id of entries.keys()) {
    if (!expectedIds.includes(id)) errors.push(`unexpected_reasoning_protocol:${id}`);
  }

  if (errors.length) {
    throw new TypeError([...new Set(errors)].join('; '));
  }

  return Object.freeze({
    get(academyId) {
      const protocol = entries.get(academyId);
      return protocol ? structuredClone(protocol) : undefined;
    },
    list() {
      return [...entries.values()].map((protocol) => structuredClone(protocol));
    }
  });
}

export const academyReasoningProtocolDefinitions = Object.freeze(
  canonicalProtocolDefinitions.map((protocol) => Object.freeze(structuredClone(protocol)))
);
