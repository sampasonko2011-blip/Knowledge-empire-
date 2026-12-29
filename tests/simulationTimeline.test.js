import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSimulationTimeline,
  playSimulationTimeline,
  advanceSimulationTimeline,
  pauseSimulationTimeline,
  seekSimulationTimeline,
  resetSimulationTimeline,
  setSimulationPlaybackRate
} from '../src/engines/simulationTimeline.js';

test('creates a paused timeline at the requested initial time', () => {
  const timeline = createSimulationTimeline({ duration: 12, initialTime: 3 });
  assert.equal(timeline.status, 'paused');
  assert.equal(timeline.time, 3);
  assert.equal(timeline.duration, 12);
});

test('rejects invalid duration and initial time', () => {
  assert.equal(createSimulationTimeline({ duration: 0 }).status, 'invalid_timeline');
  assert.equal(createSimulationTimeline({ duration: 5, initialTime: 6 }).status, 'invalid_timeline');
});

test('advances from elapsed timestamps rather than assuming a fixed frame rate', () => {
  let timeline = createSimulationTimeline({ duration: 10 });
  timeline = playSimulationTimeline({ timeline, timestamp: 1000 }).timeline;
  timeline = advanceSimulationTimeline({ timeline, timestamp: 1375 }).timeline;
  assert.equal(timeline.time, 0.375);
  timeline = advanceSimulationTimeline({ timeline, timestamp: 2000 }).timeline;
  assert.equal(timeline.time, 1);
});

test('pauses at the timestamp supplied and does not advance while paused', () => {
  let timeline = createSimulationTimeline({ duration: 10 });
  timeline = playSimulationTimeline({ timeline, timestamp: 500 }).timeline;
  timeline = pauseSimulationTimeline({ timeline, timestamp: 1500 }).timeline;
  assert.equal(timeline.status, 'paused');
  assert.equal(timeline.time, 1);
  timeline = advanceSimulationTimeline({ timeline, timestamp: 2500 }).timeline;
  assert.equal(timeline.time, 1);
});

test('clamps at duration and marks the timeline completed', () => {
  let timeline = createSimulationTimeline({ duration: 2 });
  timeline = playSimulationTimeline({ timeline, timestamp: 0 }).timeline;
  const result = advanceSimulationTimeline({ timeline, timestamp: 2500 });
  assert.equal(result.timeline.time, 2);
  assert.equal(result.timeline.status, 'completed');
});

test('seeks to a bounded time and preserves active playback when appropriate', () => {
  let timeline = createSimulationTimeline({ duration: 8 });
  timeline = playSimulationTimeline({ timeline, timestamp: 100 }).timeline;
  timeline = seekSimulationTimeline({ timeline, time: 5, timestamp: 900 }).timeline;
  assert.equal(timeline.time, 5);
  assert.equal(timeline.status, 'playing');
  assert.equal(timeline.lastTimestamp, 900);
  assert.equal(seekSimulationTimeline({ timeline, time: 9, timestamp: 900 }).status, 'invalid_time');
});

test('reset returns to the beginning and pauses playback', () => {
  let timeline = createSimulationTimeline({ duration: 8 });
  timeline = playSimulationTimeline({ timeline, timestamp: 100 }).timeline;
  timeline = advanceSimulationTimeline({ timeline, timestamp: 1100 }).timeline;
  const reset = resetSimulationTimeline({ timeline });
  assert.equal(reset.status, 'paused');
  assert.equal(reset.timeline.time, 0);
  assert.equal(reset.timeline.status, 'paused');
  assert.equal(reset.timeline.lastTimestamp, null);
});

test('playback rate scales elapsed simulation time and is validated', () => {
  let timeline = createSimulationTimeline({ duration: 10 });
  timeline = setSimulationPlaybackRate({ timeline, playbackRate: 2 }).timeline;
  timeline = playSimulationTimeline({ timeline, timestamp: 1000 }).timeline;
  timeline = advanceSimulationTimeline({ timeline, timestamp: 1500 }).timeline;
  assert.equal(timeline.time, 1);
  assert.equal(setSimulationPlaybackRate({ timeline, playbackRate: 0 }).status, 'invalid_playback_rate');
});

test('rejects non-monotonic timestamps without corrupting timeline state', () => {
  let timeline = createSimulationTimeline({ duration: 10 });
  timeline = playSimulationTimeline({ timeline, timestamp: 1000 }).timeline;
  const result = advanceSimulationTimeline({ timeline, timestamp: 900 });
  assert.equal(result.status, 'invalid_timestamp');
  assert.equal(result.timeline.time, 0);
  assert.equal(result.timeline.lastTimestamp, 1000);
});

test('returns a structured error for null timeline creation input', () => {
  assert.doesNotThrow(() => createSimulationTimeline(null));
  assert.equal(createSimulationTimeline(null).status, 'invalid_timeline');
});

test('changing playback rate while playing first accounts for elapsed time at the old rate', () => {
  let timeline = createSimulationTimeline({ duration: 10 });
  timeline = playSimulationTimeline({ timeline, timestamp: 1000 }).timeline;
  timeline = setSimulationPlaybackRate({ timeline, playbackRate: 2, timestamp: 1500 }).timeline;
  timeline = advanceSimulationTimeline({ timeline, timestamp: 2000 }).timeline;
  assert.equal(timeline.time, 1.5);
  assert.equal(timeline.playbackRate, 2);
});

