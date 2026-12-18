import { validateHumanMasteryAcademyLinks } from './humanMasteryAcademyLinks.js';

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const clone = (value) => structuredClone(value);
const freezeDeep = (value) => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(freezeDeep);
  }
  return value;
};

export function createAcademyRegistry({ academies, domains, links } = {}) {
  const errors = [];
  if (!Array.isArray(academies)) errors.push('academies_must_be_array');
  if (!Array.isArray(domains)) errors.push('domains_must_be_array');
  if (!Array.isArray(links)) errors.push('links_must_be_array');
  if (errors.length) return { valid: false, errors, entries: [] };

  const seenAcademyIds = new Set();
  for (const academy of academies) {
    if (!isRecord(academy) || typeof academy.id !== 'string' || !academy.id.trim()) {
      errors.push('invalid_academy_definition');
      continue;
    }
    if (seenAcademyIds.has(academy.id)) errors.push(`duplicate_academy_id:${academy.id}`);
    seenAcademyIds.add(academy.id);
  }

  const linkValidation = validateHumanMasteryAcademyLinks({ academies, domains, links });
  errors.push(...linkValidation.errors);

  if (errors.length) return { valid: false, errors: [...new Set(errors)], entries: [] };

  const linksByAcademy = new Map(academies.map((academy) => [academy.id, []]));
  for (const link of links) {
    const fieldRefs = link.fieldIds.map((fieldId) => ({
      domainId: link.domainId,
      fieldId
    }));
    linksByAcademy.get(link.academyId).push(...fieldRefs);
  }

  const entries = academies.map((academy) => ({
    academyId: academy.id,
    name: academy.name,
    family: academy.family ?? null,
    description: academy.description ?? '',
    fieldRefs: linksByAcademy.get(academy.id)
  }));

  const registry = {
    valid: true,
    errors: [],
    entries: freezeDeep(clone(entries)),
    coverage: {
      academyCount: academies.length,
      linkedAcademyCount: linksByAcademy.size,
      domainCount: new Set(links.map((link) => link.domainId)).size,
      fieldLinkCount: links.reduce((count, link) => count + link.fieldIds.length, 0)
    }
  };
  return registry;
}

export function getAcademyRegistryEntry(registry, academyId) {
  if (!registry || registry.valid !== true || !Array.isArray(registry.entries) ||
      typeof academyId !== 'string') return null;
  const entry = registry.entries.find((item) => item.academyId === academyId);
  return entry ? clone(entry) : null;
}
