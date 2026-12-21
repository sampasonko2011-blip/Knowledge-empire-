const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);

const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

const clone = (value) => {
  if (Array.isArray(value)) return value.map(clone);
  if (!isRecord(value)) return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clone(item)]));
};

const deepFreeze = (value) => {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  for (const item of Object.values(value)) deepFreeze(item);
  return value;
};

const validateDigest = (digest, field) => {
  if (!isRecord(digest) || digest.algorithm !== 'sha-256') {
    throw new TypeError('unsupported_digest_algorithm');
  }
  if (typeof digest.value !== 'string' || !/^[a-f0-9]{64}$/i.test(digest.value)) {
    throw new TypeError(`invalid_digest:${field}`);
  }
};

const validateSource = (source) => {
  if (!isRecord(source)) throw new TypeError('source_record_required');
  if (!isNonEmptyString(source.sourceId) || source.sourceId.trim() !== source.sourceId) {
    throw new TypeError('source_identity_required');
  }
  if (!isNonEmptyString(source.sourceFamilyId) || source.sourceFamilyId.trim() !== source.sourceFamilyId) {
    throw new TypeError('source_family_identity_required');
  }
  if (!isNonEmptyString(source.versionId) || source.versionId.trim() !== source.versionId) {
    throw new TypeError('source_version_required');
  }
  for (const field of ['title', 'publisher', 'canonicalUrl', 'authority', 'normalizationVersion']) {
    if (!isNonEmptyString(source[field])) throw new TypeError(`source_${field}_required`);
  }
  if (!Array.isArray(source.academyIds) || source.academyIds.length === 0 ||
      source.academyIds.some((id) => !isNonEmptyString(id))) {
    throw new TypeError('source_academy_scope_required');
  }
  if (!Array.isArray(source.conceptIds) || source.conceptIds.length === 0 ||
      source.conceptIds.some((id) => !isNonEmptyString(id))) {
    throw new TypeError('source_concept_scope_required');
  }
  if (!['candidate', 'approved', 'contested', 'withdrawn', 'invalidated', 'superseded'].includes(source.lifecycleStatus)) {
    throw new TypeError('invalid_source_lifecycle_status');
  }
  for (const field of ['publishedAt', 'capturedAt']) {
    if (!Number.isFinite(Date.parse(source[field]))) throw new TypeError(`invalid_source_timestamp:${field}`);
  }
  validateDigest(source.artifactDigest, 'artifactDigest');
  validateDigest(source.normalizedTextDigest, 'normalizedTextDigest');
  if (source.normalizedText !== undefined && typeof source.normalizedText !== 'string') {
    throw new TypeError('invalid_normalized_text');
  }
};

export function createSourceRegistry() {
  const versionsBySource = new Map();

  return Object.freeze({
    register(input) {
      validateSource(input);
      const source = deepFreeze(clone(input));
      let versions = versionsBySource.get(source.sourceId);
      if (!versions) {
        versions = new Map();
        versionsBySource.set(source.sourceId, versions);
      }
      const existing = versions.get(source.versionId);
      if (existing) {
        if (JSON.stringify(existing) !== JSON.stringify(source)) {
          throw new TypeError('source_version_conflict');
        }
        return { status: 'already_registered', source: existing };
      }
      versions.set(source.versionId, source);
      return { status: 'registered', source };
    },

    get(sourceId, versionId) {
      return versionsBySource.get(sourceId)?.get(versionId) ?? null;
    },

    listVersions(sourceId) {
      return [...(versionsBySource.get(sourceId)?.values() ?? [])];
    }
  });
}