test('rejects playback-rate changes with an invalid timestamp while playing', () => {
  let timeline = createSimulationTimeline({ duration: 10 });
  timeline = playSimulationTimeline({ timeline, timestamp: 1000 }).timeline;
  const result = setSimulationPlaybackRate({ timeline, playbackRate: 2, timestamp: 900 });
  assert.equal(result.status, 'invalid_timestamp');
  assert.equal(result.timeline.time, 0);
  assert.equal(result.timeline.playbackRate, 1);
});

test('rejects a playing timeline without a finite timestamp anchor', () => {
  const timeline = {
    status: 'playing',
    time: 1,
    duration: 10,
    playbackRate: 1,
    lastTimestamp: null
  };
  const result = advanceSimulationTimeline({ timeline, timestamp: 2000 });
  assert.equal(result.status, 'invalid_timestamp');
  assert.equal(result.timeline, timeline);
  assert.equal(Number.isNaN(result.timeline.time), false);
});

test('rejects seeking while playing without a finite timestamp anchor', () => {
  const timeline = {
    status: 'playing',
    time: 1,
    duration: 10,
    playbackRate: 1,
    lastTimestamp: null
  };
  const result = seekSimulationTimeline({ timeline, time: 4, timestamp: 2000 });
  assert.equal(result.status, 'invalid_timestamp');
  assert.equal(result.timeline, timeline);
});

test('rejects playback-rate changes without a finite timestamp anchor while playing', () => {
  const timeline = {
    status: 'playing',
    time: 1,
    duration: 10,
    playbackRate: 1,
    lastTimestamp: null
  };
  const result = setSimulationPlaybackRate({ timeline, playbackRate: 2, timestamp: 2000 });
  assert.equal(result.status, 'invalid_timestamp');
  assert.equal(result.timeline, timeline);
});

test('rejects invalid operations without mutating the original timeline', () => {
  const timeline = {
    status: 'playing',
    time: 1,
    duration: 10,
    playbackRate: 1,
    lastTimestamp: 1000
  };
  const snapshot = structuredClone(timeline);
  const result = advanceSimulationTimeline({ timeline, timestamp: 900 });
  assert.equal(result.status, 'invalid_timestamp');
  assert.deepEqual(timeline, snapshot);
});

test('resuming after pause starts from the paused time without a time jump', () => {
  let timeline = createSimulationTimeline({ duration: 10 });
  timeline = playSimulationTimeline({ timeline, timestamp: 1000 }).timeline;
  timeline = pauseSimulationTimeline({ timeline, timestamp: 3000 }).timeline;
  assert.equal(timeline.time, 2);
  timeline = playSimulationTimeline({ timeline, timestamp: 9000 }).timeline;
  assert.equal(timeline.time, 2);
  timeline = advanceSimulationTimeline({ timeline, timestamp: 9500 }).timeline;
  assert.equal(timeline.time, 2.5);
});

test('restarting a completed timeline begins at zero', () => {
  let timeline = createSimulationTimeline({ duration: 2 });
  timeline = playSimulationTimeline({ timeline, timestamp: 1000 }).timeline;
  timeline = advanceSimulationTimeline({ timeline, timestamp: 4000 }).timeline;
  assert.equal(timeline.status, 'completed');
  const restarted = playSimulationTimeline({ timeline, timestamp: 5000 });
  assert.equal(restarted.status, 'playing');
  assert.equal(restarted.timeline.time, 0);
  assert.equal(restarted.timeline.lastTimestamp, 5000);
});

test('rejects playback-rate changes when a playing timeline has no timestamp anchor', () => {
  const timeline = {
    status: 'playing',
    time: 1,
    duration: 10,
    playbackRate: 1,
    lastTimestamp: null
  };
  const result = setSimulationPlaybackRate({ timeline, playbackRate: 2, timestamp: 2000 });
  assert.equal(result.status, 'invalid_timestamp');
  assert.equal(result.timeline, timeline);
});

test('pausing exactly at the duration preserves the completed state', () => {
  let timeline = createSimulationTimeline({ duration: 2 });
  timeline = playSimulationTimeline({ timeline, timestamp: 1000 }).timeline;
  const result = pauseSimulationTimeline({ timeline, timestamp: 3000 });
  assert.equal(result.status, 'completed');
  assert.equal(result.timeline.status, 'completed');
  assert.equal(result.timeline.time, 2);
  assert.equal(result.timeline.lastTimestamp, null);
});

test('rejects playing a paused timeline with an invalid stored time without mutation', () => {
  const timeline = {
    status: 'paused',
    time: Number.NaN,
    duration: 10,
    playbackRate: 1,
    lastTimestamp: null
  };
  const result = playSimulationTimeline({ timeline, timestamp: 2000 });
  assert.equal(result.status, 'invalid_timeline_state');
  assert.equal(result.timeline, timeline);
  assert.equal(Number.isNaN(timeline.time), true);
});
