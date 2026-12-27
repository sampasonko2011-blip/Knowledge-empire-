import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAssembly,
  placeComponent,
  removeComponent,
  inspectAssembly,
  runAssemblyTest
} from '../src/games/prototypeForgeAssembly.js';

test('creates an empty assembly with four named engineering stations', () => {
  const assembly = createAssembly();
  assert.deepEqual(Object.keys(assembly.slots), ['battery', 'housing', 'light', 'switch']);
  assert.equal(assembly.status, 'building');
});

test('places only known components into their matching station', () => {
  const assembly = createAssembly();
  const next = placeComponent(assembly, 'battery', 'compact-cell');
  assert.equal(next.slots.battery, 'compact-cell');
  assert.equal(assembly.slots.battery, null);
  assert.equal(placeComponent(next, 'battery', 'not-a-part').status, 'invalid_action');
  assert.equal(placeComponent(next, 'housing', 'compact-cell').status, 'invalid_action');
});

test('supports replacing and removing a component without mutating prior assembly state', () => {
  const first = placeComponent(createAssembly(), 'battery', 'compact-cell');
  const second = placeComponent(first, 'battery', 'basic-cell');
  const third = removeComponent(second, 'battery');
  assert.equal(first.slots.battery, 'compact-cell');
  assert.equal(second.slots.battery, 'basic-cell');
  assert.equal(third.slots.battery, null);
});

test('inspection exposes unresolved stations and design trade-offs before testing', () => {
  const assembly = placeComponent(createAssembly(), 'battery', 'basic-cell');
  const inspection = inspectAssembly(assembly);
  assert.equal(inspection.ready, false);
  assert.deepEqual(inspection.missingSlots, ['housing', 'light', 'switch']);
  assert.ok(inspection.tradeOffs.some(item => item.id === 'runtime'));
});

test('test bench refuses incomplete assemblies and reports requirement evidence for complete ones', () => {
  const incomplete = runAssemblyTest(createAssembly());
  assert.equal(incomplete.status, 'incomplete');
  let assembly = createAssembly();
  assembly = placeComponent(assembly, 'battery', 'compact-cell');
  assembly = placeComponent(assembly, 'housing', 'reinforced-polymer');
  assembly = placeComponent(assembly, 'light', 'efficient-led');
  assembly = placeComponent(assembly, 'switch', 'sealed-switch');
  const result = runAssemblyTest(assembly);
  assert.equal(result.status, 'tested');
  assert.equal(result.passedCount, 5);
  assert.equal(result.score, 100);
  assert.ok(result.evidence.every(item => typeof item.explanation === 'string' && item.explanation.length > 0));
});

test('inspection rejects unknown component ids even when every station is occupied', () => {
  const assembly = {
    ...createAssembly(),
    slots: {
      battery: 'not-a-real-cell',
      housing: 'reinforced-polymer',
      light: 'efficient-led',
      switch: 'sealed-switch'
    }
  };
  const inspection = inspectAssembly(assembly);
  assert.equal(inspection.ready, false);
  assert.deepEqual(inspection.invalidSlots, ['battery']);
});

test('test bench refuses a corrupted component selection instead of scoring it', () => {
  const assembly = {
    ...createAssembly(),
    slots: {
      battery: 'compact-cell',
      housing: 'reinforced-polymer',
      light: 'unknown-light',
      switch: 'sealed-switch'
    }
  };
  const result = runAssemblyTest(assembly);
  assert.equal(result.status, 'invalid_design');
  assert.deepEqual(result.invalidSlots, ['light']);
});

test('inspection rejects malformed slot values instead of treating them as installed', () => {
  const assembly = {
    ...createAssembly(),
    slots: {
      battery: {},
      housing: 'reinforced-polymer',
      light: 'efficient-led',
      switch: 'sealed-switch'
    }
  };
  const inspection = inspectAssembly(assembly);
  assert.equal(inspection.ready, false);
  assert.deepEqual(inspection.invalidSlots, ['battery']);
});

test('inspection rejects unexpected station keys in a forged assembly object', () => {
  const assembly = {
    ...createAssembly(),
    slots: {
      battery: null,
      housing: null,
      light: null,
      switch: null,
      hiddenStation: 'unknown-module'
    }
  };
  const inspection = inspectAssembly(assembly);
  assert.equal(inspection.ready, false);
  assert.deepEqual(inspection.invalidStations, ['hiddenStation']);
});

