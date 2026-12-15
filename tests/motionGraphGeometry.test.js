import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGraphPolyline } from '../src/engines/motionGraphGeometry.js';

test('maps a graph series into a bounded SVG polyline while preserving sample order', () => {
  const points = buildGraphPolyline([{ time: 0, value: -2 }, { time: 1, value: 0 }, { time: 2, value: 2 }], {
    width: 300, height: 90, padding: 8
  });
  assert.deepEqual(points, [{ x: 8, y: 82 }, { x: 150, y: 45 }, { x: 292, y: 8 }]);
});

test('returns an empty series for invalid or insufficient graph data', () => {
  assert.deepEqual(buildGraphPolyline([]), []);
  assert.deepEqual(buildGraphPolyline([{ time: 0, value: Infinity }]), []);
  assert.deepEqual(buildGraphPolyline([{ time: 0, value: 1 }]), []);
});
