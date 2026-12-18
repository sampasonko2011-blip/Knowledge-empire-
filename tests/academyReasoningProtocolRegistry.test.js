import test from 'node:test';
import assert from 'node:assert/strict';
import { academies } from '../src/data/academies.js';
import { createAcademyReasoningProtocolRegistry } from '../src/engines/academyReasoningProtocols.js';

test('provides one validated reasoning protocol for every canonical academy', () => {
  const registry = createAcademyReasoningProtocolRegistry();
  const protocols = registry.list();

  assert.equal(protocols.length, academies.length);
  assert.deepEqual(
    protocols.map(({ academyId }) => academyId).sort(),
    academies.map(({ id }) => id).sort()
  );

  for (const protocol of protocols) {
    assert.ok(protocol.methods.length > 0, protocol.academyId);
    assert.ok(protocol.evidenceCriteria.length > 0, protocol.academyId);
    assert.ok(protocol.verificationChecks.length > 0, protocol.academyId);
    assert.ok(protocol.limitations.length > 0, protocol.academyId);
    assert.ok(protocol.escalationTriggers.length > 0, protocol.academyId);
  }
});

test('returns defensive copies so callers cannot mutate registered protocols', () => {
  const registry = createAcademyReasoningProtocolRegistry();
  const protocol = registry.get('mathematiques');
  protocol.methods.push('unreviewed-method');

  assert.equal(registry.get('mathematiques').methods.includes('unreviewed-method'), false);
});

test('returns no protocol for an unknown academy', () => {
  const registry = createAcademyReasoningProtocolRegistry();
  assert.equal(registry.get('unknown-academy'), undefined);
});
