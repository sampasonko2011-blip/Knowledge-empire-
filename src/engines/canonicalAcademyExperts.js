import { academies } from '../data/academies.js';
import { humanKnowledgeDomains } from '../data/humanKnowledgeTaxonomy.js';
import { getHumanMasteryLinksForAcademy } from './humanMasteryAcademyLinks.js';
import { createAcademyExpertRegistry } from './academyExpertRegistry.js';
import { createAcademyReasoningProtocolRegistry } from './academyReasoningProtocols.js';

const SUPPORTED_OUTPUTS = Object.freeze([
  'structured-result',
  'evidence-backed-explanation',
  'worked-example',
  'uncertainty-and-limitations'
]);

/** Builds the default expert roster from canonical academy and taxonomy data. */
export function createCanonicalAcademyExpertRegistry({
  academyList = academies,
  domains = humanKnowledgeDomains,
  protocolRegistry = createAcademyReasoningProtocolRegistry({ academyList })
} = {}) {
  if (!Array.isArray(academyList) || !Array.isArray(domains)) {
    throw new TypeError('canonical_academy_and_domain_sources_must_be_arrays');
  }
  if (!protocolRegistry || typeof protocolRegistry.get !== 'function') {
    throw new TypeError('canonical_reasoning_protocol_registry_required');
  }

  const registry = createAcademyExpertRegistry({ academyList, domains });
  for (const academy of academyList) {
    if (!academy || typeof academy.id !== 'string' || !academy.id.trim()) {
      throw new TypeError('canonical_academy_identity_required');
    }
    const links = getHumanMasteryLinksForAcademy(academy.id);
    if (links.length === 0) {
      throw new TypeError(`canonical_academy_has_no_taxonomy_links:${academy.id}`);
    }
    const domainIds = [...new Set(links.map((link) => link.domainId))];
    const fieldRefs = links.flatMap((link) =>
      link.fieldIds.map((fieldId) => ({ domainId: link.domainId, fieldId }))
    );
    const protocol = protocolRegistry.get(academy.id);
    if (!protocol) {
      throw new TypeError(`canonical_reasoning_protocol_missing:${academy.id}`);
    }
    const registration = registry.register({
      contractVersion: '1.0.0',
      academyId: academy.id,
      name: academy.name,
      expertiseScope: { domainIds, fieldRefs },
      reasoningProtocol: {
        methods: protocol.methods,
        verificationChecks: protocol.verificationChecks
      },
      supportedOutputs: [...SUPPORTED_OUTPUTS]
    });
    if (!registration.valid) {
      throw new TypeError(
        `canonical_academy_expert_invalid:${academy.id}:${registration.errors.join(',')}`
      );
    }
  }
  return registry;
}
