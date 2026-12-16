const academyDomainFields = {
  'anglais-a': {
    'language-communication': ['linguistics', 'language-acquisition', 'writing-rhetoric', 'public-speaking', 'translation'],
    'media-information': ['journalism', 'media-studies', 'information-literacy']
  },
  'arts-plastiques': {
    'arts-creative-domains': ['visual-arts', 'design', 'creative-writing'],
    'engineering-technology': ['systems-engineering'],
    'research-scientific-method': ['research-design', 'measurement']
  },
  civics: {
    'law-governance': ['legal-foundations', 'civil-law', 'public-law', 'criminal-law', 'international-law', 'legal-method'],
    'history-politics-civilization': ['political-science', 'civilization-studies'],
    'ethics-philosophy': ['ethics', 'political-philosophy', 'logic', 'philosophy-history'],
    'leadership-team-intelligence': ['teamwork', 'conflict', 'leadership', 'crisis-management', 'organizational-psychology'],
    'psychology-human-behavior': ['cognitive-psychology', 'developmental-psychology', 'social-psychology', 'behavioral-science', 'communication', 'research-methods']
  },
  economie: {
    'finance-economics': ['personal-finance', 'accounting', 'economics', 'markets', 'risk-finance'],
    'quantitative-intelligence': ['statistics', 'probability', 'operations-research'],
    'business-entrepreneurship': ['strategy', 'innovation', 'entrepreneurship', 'marketing', 'sales'],
    'administration-operations': ['operations', 'project-management', 'administration', 'governance']
  },
  espagnol: {
    'language-communication': ['linguistics', 'language-acquisition', 'writing-rhetoric', 'public-speaking', 'translation'],
    'media-information': ['media-studies', 'information-literacy']
  },
  'geopolitics-ir': {
    'history-politics-civilization': ['world-history', 'political-science', 'international-relations', 'historical-method'],
    'geography-environment-navigation': ['human-geography', 'geopolitics', 'cartography-gis'],
    'finance-economics': ['economics', 'markets'],
    'law-governance': ['public-law', 'international-law'],
    'research-scientific-method': ['literature-review', 'analysis']
  },
  'hg-anglais': {
    'history-politics-civilization': ['world-history', 'civilization-studies', 'historical-method'],
    'geography-environment-navigation': ['physical-geography', 'human-geography', 'cartography-gis'],
    'language-communication': ['language-acquisition', 'writing-rhetoric', 'translation']
  },
  'histoire-geographie': {
    'history-politics-civilization': ['world-history', 'civilization-studies', 'historical-method'],
    'geography-environment-navigation': ['physical-geography', 'human-geography', 'cartography-gis', 'navigation'],
    'research-scientific-method': ['literature-review', 'measurement', 'analysis'],
    'ethics-philosophy': ['philosophy-history']
  },
  informatique: {
    'computing-ai-cybersecurity': ['programming', 'algorithms', 'data', 'ai-ml', 'systems', 'cybersecurity', 'human-computer'],
    'quantitative-intelligence': ['mathematics', 'statistics', 'probability'],
    'engineering-technology': ['systems-engineering'],
    'research-scientific-method': ['research-design', 'measurement', 'research-ethics']
  },
  mathematiques: {
    'quantitative-intelligence': ['mathematics', 'statistics', 'probability', 'operations-research'],
    'computing-ai-cybersecurity': ['algorithms'],
    'engineering-technology': ['systems-engineering'],
    'research-scientific-method': ['measurement', 'analysis']
  },
  'maths-anglais': {
    'quantitative-intelligence': ['mathematics', 'statistics', 'probability', 'operations-research'],
    'computing-ai-cybersecurity': ['algorithms'],
    'engineering-technology': ['systems-engineering'],
    'language-communication': ['linguistics', 'language-acquisition']
  },
  musique: {
    'arts-creative-domains': ['music', 'performing-arts', 'creative-writing'],
    'quantitative-intelligence': ['mathematics'],
    'natural-sciences': ['physics'],
    'media-information': ['digital-media']
  },
  'physique-chimie': {
    'natural-sciences': ['chemistry', 'physics', 'earth-science'],
    'quantitative-intelligence': ['mathematics', 'statistics', 'probability'],
    'engineering-technology': ['mechanical-engineering', 'electrical-engineering', 'chemical-engineering', 'systems-engineering'],
    'research-scientific-method': ['research-design', 'measurement', 'analysis', 'scientific-writing']
  },
  svt: {
    'natural-sciences': ['biology', 'earth-science', 'environment'],
    'veterinary-one-health': ['comparative-anatomy', 'animal-physiology', 'veterinary-medicine', 'animal-health', 'animal-behavior', 'animal-nutrition', 'veterinary-public-health', 'one-health', 'zoonoses'],
    'medicine-health': ['anatomy', 'physiology', 'pathology', 'pharmacology', 'diagnostics', 'first-aid', 'public-health', 'epidemiology', 'nutrition', 'rehabilitation', 'sports-medicine', 'neuroscience', 'medical-ethics'],
    'agriculture-food-systems': ['agronomy', 'agroecology', 'food-science', 'forestry', 'fisheries'],
    'research-scientific-method': ['research-design', 'measurement', 'analysis']
  },
  technologie: {
    'engineering-technology': ['mechanical-engineering', 'electrical-engineering', 'civil-engineering', 'biomedical-engineering', 'systems-engineering'],
    'computing-ai-cybersecurity': ['programming', 'systems', 'human-computer'],
    'administration-operations': ['project-management', 'operations', 'logistics'],
    'business-entrepreneurship': ['innovation'],
    'practical-operational-intelligence': ['safety', 'practical-skills', 'household-systems', 'documentation', 'logistics-practice']
  },
  voltaire: {
    'language-communication': ['linguistics', 'writing-rhetoric', 'public-speaking', 'translation'],
    'media-information': ['journalism', 'information-literacy'],
    'ethics-philosophy': ['logic', 'epistemology', 'ethics', 'philosophy-history']
  }
};

