import { academies } from '../data/academies.js';
import { humanKnowledgeDomains } from '../data/humanKnowledgeTaxonomy.js';
import {
  getHumanMasteryLinksForAcademy,
  validateHumanMasteryAcademyLinks
} from './humanMasteryAcademyLinks.js';

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const uniqueStrings = (values) => [...new Set(values)];

const validateInputRecords = (academyList, domains) => {
  const errors = [];
  const academyIds = new Set();

  academyList.forEach((academy, index) => {
    if (!academy || typeof academy !== 'object' || Array.isArray(academy) ||
        !isNonEmptyString(academy.id)) {
      errors.push(`invalid_academy_entry:${index}`);
      return;
    }
    if (academyIds.has(academy.id)) errors.push(`duplicate_academy_id:${academy.id}`);
    academyIds.add(academy.id);
  });

  const domainIds = new Set();
  domains.forEach((domain, domainIndex) => {
    if (!domain || typeof domain !== 'object' || Array.isArray(domain) ||
        !isNonEmptyString(domain.id)) {
      errors.push(`invalid_domain_entry:${domainIndex}`);
      return;
    }
    if (domainIds.has(domain.id)) errors.push(`duplicate_domain_id:${domain.id}`);
    domainIds.add(domain.id);

    if (!Array.isArray(domain.fields)) {
      errors.push(`invalid_domain_fields:${domain.id}`);
      return;
    }

    const fieldIds = new Set();
    domain.fields.forEach((field, fieldIndex) => {
      if (!field || typeof field !== 'object' || Array.isArray(field) ||
          !isNonEmptyString(field.id)) {
        errors.push(`invalid_domain_field:${domain.id}:${fieldIndex}`);
        return;
      }
      if (fieldIds.has(field.id)) errors.push(`duplicate_field_id:${domain.id}:${field.id}`);
      fieldIds.add(field.id);
      if (field.subfields !== undefined && !Array.isArray(field.subfields)) {
        errors.push(`invalid_field_subfields:${domain.id}:${field.id}`);
      }
      (Array.isArray(field.subfields) ? field.subfields : []).forEach((subfield, subfieldIndex) => {
        const subfieldId = typeof subfield === 'string' ? subfield : subfield?.id;
        if (!isNonEmptyString(subfieldId)) {
          errors.push(`invalid_subfield:${domain.id}:${field.id}:${subfieldIndex}`);
        }
      });
    });
  });

  return errors;
};

const invalidResult = (errors, academyList, domains) => ({
  status: 'invalid_request',
  errors,
  routes: [],
  coverage: {
    availableAcademies: Array.isArray(academyList) ? academyList.length : 0,
    routedAcademies: 0,
    canonicalDomains: Array.isArray(domains) ? domains.length : 0
  }
});

