const trustedAttestations = new WeakSet();
const liveRevocationVerifiers = new WeakSet();
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;
const freezeDeep = (value) => {
  if (value === null || typeof value !== 'object' || Object.isFrozen(value)) return value;
  for (const nested of Object.values(value)) freezeDeep(nested);
  return Object.freeze(value);
};

export const isTrustedClaimSupportAttestation = (value) =>
  isRecord(value) && trustedAttestations.has(value);

// Capability is module-private: callers cannot brand an arbitrary verifier.
export const hasLiveClaimSupportRevocation = (value) =>
  value !== null && typeof value === 'object' && liveRevocationVerifiers.has(value);


const ATTESTATION_PAYLOAD_FIELDS = Object.freeze([
  'schemaVersion',
  'issuer',
  'keyId',
  'assessment',
  'sourceId',
  'versionId',
  'claimId',
  'academyId',
  'conceptId',
  'excerptDigest',
  'excerptSelectorDigest',
  'issuedAt',
  'expiresAt'
]);

// Version 1 signs UTF-8 JSON with this fixed field order; unknown fields are excluded.
export function serializeClaimSupportAttestationPayload(payload) {
  if (!isRecord(payload)) throw new TypeError('invalid_attestation_payload');
  const canonical = {};
  for (const field of ATTESTATION_PAYLOAD_FIELDS) {
    if (!Object.hasOwn(payload, field)) throw new TypeError('missing_attestation_field:' + field);
    canonical[field] = payload[field];
  }
  return JSON.stringify(canonical);
}

const validTimestamp = (value) =>
  typeof value === 'string' && Number.isFinite(Date.parse(value));

const keyIdentity = (issuer, keyId) => JSON.stringify([issuer, keyId]);
const decodeBase64 = (value) => {
  if (typeof atob === 'function') return Uint8Array.from(atob(value), (char) => char.charCodeAt(0));
  throw new TypeError('base64_decoder_unavailable');
};
const pemBytes = (pem) => {
  const body = pem.replace(/-----BEGIN PUBLIC KEY-----|-----END PUBLIC KEY-----|\s/g, '');
  return decodeBase64(body);
};

