import { sha256 } from '@noble/hashes/sha2.js';

const sha256Hex = (value) => Array.from(sha256(new TextEncoder().encode(value)), (byte) => byte.toString(16).padStart(2, '0')).join('');

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

const trustedEvidenceResults = new WeakSet();

export const isTrustedEvidenceResult = (value) =>
  isRecord(value) && trustedEvidenceResults.has(value);

const deepFreeze = (value) => {
  if (value === null || typeof value !== 'object') return value;
  if (Object.isFrozen(value)) return value;
  for (const nested of Object.values(value)) deepFreeze(nested);
  return Object.freeze(value);
};

const codePoints = (value) => Array.from(value);
const digestText = (value, expectedDigest) => {
  if (typeof value !== 'string' || !isRecord(expectedDigest) ||
      expectedDigest.algorithm !== 'sha-256' ||
      !/^[a-f0-9]{64}$/i.test(expectedDigest.value ?? '')) return false;
  const actual = sha256Hex(value);
  return actual === expectedDigest.value.toLowerCase();
};

const resolveOne = (reference, registry, options) => {
  if (!isRecord(reference) || !isNonEmptyString(reference.sourceId)) {
    return { status: 'source_reference_invalid', claimSupport: 'unassessed', excerptIntegrity: 'unassessed', freshnessStatus: 'unknown', fallbackUsed: false, limitations: ['source_reference_invalid'] };
  }
  if (!isNonEmptyString(reference.versionId)) {
    return { status: 'version_required', claimSupport: 'unassessed', excerptIntegrity: 'unassessed', freshnessStatus: 'unknown', fallbackUsed: false, limitations: ['pinned_version_required'] };
  }
  if (!isNonEmptyString(reference.claimId)) {
    return { status: 'claim_link_required', claimSupport: 'unassessed', excerptIntegrity: 'unassessed', freshnessStatus: 'unknown', fallbackUsed: false, limitations: ['claim_link_required'] };
  }
  const source = registry?.get?.(reference.sourceId, reference.versionId);
  if (!source) {
    const anyVersion = registry?.listVersions?.(reference.sourceId) ?? [];
    return { status: anyVersion.length ? 'version_not_found' : 'source_not_found', claimSupport: 'unassessed', excerptIntegrity: 'unassessed', freshnessStatus: 'unknown', fallbackUsed: false, limitations: ['pinned_source_version_not_found'] };
  }

  const limitations = [];
  if (source.lifecycleStatus !== 'approved') {
    return { status: source.lifecycleStatus === 'withdrawn' ? 'source_withdrawn' : source.lifecycleStatus === 'contested' ? 'source_contested' : source.lifecycleStatus === 'invalidated' ? 'source_invalidated' : 'source_not_approved', sourceId: source.sourceId, versionId: source.versionId, claimSupport: 'unassessed', excerptIntegrity: 'unassessed', freshnessStatus: 'unknown', fallbackUsed: false, limitations: ['source_not_approved'] };
  }
  if (!source.academyIds.includes(reference.academyId) || !source.conceptIds.includes(reference.conceptId)) {
    return { status: 'scope_mismatch', sourceId: source.sourceId, versionId: source.versionId, claimSupport: 'unassessed', excerptIntegrity: 'unassessed', freshnessStatus: 'unknown', fallbackUsed: false, limitations: ['source_scope_mismatch'] };
  }

  const now = options.now instanceof Date ? options.now.getTime() : Date.now();
  const revalidatedAt = source.lastRevalidatedAt ? Date.parse(source.lastRevalidatedAt) : NaN;
  const maxAgeMs = (options.maxAgeDays ?? 365) * 24 * 60 * 60 * 1000;
  let freshnessStatus = 'unknown';
  if (Number.isFinite(revalidatedAt)) {
    freshnessStatus = now - revalidatedAt > maxAgeMs ? 'stale' : 'fresh';
  }
  if (freshnessStatus === 'unknown') limitations.push('freshness_unknown');
  if (freshnessStatus === 'stale') limitations.push('source_stale');

  let excerptIntegrity = 'unassessed';
  let excerptDigest = null;
  let excerptSelectorDigest = null;
  const text = source.normalizedText;
  const selector = reference.selector;
  if (!digestText(text, source.normalizedTextDigest) || !isRecord(selector) || !isRecord(selector.quote) || !isRecord(selector.position)) {
    limitations.push(text ? 'normalized_text_digest_mismatch_or_invalid' : 'excerpt_selector_or_text_unavailable');
  } else {
    const chars = codePoints(text);
    const { start, end } = selector.position;
    const exact = selector.quote.exact;
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end <= start || end > chars.length || !isNonEmptyString(exact)) {
      excerptIntegrity = 'mismatch';
    } else {
      const selected = chars.slice(start, end).join('');
      const prefix = selector.quote.prefix ?? '';
      const suffix = selector.quote.suffix ?? '';
      const prefixMatches = !prefix || chars.slice(Math.max(0, start - codePoints(prefix).length), start).join('') === prefix;
      const suffixMatches = !suffix || chars.slice(end, end + codePoints(suffix).length).join('') === suffix;
      excerptIntegrity = selected === exact && prefixMatches && suffixMatches ? 'verified' : 'mismatch';
      if (excerptIntegrity === 'verified') {
        excerptDigest = sha256Hex(selected);
        const canonicalSelector = JSON.stringify({
          start,
          end,
          exact,
          prefix,
          suffix
        });
        excerptSelectorDigest = sha256Hex(canonicalSelector);
      }
    }
  }
  if (excerptIntegrity !== 'verified') limitations.push('excerpt_integrity_not_verified');

  return {
    status: excerptIntegrity !== 'verified' ? 'excerpt_mismatch' : freshnessStatus === 'stale' ? 'source_stale' : freshnessStatus === 'unknown' ? 'freshness_unknown' : 'resolved',
    sourceId: source.sourceId,
    sourceFamilyId: source.sourceFamilyId,
    versionId: source.versionId,
    claimId: reference.claimId,
    academyId: reference.academyId,
    conceptId: reference.conceptId,
    authorityStatus: 'declared_not_independently_authenticated',
    provenanceStatus: isNonEmptyString(source.publisher) ? 'declared' : 'unknown',
    freshnessStatus,
    artifactIntegrity: 'unassessed_without_artifact_bytes',
    textIntegrity: 'unassessed_without_verified_normalized_text_digest',
    excerptIntegrity,
    excerptDigest,
    excerptSelectorDigest,
    claimSupport: 'unassessed',
    fallbackUsed: false,
    limitations
  };
};

export function resolveEvidence(references, registry, options = {}) {
  const list = Array.isArray(references) ? references : [references];
  if (!Array.isArray(list) || list.length === 0) {
    return deepFreeze({ status: 'evidence_required', items: [], limitations: ['evidence_required'] });
  }
  const items = list.map((reference) => resolveOne(reference, registry, options));
  const families = new Map();
  for (const item of items) {
    if (!item.sourceFamilyId) continue;
    families.set(item.sourceFamilyId, (families.get(item.sourceFamilyId) ?? 0) + 1);
  }
  const shared = [...families.values()].some((count) => count > 1);
  const limitations = [...new Set(items.flatMap((item) => item.limitations))];
  if (shared) limitations.push('shared_source_family_not_independent');
  const result = {
    status: items.every((item) => item.status === 'resolved') ? 'resolved' : 'unresolved',
    items,
    ...(items.length === 1 ? items[0] : {}),
    limitations: [...new Set(limitations)]
  };
  const immutableResult = deepFreeze(result);
  for (const item of immutableResult.items) trustedEvidenceResults.add(item);
  trustedEvidenceResults.add(immutableResult);
  return immutableResult;
}
