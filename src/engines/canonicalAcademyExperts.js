import { academies } from '../data/academies.js';
import { humanKnowledgeDomains } from '../data/humanKnowledgeTaxonomy.js';
import { getHumanMasteryLinksForAcademy } from './humanMasteryAcademyLinks.js';
import { createAcademyExpertRegistry } from './academyExpertRegistry.js';
import { createAcademyReasoningProtocolRegistry } from './academyReasoningProtocols.js';

/**
 * Builds the canonical expert roster from the authoritative academy list,
 * Human Mastery links, and versioned discipline reasoning protocols.
 * Definitions are generated from validated source data rather than guessed
 * or duplicated in a second hand-maintained list.
 */
export function createCanonicalAcademyExpertRegistry({
  academyList = academies,
  domains = humanKnowledgeDomains,
  protocolRegistry = createAcademyReasoningProtocolRegistry({ academyList })
} = {}) {
  const registry = createAcademyExpertRegistry({ academyList, domains });

  for (const academy of academyList) {
    const links = getHumanMasteryLinksForAcademy(academy.id);
    const domainIds = [...new Set(links.map(({ domainId }) => domainId))];
    const fieldRefs = links.flatMap(({ domainId, fieldIds }) =>
      fieldIds.map((fieldId) => ({ domainId, fieldId }))
    );
    const protocol = protocolRegistry.get(academy.id);

    if (!protocol) {
      throw new TypeError(`missing_reasoning_protocol:${academy.id}`);
    }

    const result = registry.register({
      contractVersion: '1.0.0',
      academyId: academy.id,
      name: academy.name,
      expertiseScope: { domainIds, fieldRefs },
      reasoningProtocol: {
        methods: [...protocol.methods],
        verificationChecks: [...protocol.verificationChecks]
      },
      supportedOutputs: [
        'structured-result',
        'evidence-backed-explanation',
        'worked-example',
        'uncertainty-and-limitations'
      ]
    });

    if (!result.valid) {
      throw new TypeError(`invalid_canonical_academy_expert:${academy.id}:${result.errors.join(',')}`);
    }
  }

  return registry;
}
