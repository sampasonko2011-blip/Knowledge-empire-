import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAcademyExpertReasoningProtocol, createAcademyReasoningProtocolRegistry } from '../src/engines/academyReasoningProtocols.js';

const validProtocol = () => ({
  protocolVersion: '1.0.0',
  academyId: 'mathematiques',
  methods: ['formal-proof', 'mathematical-modelling'],
  evidenceCriteria: ['valid-derivation', 'defined-assumptions'],
  verificationChecks: ['independent-recalculation', 'boundary-check'],
  limitations: ['requires-explicit-assumptions'],
  escalationTriggers: ['empirical-data-required']
});

test('accepts a complete discipline-specific reasoning protocol for a known academy', () => {
  const result = validateAcademyExpertReasoningProtocol(validProtocol(), {
    knownAcademyIds: ['mathematiques']
  });

  assert.equal(result.valid, true, result.errors?.join('; '));
});

test('rejects protocols that omit evidence criteria', () => {
  const protocol = validProtocol();
  protocol.evidenceCriteria = [];

  const result = validateAcademyExpertReasoningProtocol(protocol, {
    knownAcademyIds: ['mathematiques']
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('reasoning_evidence_criteria_required'));
});

test('rejects protocols assigned to an unknown academy', () => {
  const protocol = validProtocol();
  protocol.academyId = 'unknown-academy';

  const result = validateAcademyExpertReasoningProtocol(protocol, {
    knownAcademyIds: ['mathematiques']
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('unknown_reasoning_protocol_academy:unknown-academy'));
});

test('rejects protocols without explicit limitations and escalation triggers', () => {
  const protocol = validProtocol();
  protocol.limitations = [];
  protocol.escalationTriggers = [];

  const result = validateAcademyExpertReasoningProtocol(protocol, {
    knownAcademyIds: ['mathematiques']
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.includes('reasoning_protocol_limitations_required'));
  assert.ok(result.errors.includes('reasoning_protocol_escalation_triggers_required'));
});


test('registers every canonical academy protocol with an explicit version', () => {
  const registry = createAcademyReasoningProtocolRegistry();
  const protocols = registry.list();

  assert.equal(protocols.length, 16);
  for (const protocol of protocols) {
    assert.equal(typeof protocol.protocolVersion, 'string', protocol.academyId);
    assert.ok(protocol.protocolVersion.trim().length > 0, protocol.academyId);
  }
});
