const MAX_DURATION = 24 * 60 * 60;

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function invalid(status, timeline, extra = {}) {
  return { status, timeline, ...extra };
}

export function createSimulationTimeline(input = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { status: 'invalid_timeline', errors: ['timeline_input_must_be_object'] };
  }
  const { duration, initialTime = 0, playbackRate = 1 } = input;
  if (!isFiniteNumber(duration) || duration <= 0 || duration > MAX_DURATION ||
      !isFiniteNumber(initialTime) || initialTime < 0 || initialTime > duration) {
    return { status: 'invalid_timeline', errors: ['duration_or_initial_time_out_of_range'] };
  }
  if (!isFiniteNumber(playbackRate) || playbackRate <= 0 || playbackRate > 16) {
    return { status: 'invalid_playback_rate', errors: ['playback_rate_out_of_range'] };
  }
  return {
    status: 'paused',
    time: initialTime,
    duration,
    playbackRate,
    lastTimestamp: null
  };
}

export function playSimulationTimeline({ timeline, timestamp } = {}) {
  if (!timeline || !['paused', 'completed'].includes(timeline.status) ||
      !isFiniteNumber(timeline.time) || !isFiniteNumber(timeline.duration) ||
      timeline.duration <= 0 || timeline.time < 0 || timeline.time > timeline.duration ||
      !isFiniteNumber(timeline.playbackRate) || timeline.playbackRate <= 0 || timeline.playbackRate > 16) {
    return invalid('invalid_timeline_state', timeline);
  }
  if (!isFiniteNumber(timestamp) || timestamp < 0) {
    return invalid('invalid_timestamp', timeline);
  }
  const time = timeline.status === 'completed' ? 0 : timeline.time;
  return {
    status: 'playing',
    timeline: {
      ...timeline,
      status: 'playing',
      time,
      lastTimestamp: timestamp
    }
  };
}

export function advanceSimulationTimeline({ timeline, timestamp } = {}) {
  if (!timeline || timeline.status !== 'playing') return invalid('timeline_not_playing', timeline);
  if (!isFiniteNumber(timeline.lastTimestamp) || !isFiniteNumber(timestamp) || timestamp < 0 || timestamp < timeline.lastTimestamp) {
    return invalid('invalid_timestamp', timeline);
  }
  const elapsedSeconds = (timestamp - timeline.lastTimestamp) / 1000;
  const nextTime = Math.min(timeline.duration, timeline.time + elapsedSeconds * timeline.playbackRate);
  const completed = nextTime >= timeline.duration;
  return {
    status: completed ? 'completed' : 'playing',
    timeline: {
      ...timeline,
      status: completed ? 'completed' : 'playing',
      time: nextTime,
      lastTimestamp: completed ? null : timestamp
    }
  };
}

export function pauseSimulationTimeline({ timeline, timestamp } = {}) {
  if (!timeline || timeline.status !== 'playing') return invalid('timeline_not_playing', timeline);
  const advanced = advanceSimulationTimeline({ timeline, timestamp });
  if (!['playing', 'completed'].includes(advanced.status)) return advanced;
  if (advanced.status === 'completed') return advanced;
  return {
    status: 'paused',
    timeline: {
      ...advanced.timeline,
      status: 'paused',
      lastTimestamp: null
    }
  };
}

export function seekSimulationTimeline({ timeline, time, timestamp } = {}) {
  if (!timeline || !['paused', 'playing', 'completed'].includes(timeline.status)) {
    return invalid('invalid_timeline_state', timeline);
  }
  if (!isFiniteNumber(time) || time < 0 || time > timeline.duration) {
    return invalid('invalid_time', timeline);
  }
  if (timeline.status === 'playing' && (!isFiniteNumber(timeline.lastTimestamp) || !isFiniteNumber(timestamp) || timestamp < 0 || timestamp < timeline.lastTimestamp)) {
    return invalid('invalid_timestamp', timeline);
  }
  const status = timeline.status === 'completed' ? 'paused' : timeline.status;
  return {
    status,
    timeline: {
      ...timeline,
      status,
      time,
      lastTimestamp: status === 'playing' ? timestamp : null
    }
  };
}

export function resetSimulationTimeline({ timeline } = {}) {
  if (!timeline || !isFiniteNumber(timeline.duration) || timeline.duration <= 0) {
    return invalid('invalid_timeline_state', timeline);
  }
  return {
    status: 'paused',
    timeline: {
      ...timeline,
      status: 'paused',
      time: 0,
      lastTimestamp: null
    }
  };
}

export function setSimulationPlaybackRate({ timeline, playbackRate, timestamp } = {}) {
  if (!timeline || !['paused', 'playing', 'completed'].includes(timeline.status)) {
    return invalid('invalid_timeline_state', timeline);
  }
  if (!isFiniteNumber(playbackRate) || playbackRate <= 0 || playbackRate > 16) {
    return invalid('invalid_playback_rate', timeline);
  }
  if (timeline.status === 'playing') {
    if (!isFiniteNumber(timestamp) || timestamp < 0 || timestamp < timeline.lastTimestamp) {
      return invalid('invalid_timestamp', timeline);
    }
    const advanced = advanceSimulationTimeline({ timeline, timestamp });
    if (!['playing', 'completed'].includes(advanced.status)) return advanced;
    if (advanced.status === 'completed') return advanced;
    return {
      status: 'playing',
      timeline: { ...advanced.timeline, playbackRate }
    };
  }
  return {
    status: timeline.status,
    timeline: { ...timeline, playbackRate }
  };
}