export function planIntegratedIntelligenceRoutes({
  requiredDomains = [],
  requiredFields = [],
  requiredFieldRefs = [],
  requiredSubfields = [],
  academyList = academies,
  domains = humanKnowledgeDomains,
  academyDomainLinks
} = {}) {
  if (!Array.isArray(academyList) || !Array.isArray(domains)) {
    const errors = [];
    if (!Array.isArray(academyList)) errors.push('academies_must_be_array');
    if (!Array.isArray(domains)) errors.push('domains_must_be_array');
    return invalidResult(errors, academyList, domains);
  }

  if (!Array.isArray(requiredDomains) || !Array.isArray(requiredFields) ||
      !Array.isArray(requiredFieldRefs) || !Array.isArray(requiredSubfields)) {
    return invalidResult(
      ['required_domains_fields_field_refs_and_subfields_must_be_arrays'],
      academyList,
      domains
    );
  }

  const structureErrors = validateInputRecords(academyList, domains);
  if (structureErrors.length > 0) {
    return invalidResult(structureErrors, academyList, domains);
  }

  const errors = [];
  const normalizedDomains = uniqueStrings(requiredDomains.filter(isNonEmptyString));
  const normalizedFields = uniqueStrings(requiredFields.filter(isNonEmptyString));
  const normalizedFieldRefs = [];
  for (const [index, ref] of requiredFieldRefs.entries()) {
    if (!ref || typeof ref !== 'object' || Array.isArray(ref) ||
        !isNonEmptyString(ref.domainId) || !isNonEmptyString(ref.fieldId)) {
      errors.push(`invalid_field_ref:${index}`);
      continue;
    }
    const domain = domains.find((item) => item.id === ref.domainId);
    if (!domain) {
      errors.push(`unknown_field_ref_domain:${ref.domainId}`);
      continue;
    }
    if (!domain.fields.some((field) => field.id === ref.fieldId)) {
      errors.push(`unknown_field_ref:${ref.domainId}:${ref.fieldId}`);
      continue;
    }
    if (!normalizedFieldRefs.some((item) =>
      item.domainId === ref.domainId && item.fieldId === ref.fieldId
    )) normalizedFieldRefs.push({ domainId: ref.domainId, fieldId: ref.fieldId });
  }
  const normalizedSubfields = uniqueStrings(requiredSubfields.filter(isNonEmptyString));
  const domainIds = new Set(domains.map((domain) => domain.id));
  const fieldIds = new Set(domains.flatMap((domain) => domain.fields.map((field) => field.id)));
  const subfieldIds = new Set(domains.flatMap((domain) => domain.fields.flatMap((field) =>
    (field.subfields ?? []).map((subfield) =>
      typeof subfield === 'string' ? subfield : subfield.id
    )
  )));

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

  const effectiveLinks = academyDomainLinks ?? academyList.flatMap((academy) =>
    getHumanMasteryLinksForAcademy(academy.id)
  );
  const linkValidation = validateHumanMasteryAcademyLinks({
    academies: academyList,
    domains,
    links: effectiveLinks
  });
  if (!Array.isArray(linkValidation?.errors)) {
    errors.push('invalid_academy_domain_mapping:validator_returned_invalid_result');
  } else if (linkValidation.errors.length > 0) {
    errors.push(...linkValidation.errors.map((error) =>
      `invalid_academy_domain_mapping:${error}`
    ));
  }

  if (errors.length > 0) return invalidResult(errors, academyList, domains);

  const requestedDomainSet = new Set(normalizedDomains);
  const requestedFieldSet = new Set(normalizedFields);
  const requestedLegacyFieldRefs = normalizedDomains.flatMap((domainId) => {
    const domain = domains.find((item) => item.id === domainId);
    return (domain?.fields ?? [])
      .filter((field) => requestedFieldSet.has(field.id))
      .map((field) => ({ domainId, fieldId: field.id }));
  });
  const requestedFieldRefSet = new Set(normalizedFieldRefs.map((ref) =>
    `${ref.domainId}::${ref.fieldId}`
  ));
  const requestedSubfieldSet = new Set(normalizedSubfields);
  const routes = [];
  const academyExpertise = [];
  const routedFieldRefKeys = new Set();

  for (const academy of academyList) {
    const matchingLinks = getHumanMasteryLinksForAcademy(academy.id, effectiveLinks)
      .map((link) => {
        if (!requestedDomainSet.has(link.domainId)) return null;
        const domain = domains.find((item) => item.id === link.domainId);
        const matchingFields = domain.fields.filter((field) => {
          if (!link.fieldIds.includes(field.id)) return false;
          const matchesLegacyField = requestedFieldSet.has(field.id);
          const matchesQualifiedField = requestedFieldRefSet.has(
            `${link.domainId}::${field.id}`
          );
          if ((requestedFieldSet.size > 0 || requestedFieldRefSet.size > 0) &&
              !matchesLegacyField && !matchesQualifiedField) return false;

          if (requestedSubfieldSet.size > 0) {
            const fieldSubfieldIds = (field.subfields ?? []).map((subfield) =>
              typeof subfield === 'string' ? subfield : subfield.id
            );
            if (!fieldSubfieldIds.some((id) => requestedSubfieldSet.has(id))) return false;
          }
          return true;
        });
        return matchingFields.length > 0 ? { ...link, matchingFields } : null;
      })
      .filter(Boolean);

    if (matchingLinks.length === 0) continue;

    const routedFieldIds = uniqueStrings(matchingLinks.flatMap((link) =>
      link.matchingFields.map((field) => field.id)
    ));
    matchingLinks.forEach((link) => link.matchingFields.forEach((field) => {
      routedFieldRefKeys.add(`${link.domainId}::${field.id}`);
    }));
    const routedSubfieldIds = uniqueStrings(matchingLinks.flatMap((link) =>
      link.matchingFields.flatMap((field) => (field.subfields ?? []).map((subfield) =>
        typeof subfield === 'string' ? subfield : subfield.id
      )).filter((id) => requestedSubfieldSet.size === 0 || requestedSubfieldSet.has(id))
    ));

    const routedDomainIdsForAcademy = uniqueStrings(matchingLinks.map((link) => link.domainId));
    const routedFieldRefsForAcademy = matchingLinks.flatMap((link) =>
      link.matchingFields.map((field) => ({
        domainId: link.domainId,
        fieldId: field.id
      }))
    ).filter((ref, index, all) =>
      all.findIndex((item) =>
        item.domainId === ref.domainId && item.fieldId === ref.fieldId
      ) === index
    );

    routes.push({
      academyId: academy.id,
      domainIds: routedDomainIdsForAcademy,
      fieldIds: routedFieldIds,
      subfieldIds: routedSubfieldIds
    });
    academyExpertise.push({
      academyId: academy.id,
      domainIds: routedDomainIdsForAcademy,
      fieldRefs: routedFieldRefsForAcademy
    });
  }

  const routedDomainIds = uniqueStrings(routes.flatMap((route) => route.domainIds));
  const routedFieldIds = uniqueStrings(routes.flatMap((route) => route.fieldIds));
  const routedFieldRefs = normalizedFieldRefs.filter((ref) =>
    routedFieldRefKeys.has(`${ref.domainId}::${ref.fieldId}`)
  );
  const unroutedFieldRefs = normalizedFieldRefs.filter((ref) =>
    !routedFieldRefs.some((item) =>
      item.domainId === ref.domainId && item.fieldId === ref.fieldId
    )
  );
  const routedLegacyFieldRefs = requestedLegacyFieldRefs.filter((ref) =>
    routedFieldRefKeys.has(`${ref.domainId}::${ref.fieldId}`)
  );
  const unroutedLegacyFieldRefs = requestedLegacyFieldRefs.filter((ref) =>
    !routedLegacyFieldRefs.some((item) =>
      item.domainId === ref.domainId && item.fieldId === ref.fieldId
    )
  );
  const routedSubfieldIds = uniqueStrings(routes.flatMap((route) => route.subfieldIds));
  const unroutedDomainIds = normalizedDomains.filter((id) => !routedDomainIds.includes(id));
  const unroutedFieldIds = normalizedFields.filter((id) =>
    !requestedLegacyFieldRefs.some((ref) => ref.fieldId === id) ||
    unroutedLegacyFieldRefs.some((ref) => ref.fieldId === id)
  );
  const unroutedSubfieldIds = normalizedSubfields.filter((id) => !routedSubfieldIds.includes(id));
  const hasPartialCoverage = routes.length > 0 && (
    unroutedDomainIds.length > 0 ||
    unroutedFieldIds.length > 0 ||
    unroutedFieldRefs.length > 0 ||
    unroutedLegacyFieldRefs.length > 0 ||
    unroutedSubfieldIds.length > 0
  );

  const sharedFieldRefs = [];
  for (const ref of requestedLegacyFieldRefs.concat(normalizedFieldRefs)) {
    if (sharedFieldRefs.some((item) =>
      item.domainId === ref.domainId && item.fieldId === ref.fieldId
    )) continue;
    const academyIds = academyExpertise
      .filter((expertise) => expertise.fieldRefs.some((item) =>
        item.domainId === ref.domainId && item.fieldId === ref.fieldId
      ))
      .map((expertise) => expertise.academyId);
    if (academyIds.length > 1) {
      sharedFieldRefs.push({ ...ref, academyIds });
    }
  }
  const distinctFieldContributions = academyExpertise
    .map((expertise) => ({
      academyId: expertise.academyId,
      fieldRefs: expertise.fieldRefs.filter((ref) =>
        !sharedFieldRefs.some((shared) =>
          shared.domainId === ref.domainId && shared.fieldId === ref.fieldId
        )
      )
    }))
    .filter((expertise) => expertise.fieldRefs.length > 0);

  return {
    status: routes.length === 0
      ? 'no_matching_routes'
      : hasPartialCoverage ? 'partially_routed' : 'routed',
    errors: [],
    routes,
    coordination: {
      academyExpertise,
      sharedFieldRefs,
      distinctFieldContributions,
      uncoveredFieldRefs: unroutedFieldRefs.concat(unroutedLegacyFieldRefs)
        .filter((ref, index, all) =>
          all.findIndex((item) =>
            item.domainId === ref.domainId && item.fieldId === ref.fieldId
          ) === index
        )
    },
    coverage: {
      availableAcademies: academyList.length,
      routedAcademies: routes.length,
      canonicalDomains: domains.length,
      requestedDomainIds: normalizedDomains,
      routedDomainIds,
      unroutedDomainIds,
      requestedFieldIds: normalizedFields,
      routedFieldIds,
      unroutedFieldIds,
      requestedFieldRefs: normalizedFieldRefs,
      routedFieldRefs,
      unroutedFieldRefs,
      requestedLegacyFieldRefs,
      routedLegacyFieldRefs,
      unroutedLegacyFieldRefs,
      requestedSubfieldIds: normalizedSubfields,
      routedSubfieldIds,
      unroutedSubfieldIds
    }
  };
}
