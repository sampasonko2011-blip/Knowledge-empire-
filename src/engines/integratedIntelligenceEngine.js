import { academies } from '../data/academies.js';
import { humanKnowledgeDomains } from '../data/humanKnowledgeTaxonomy.js';
import {
  getHumanMasteryLinksForAcademy,
  validateHumanMasteryAcademyLinks
} from './humanMasteryAcademyLinks.js';

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const uniqueStrings = (values) => [...new Set(values)];

export function planIntegratedIntelligenceRoutes({
  requiredDomains = [],
  requiredFields = [],
  requiredSubfields = [],
  academyList = academies,
  domains = humanKnowledgeDomains,
  academyDomainLinks
} = {}) {
  const errors = [];
  if (!Array.isArray(academyList) || !Array.isArray(domains)) {
    const validationErrors = [];
    if (!Array.isArray(academyList)) validationErrors.push('academies_must_be_array');
    if (!Array.isArray(domains)) validationErrors.push('domains_must_be_array');
    return {
      status: 'invalid_request',
      errors: validationErrors,
      routes: [],
      coverage: {
        availableAcademies: 0,
        routedAcademies: 0,
        canonicalDomains: 0
      }
    };
  }
  if (!Array.isArray(requiredDomains) || !Array.isArray(requiredFields) || !Array.isArray(requiredSubfields)) {
    return {
      status: 'invalid_request',
      errors: ['required_domains_fields_and_subfields_must_be_arrays'],
      routes: [],
      coverage: {
        availableAcademies: Array.isArray(academyList) ? academyList.length : 0,
        routedAcademies: 0,
        canonicalDomains: Array.isArray(domains) ? domains.length : 0
      }
    };
  }

  const normalizedDomains = uniqueStrings(requiredDomains.filter(isNonEmptyString));
  const normalizedFields = uniqueStrings(requiredFields.filter(isNonEmptyString));
  const normalizedSubfields = uniqueStrings(requiredSubfields.filter(isNonEmptyString));
  const domainIds = new Set((Array.isArray(domains) ? domains : []).map((domain) => domain?.id));
  const fieldIds = new Set((Array.isArray(domains) ? domains : []).flatMap((domain) =>
    (domain?.fields ?? []).map((field) => field?.id)
  ));
  const subfieldIds = new Set((Array.isArray(domains) ? domains : []).flatMap((domain) =>
    (domain?.fields ?? []).flatMap((field) => (field?.subfields ?? []).map((subfield) =>
      typeof subfield === 'string' ? subfield : subfield?.id
    ))
  ));

  for (const id of normalizedDomains) {
    if (!domainIds.has(id)) errors.push(`unknown_domain:${id}`);
  }
  for (const id of normalizedFields) {
    if (!fieldIds.has(id)) errors.push(`unknown_field:${id}`);
  }
  for (const id of normalizedSubfields) {
    if (!subfieldIds.has(id)) errors.push(`unknown_subfield:${id}`);
  }

  if (normalizedDomains.length !== requiredDomains.length ||
      normalizedFields.length !== requiredFields.length ||
      normalizedSubfields.length !== requiredSubfields.length) {
    errors.push('identifiers_must_be_non_empty_strings');
  }

  const effectiveLinks = academyDomainLinks ?? (Array.isArray(academyList)
    ? academyList.flatMap((academy) => getHumanMasteryLinksForAcademy(academy?.id))
    : []);
  const linkValidation = validateHumanMasteryAcademyLinks({
    academies: academyList,
    domains,
    links: effectiveLinks
  });
  if (!Array.isArray(linkValidation?.errors)) {
    errors.push('invalid_academy_domain_mapping:validator_returned_invalid_result');
  } else if (linkValidation.errors.length > 0) {
    errors.push(...linkValidation.errors.map((error) => `invalid_academy_domain_mapping:${error}`));
  }

  if (errors.length > 0) {
    return {
      status: 'invalid_request',
      errors,
      routes: [],
      coverage: {
        availableAcademies: Array.isArray(academyList) ? academyList.length : 0,
        routedAcademies: 0,
        canonicalDomains: Array.isArray(domains) ? domains.length : 0
      }
    };
  }

  const requestedDomainSet = new Set(normalizedDomains);
  const requestedFieldSet = new Set(normalizedFields);
  const requestedSubfieldSet = new Set(normalizedSubfields);
  const routes = [];

  for (const academy of academyList) {
    if (!academy?.id) continue;
    const matchingLinks = getHumanMasteryLinksForAcademy(academy.id, effectiveLinks).filter((link) => {
      if (!requestedDomainSet.has(link.domainId)) return false;
      if (requestedFieldSet.size > 0 && !link.fieldIds.some((id) => requestedFieldSet.has(id))) return false;
      if (requestedSubfieldSet.size > 0) {
        const domain = domains.find((item) => item.id === link.domainId);
        const linkedSubfields = (domain?.fields ?? [])
          .filter((field) => link.fieldIds.includes(field.id))
          .flatMap((field) => (field.subfields ?? []).map((subfield) =>
            typeof subfield === 'string' ? subfield : subfield?.id
          ));
        if (!linkedSubfields.some((id) => requestedSubfieldSet.has(id))) return false;
      }
      return true;
    });

    if (matchingLinks.length === 0) continue;

    const routedFieldIds = uniqueStrings(matchingLinks.flatMap((link) =>
      link.fieldIds.filter((id) => requestedFieldSet.size === 0 || requestedFieldSet.has(id))
    ));
    const routedSubfieldIds = uniqueStrings(matchingLinks.flatMap((link) => {
      const domain = domains.find((item) => item.id === link.domainId);
      return (domain?.fields ?? [])
        .filter((field) => link.fieldIds.includes(field.id))
        .flatMap((field) => (field.subfields ?? []).map((subfield) =>
          typeof subfield === 'string' ? subfield : subfield?.id
        ))
        .filter((id) => requestedSubfieldSet.size === 0 || requestedSubfieldSet.has(id));
    }));
    routes.push({
      academyId: academy.id,
      domainIds: uniqueStrings(matchingLinks.map((link) => link.domainId)),
      fieldIds: routedFieldIds,
      subfieldIds: routedSubfieldIds
    });
  }

  return {
    status: routes.length > 0 ? 'routed' : 'no_matching_routes',
    errors: [],
    routes,
    coverage: {
      availableAcademies: academyList.length,
      routedAcademies: routes.length,
      canonicalDomains: domains.length
    }
  };
}