export function createClaimSupportAttestationVerifier({ trustedKeys = [], trustedKeyResolver = null, now = () => new Date() } = {}) {
  if (!Array.isArray(trustedKeys) || (trustedKeyResolver !== null && typeof trustedKeyResolver !== 'function')) throw new TypeError('invalid_trusted_key_configuration');

  const staticKeys = new Map();
  for (const key of trustedKeys) {
    if (!isRecord(key) || !isNonEmptyString(key.issuer) ||
        !isNonEmptyString(key.keyId) || !isNonEmptyString(key.publicKeyPem)) {
      throw new TypeError('invalid_trusted_key_record');
    }
    const identity = keyIdentity(key.issuer, key.keyId);
    if (staticKeys.has(identity)) throw new TypeError('duplicate_trusted_key');
    staticKeys.set(identity, Object.freeze({
      issuer: key.issuer,
      keyId: key.keyId,
      publicKeyPem: key.publicKeyPem,
      revokedAt: key.revokedAt ?? null,
      notBefore: key.notBefore ?? null
    }));
  }

  const verifier = Object.freeze({
    async verify(envelope, evidence) {
      const currentValue = typeof now === 'function' ? now() : now;
      const currentTime = currentValue instanceof Date ? currentValue.getTime() : Date.parse(currentValue);
      if (!Number.isFinite(currentTime)) return { status: 'invalid_verifier_time', attestation: null };
      if (!isRecord(envelope) || !isRecord(envelope.payload) || !isNonEmptyString(envelope.signature)) {
        return { status: 'invalid_envelope', attestation: null };
      }
      const payload = envelope.payload;
      if (payload.schemaVersion !== 1 || Object.keys(payload).some((field) => !ATTESTATION_PAYLOAD_FIELDS.includes(field)) || !isNonEmptyString(payload.issuer) ||
          !isNonEmptyString(payload.keyId) ||
          !['supported', 'unsupported'].includes(payload.assessment) ||
          !['sourceId', 'versionId', 'claimId', 'academyId', 'conceptId', 'excerptDigest', 'excerptSelectorDigest'].every((field) => isNonEmptyString(payload[field])) ||
          !/^[a-f0-9]{64}$/i.test(payload.excerptDigest) ||
          !/^[a-f0-9]{64}$/i.test(payload.excerptSelectorDigest) ||
          !validTimestamp(payload.issuedAt) || !validTimestamp(payload.expiresAt)) {
        return { status: 'invalid_payload', attestation: null };
      }

      let currentKeys = [...staticKeys.values()];
      if (trustedKeyResolver) {
        try {
          const resolved = await trustedKeyResolver();
          if (!Array.isArray(resolved)) return { status: 'trusted_key_set_unavailable', attestation: null };
          currentKeys = resolved;
        } catch {
          return { status: 'trusted_key_set_unavailable', attestation: null };
        }
      }
      const keys = new Map();
      for (const candidate of currentKeys) {
        if (!isRecord(candidate) || !isNonEmptyString(candidate.issuer) || !isNonEmptyString(candidate.keyId) || !isNonEmptyString(candidate.publicKeyPem)) return { status: 'trusted_key_set_invalid', attestation: null };
        const identity = keyIdentity(candidate.issuer, candidate.keyId);
        if (keys.has(identity)) return { status: 'trusted_key_set_invalid', attestation: null };
        keys.set(identity, candidate);
      }
      const key = keys.get(keyIdentity(payload.issuer, payload.keyId));
      if (!key) return { status: 'untrusted_key', attestation: null };
      if (key.revokedAt && (!validTimestamp(key.revokedAt) || Date.parse(key.revokedAt) <= currentTime)) {
        return { status: 'key_revoked', attestation: null };
      }
      if (key.notBefore && (!validTimestamp(key.notBefore) || Date.parse(key.notBefore) > currentTime)) {
        return { status: 'key_not_yet_valid', attestation: null };
      }
      if (Date.parse(payload.issuedAt) > currentTime) return { status: 'attestation_not_yet_valid', attestation: null };
      if (Date.parse(payload.expiresAt) <= currentTime) return { status: 'attestation_expired', attestation: null };

      if (!isRecord(evidence) ||
          ['sourceId', 'versionId', 'claimId', 'academyId', 'conceptId'].some((field) => payload[field] !== evidence[field]) ||
          payload.excerptDigest !== evidence.excerptDigest ||
          payload.excerptSelectorDigest !== evidence.excerptSelectorDigest) {
        return { status: 'evidence_mismatch', attestation: null };
      }
      if (evidence.status !== 'resolved' || evidence.freshnessStatus !== 'fresh' ||
          evidence.excerptIntegrity !== 'verified') {
        return { status: 'evidence_not_eligible', attestation: null };
      }

      let signatureValid = false;
      try {
        const subtle = globalThis.crypto?.subtle;
        if (!subtle) return { status: 'crypto_unavailable', attestation: null };
        const importedKey = await subtle.importKey('spki', pemBytes(key.publicKeyPem), { name: 'Ed25519' }, false, ['verify']);
        signatureValid = await subtle.verify(
          { name: 'Ed25519' },
          importedKey,
          decodeBase64(envelope.signature),
          new TextEncoder().encode(serializeClaimSupportAttestationPayload(payload))
        );
      } catch {
        signatureValid = false;
      }
      if (!signatureValid) return { status: 'invalid_signature', attestation: null };

      const attestation = freezeDeep({
        status: 'verified',
        issuer: payload.issuer,
        keyId: payload.keyId,
        assessment: payload.assessment,
        sourceId: payload.sourceId,
        versionId: payload.versionId,
        claimId: payload.claimId,
        academyId: payload.academyId,
        conceptId: payload.conceptId,
        excerptDigest: payload.excerptDigest,
        excerptSelectorDigest: payload.excerptSelectorDigest,
        issuedAt: payload.issuedAt,
        expiresAt: payload.expiresAt
      });
      trustedAttestations.add(attestation);
      return { status: 'verified', attestation };
    }
  });
  // Caller-supplied key sources are not authenticated trust authorities.
  // No verifier created through this public factory can authorize tutor claims.
  return verifier;
}
