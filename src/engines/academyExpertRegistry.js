import { humanKnowledgeDomains } from '../data/humanKnowledgeTaxonomy.js';
import { academies } from '../data/academies.js';
import { validateAcademyExpertDefinition } from './academyExpertContract.js';
import { getHumanMasteryLinksForAcademy, validateHumanMasteryAcademyLinks } from './humanMasteryAcademyLinks.js';

const clone = (value) => structuredClone(value);

export function createAcademyExpertRegistry({
  academyList = academies,
  domains = humanKnowledgeDomains,
  links
} = {}) {
  const academyIds = academyList.map((academy) => academy.id);
  const knownDomainIds = domains.map((domain) => domain.id);
  const knownFieldRefs = domains.flatMap((domain) =>
    (domain.fields ?? []).map((field) => ({ domainId: domain.id, fieldId: field.id }))
  );
  const linkValidation = validateHumanMasteryAcademyLinks({
    academies: academyList,
    domains,
    ...(links === undefined ? {} : { links })
  });
  const linkedFieldsByAcademy = new Map(academyIds.map((id) => [id, new Set()]));
  const effectiveLinks = links ?? academyList.flatMap(({ id }) => getHumanMasteryLinksForAcademy(id));
  for (const link of effectiveLinks) {
    const linked = linkedFieldsByAcademy.get(link.academyId);
    if (linked) {
      for (const fieldId of link.fieldIds ?? []) {
        linked.add(`${link.domainId}:${fieldId}`);
      }
    }
  }

  const entries = new Map();
  const baseErrors = [...linkValidation.errors];

  return {
    register(definition) {
      const validation = validateAcademyExpertDefinition(definition, {
        knownAcademyIds: academyIds,
        knownDomainIds,
        knownFieldRefs
      });
      const errors = [...baseErrors, ...validation.errors];

      if (definition && typeof definition.academyId === 'string') {
        if (entries.has(definition.academyId)) {
          errors.push(`academy_already_registered:${definition.academyId}`);
        }
        const linked = linkedFieldsByAcademy.get(definition.academyId);
        if (linked && Array.isArray(definition.expertiseScope?.fieldRefs)) {
          for (const ref of definition.expertiseScope.fieldRefs) {
            if (ref && typeof ref.domainId === 'string' && typeof ref.fieldId === 'string' &&
                !linked.has(`${ref.domainId}:${ref.fieldId}`)) {
              errors.push(`academy_field_not_linked:${ref.domainId}:${ref.fieldId}`);
            }
          }
        }
      }

      if (errors.length) return { valid: false, errors: [...new Set(errors)] };
      const stored = clone(definition);
      entries.set(stored.academyId, stored);
      return { valid: true, errors: [], entry: clone(stored) };
    },

    get(academyId) {
      const entry = entries.get(academyId);
      return entry ? clone(entry) : undefined;
    },

    list() {
      return [...entries.values()].map(clone);
    }
  };
}