const links = Object.entries(academyDomainFields).flatMap(([academyId, domainMap]) =>
  Object.entries(domainMap).map(([domainId, fieldIds]) => ({
    academyId,
    domainId,
    fieldIds: [...fieldIds]
  }))
);

const immutableLinks = Object.freeze(links.map((link) => Object.freeze({
  ...link,
  fieldIds: Object.freeze([...link.fieldIds])
})));

export function getHumanMasteryLinksForAcademy(academyId, links = immutableLinks) {
  if (typeof academyId !== 'string' || !Array.isArray(links)) return [];
  return links
    .filter((link) => link.academyId === academyId)
    .map((link) => ({ ...link, fieldIds: [...link.fieldIds] }));
}

export function getAcademyLinksForHumanMasteryDomain(domainId, links = immutableLinks) {
  if (typeof domainId !== 'string' || !Array.isArray(links)) return [];
  return links
    .filter((link) => link.domainId === domainId)
    .map((link) => ({ ...link, fieldIds: [...link.fieldIds] }));
}

export function validateHumanMasteryAcademyLinks({
  academies: academyList,
  domains,
  links = immutableLinks
} = {}) {
  const errors = [];
  if (!Array.isArray(academyList)) return { errors: ['academies_must_be_array'] };
  if (!Array.isArray(domains)) return { errors: ['domains_must_be_array'] };
  if (!Array.isArray(links)) return { errors: ['links_must_be_array'] };

  const academyIds = new Set(academyList.map((academy) => academy?.id).filter(Boolean));
  const domainById = new Map(domains.map((domain) => [domain?.id, domain]));
  const seen = new Set();
  const linkedAcademies = new Set();
  const linkedDomains = new Set();
  let fieldLinkCount = 0;

  for (const [index, link] of links.entries()) {
    if (!link || typeof link !== 'object' || Array.isArray(link)) {
      errors.push(`invalid_link_entry:${index}`);
      continue;
    }
    if (!Array.isArray(link.fieldIds)) {
      errors.push(`field_ids_must_be_array:${index}`);
      continue;
    }
    const key = `${link.academyId}::${link.domainId}`;
    if (seen.has(key)) errors.push(`duplicate_academy_domain_link:${key}`);
    seen.add(key);

    if (!academyIds.has(link.academyId)) {
      errors.push(`unknown_academy:${link.academyId}`);
      continue;
    }
    const domain = domainById.get(link.domainId);
    if (!domain) {
      errors.push(`unknown_domain:${link.domainId}`);
      continue;
    }
    const validFieldIds = new Set((domain.fields ?? []).map((field) => field?.id));
    for (const fieldId of link.fieldIds) {
      fieldLinkCount += 1;
      if (!validFieldIds.has(fieldId)) {
        errors.push(`unknown_field:${link.domainId}:${fieldId}`);
      }
    }
    if (link.fieldIds.length === 0) errors.push(`empty_field_link:${key}`);
    linkedAcademies.add(link.academyId);
    linkedDomains.add(link.domainId);
  }

  for (const academyId of academyIds) {
    if (!linkedAcademies.has(academyId)) errors.push(`academy_without_human_mastery_links:${academyId}`);
  }

  return {
    errors,
    coverage: {
      academyCount: academyIds.size,
      linkedAcademyCount: linkedAcademies.size,
      domainCount: linkedDomains.size,
      fieldLinkCount
    }
  };
}
