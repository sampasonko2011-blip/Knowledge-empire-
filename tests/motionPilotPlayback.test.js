import test from 'node:test';
import assert from 'node:assert/strict';
import { getMotionPlaybackFrame } from '../src/engines/motionPilotPlayback.js';
import { createSimulationTimeline, advanceSimulationTimeline, playSimulationTimeline } from '../src/engines/simulationTimeline.js';

const motionInput = {
  position: { x: 0, y: 0 },
  velocity: { x: 4, y: 6 },
  acceleration: { x: 2, y: -2 },
  duration: 3,
  samples: 61
};

test('maps the shared timeline clock to a precise physics state and normalized progress', () => {
  let timeline = createSimulationTimeline({ duration: 3 });
  timeline = playSimulationTimeline({ timeline, timestamp: 1000 }).timeline;
  timeline = advanceSimulationTimeline({ timeline, timestamp: 2500 }).timeline;

  const frame = getMotionPlaybackFrame({ motionInput, timeline });

  assert.equal(frame.status, 'success');
  assert.equal(frame.time, 1.5);
  assert.equal(frame.progress, 0.5);
  assert.deepEqual(frame.state.position, { x: 8.25, y: 6.75 });
  assert.deepEqual(frame.state.velocity, { x: 7, y: 3 });
});

test('rejects a timeline whose time is outside the physics model duration', () => {
  const timeline = createSimulationTimeline({ duration: 4, initialTime: 3.5 });
  const frame = getMotionPlaybackFrame({ motionInput, timeline });

  assert.equal(frame.status, 'invalid_motion_frame');
  assert.deepEqual(frame.errors, ['time_must_be_within_simulation_duration']);
});

test('rejects malformed playback state instead of inventing a frame', () => {
  const frame = getMotionPlaybackFrame({ motionInput, timeline: { time: NaN, duration: 3 } });

  assert.equal(frame.status, 'invalid_timeline');
});