test('removing a corrupted station component restores a valid editable assembly', () => {
  const assembly = {
    ...createAssembly(),
    slots: {
      battery: 'unknown-cell',
      housing: 'reinforced-polymer',
      light: 'efficient-led',
      switch: 'sealed-switch'
    }
  };
  const repaired = removeComponent(assembly, 'battery');
  const inspection = inspectAssembly(repaired);
  assert.equal(inspection.invalidSlots.length, 0);
  assert.deepEqual(inspection.missingSlots, ['battery']);
  assert.equal(inspection.ready, false);
});
test('removing a known station repairs an assembly with an unexpected station key', () => {
  const assembly = {
    ...createAssembly(),
    slots: {
      battery: 'unknown-cell',
      housing: 'reinforced-polymer',
      light: 'efficient-led',
      switch: 'sealed-switch',
      hiddenStation: 'unknown-module'
    }
  };
  const repaired = removeComponent(assembly, 'battery');
  const inspection = inspectAssembly(repaired);
  assert.deepEqual(inspection.invalidStations, []);
  assert.deepEqual(inspection.invalidSlots, []);
  assert.deepEqual(inspection.missingSlots, ['battery']);
});

test('test bench refuses forged station keys without assigning a score', () => {
  const assembly = {
    ...createAssembly(),
    slots: {
      battery: 'compact-cell',
      housing: 'reinforced-polymer',
      light: 'efficient-led',
      switch: 'sealed-switch',
      hiddenStation: 'unknown-module'
    }
  };
  const result = runAssemblyTest(assembly);
  assert.equal(result.status, 'invalid_design');
  assert.equal(result.score, 0);
  assert.deepEqual(result.invalidStations, ['hiddenStation']);
});

test('test bench maps failed requirements to the station that can repair them', () => {
  let assembly = createAssembly();
  assembly = placeComponent(assembly, 'battery', 'basic-cell');
  assembly = placeComponent(assembly, 'housing', 'light-shell');
  assembly = placeComponent(assembly, 'light', 'bright-led');
  assembly = placeComponent(assembly, 'switch', 'open-switch');

  const result = runAssemblyTest(assembly);
  assert.equal(result.status, 'tested');
  assert.deepEqual(result.diagnosis.map(item => item.station), [
    'battery', 'housing', 'light', 'switch'
  ]);
  assert.deepEqual(result.diagnosis.map(item => item.requirementId), [
    'runtime', 'durability', 'efficiency', 'control'
  ]);
  assert.ok(result.diagnosis.every(item => item.repairHint.length > 0));
});

test('test bench returns no repair diagnosis when the prototype meets every requirement', () => {
  let assembly = createAssembly();
  assembly = placeComponent(assembly, 'battery', 'compact-cell');
  assembly = placeComponent(assembly, 'housing', 'reinforced-polymer');
  assembly = placeComponent(assembly, 'light', 'efficient-led');
  assembly = placeComponent(assembly, 'switch', 'sealed-switch');

  const result = runAssemblyTest(assembly);
  assert.equal(result.outcome, 'meets_brief');
  assert.deepEqual(result.diagnosis, []);
});

test('test bench rejects malformed assembly shapes instead of classifying them as incomplete', () => {
  const malformed = {
    status: 'building',
    slots: {
      battery: 'compact-cell',
      housing: 'reinforced-polymer',
      light: 'efficient-led'
    },
    lastTest: null
  };
  const result = runAssemblyTest(malformed);
  assert.equal(result.status, 'invalid_design');
  assert.equal(result.score, 0);
  assert.match(result.explanation, /invalid/i);
});

test('placing a component in the wrong station is rejected without mutating the assembly', () => {
  const assembly = createAssembly();
  const result = placeComponent(assembly, 'housing', 'compact-cell');
  assert.equal(result.status, 'invalid_action');
  assert.match(result.error, /unknown station or incompatible component/i);
  assert.deepEqual(assembly, createAssembly());
  assert.deepEqual(result.slots, assembly.slots);
});
