const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;
const clone = (value) => structuredClone(value);
const freezeDeep = (value) => {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(freezeDeep);
  }
  return value;
};
const validTimestamp = (value) => isNonEmptyString(value) && Number.isFinite(Date.parse(value));
const validVersion = (value) => typeof value === 'string' && /^\d+\.\d+\.\d+$/.test(value);
const validId = (value) => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);

function validateSkill(input, { domains, academies, links }) {
  if (!isRecord(input)) throw new TypeError('skill_record_required');
  if (!validId(input.id)) throw new TypeError('invalid_skill_id');
  if (!validVersion(input.version)) throw new TypeError('invalid_skill_version');
  for (const field of ['title', 'description']) {
    if (!isNonEmptyString(input[field])) throw new TypeError('skill_' + field + '_required');
  }
  const domain = domains.find((item) => item.id === input.domainId);
  if (!domain) throw new TypeError('unknown_domain');
  const field = domain.fields?.find((item) => item.id === input.fieldId);
  if (!field) throw new TypeError('unknown_field');
  if (!Array.isArray(input.academyIds) || input.academyIds.length === 0 ||
      new Set(input.academyIds).size !== input.academyIds.length) {
    throw new TypeError('academy_ids_required_and_unique');
  }
  for (const academyId of input.academyIds) {
    if (!academies.some((academy) => academy.id === academyId)) throw new TypeError('unknown_academy');
    const linked = links.some((link) =>
      link.academyId === academyId && link.domainId === input.domainId && link.fieldIds.includes(input.fieldId)
    );
    if (!linked) throw new TypeError('academy_field_link_missing');
  }
  if (!Array.isArray(input.prerequisites) || input.prerequisites.some((id) => !validId(id)) ||
      new Set(input.prerequisites).size !== input.prerequisites.length) {
    throw new TypeError('invalid_prerequisites');
  }
  if (!Array.isArray(input.sourceRefs) || input.sourceRefs.length === 0 ||
      input.sourceRefs.some((ref) => !isRecord(ref) || !isNonEmptyString(ref.sourceId) ||
        !isNonEmptyString(ref.versionId) || !isNonEmptyString(ref.claimId))) {
    throw new TypeError('source_refs_required');
  }
  if (!validTimestamp(input.reviewDueAt)) throw new TypeError('invalid_review_due_at');
  if (input.reviewedAt !== null && input.reviewedAt !== undefined && !validTimestamp(input.reviewedAt)) {
    throw new TypeError('invalid_reviewed_at');
  }
  if (input.status !== undefined && input.status !== 'candidate') {
    throw new TypeError('candidate_only_registration');
  }
}

export function createDynamicSkillRegistry({ domains = [], academies = [], links = [], now = new Date().toISOString() } = {}) {
  if (!Array.isArray(domains) || !Array.isArray(academies) || !Array.isArray(links)) {
    throw new TypeError('registry_taxonomy_inputs_required');
  }
  if (!validTimestamp(now)) throw new TypeError('invalid_registry_clock');
  const versionsById = new Map();

  function latest(id) {
    const versions = versionsById.get(id);
    if (!versions?.size) return null;
    return [...versions.values()].at(-1);
  }

  function assertPrerequisites(skill) {
    for (const prerequisiteId of skill.prerequisites) {
      if (!latest(prerequisiteId)) throw new TypeError('unknown_prerequisite');
    }
    const visiting = new Set();
    const visited = new Set();
    function visit(id) {
      if (visiting.has(id)) throw new TypeError('prerequisite_cycle');
      if (visited.has(id)) return;
      visiting.add(id);
      for (const next of latest(id)?.prerequisites ?? []) visit(next);
      visiting.delete(id);
      visited.add(id);
    }
    visit(skill.id);
  }

  return Object.freeze({
    register(input) {
      validateSkill(input, { domains, academies, links });
      const skill = clone({
        ...input,
        prerequisites: [...input.prerequisites],
        academyIds: [...input.academyIds],
        sourceRefs: input.sourceRefs.map((ref) => ({ ...ref })),
        reviewedAt: input.reviewedAt ?? null,
        status: 'candidate',
        evidenceStatus: 'unverified',
        reviewStatus: Date.parse(input.reviewDueAt) <= Date.parse(now) ? 'review_due' : 'current'
      });
      assertPrerequisites(skill);
      let versions = versionsById.get(skill.id);
      if (!versions) {
        versions = new Map();
        versionsById.set(skill.id, versions);
      }
      const existing = versions.get(skill.version);
      if (existing) {
        if (JSON.stringify(existing) !== JSON.stringify(skill)) throw new TypeError('skill_version_conflict');
        return { status: 'already_registered', skill: existing };
      }
      versions.set(skill.version, freezeDeep(skill));
      return { status: 'registered', skill: versions.get(skill.version) };
    },
    get(id, version) {
      return versionsById.get(id)?.get(version) ?? null;
    },
    listVersions(id) {
      return [...(versionsById.get(id)?.values() ?? [])];
    },
    list() {
      return [...versionsById.values()].flatMap((versions) => [...versions.values()]);
    }
  });
}
