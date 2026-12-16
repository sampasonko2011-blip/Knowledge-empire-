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
  academyList = academies,
  domains = humanKnowledgeDomains,
  academyDomainLinks
} = {}) {
  const errors = [];
  if (!Array.isArray(requiredDomains) || !Array.isArray(requiredFields)) {
    return {
      status: 'invalid_request',
      errors: ['required_domains_and_fields_must_be_arrays'],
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
  const domainIds = new Set((Array.isArray(domains) ? domains : []).map((domain) => domain?.id));
  const fieldIds = new Set((Array.isArray(domains) ? domains : []).flatMap((domain) =>
    (domain?.fields ?? []).map((field) => field?.id)
  ));

  for (const id of normalizedDomains) {
    if (!domainIds.has(id)) errors.push(`unknown_domain:${id}`);
  }
  for (const id of normalizedFields) {
    if (!fieldIds.has(id)) errors.push(`unknown_field:${id}`);
  }

  if (normalizedDomains.length !== requiredDomains.length ||
      normalizedFields.length !== requiredFields.length) {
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
  if (linkValidation.errors.length > 0) {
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
  const routes = [];

  for (const academy of academyList) {
    if (!academy?.id) continue;
    const matchingLinks = getHumanMasteryLinksForAcademy(academy.id, effectiveLinks).filter((link) =>
      requestedDomainSet.has(link.domainId) &&
      (requestedFieldSet.size === 0 || link.fieldIds.some((id) => requestedFieldSet.has(id)))
    );

    if (matchingLinks.length === 0) continue;

    const routedFieldIds = uniqueStrings(matchingLinks.flatMap((link) =>
      link.fieldIds.filter((id) => requestedFieldSet.size === 0 || requestedFieldSet.has(id))
    ));
    routes.push({
      academyId: academy.id,
      domainIds: uniqueStrings(matchingLinks.map((link) => link.domainId)),
      fieldIds: routedFieldIds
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
