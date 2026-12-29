import { getMotionStateAtTime } from './motionPilotEngine.js';

export function getMotionPlaybackFrame({ motionInput, timeline } = {}) {
  if (!timeline || typeof timeline !== 'object' ||
      !Number.isFinite(timeline.time) ||
      !Number.isFinite(timeline.duration) ||
      timeline.duration <= 0 ||
      timeline.time < 0 ||
      timeline.time > timeline.duration ||
      !['paused', 'playing', 'completed'].includes(timeline.status)) {
    return { status: 'invalid_timeline', errors: ['valid_timeline_state_required'] };
  }

  const result = getMotionStateAtTime(motionInput, timeline.time);
  if (result.status !== 'success') {
    return { status: 'invalid_motion_frame', errors: result.errors ?? [result.status] };
  }

  return {
    status: 'success',
    time: result.state.time,
    duration: timeline.duration,
    progress: timeline.time / timeline.duration,
    state: result.state
  };
}
