import test from 'node:test';
import assert from 'node:assert/strict';
import { startRhythmAuthLifecycle } from '../src/utils/rhythmAuthLifecycle.js';

function deferred() {
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

test('auth event wins over a slower initial getSession response', async () => {
  const initial = deferred();
  let listener;
  const sessions = [];
  const progress = [];
  const scheduled = [];
  const auth = {
    onAuthStateChange: callback => { listener = callback; return { data: { subscription: { unsubscribe() {} } } }; },
    getSession: () => initial.promise
  };
  startRhythmAuthLifecycle({
    auth,
    loadProgress: async () => ({ unlocked_level: 2 }),
    onSession: session => sessions.push(session?.user?.id ?? null),
    onProgress: snapshot => progress.push(snapshot),
    onStatus() {},
    schedule: callback => scheduled.push(callback)
  });

  listener('SIGNED_IN', { user: { id: 'new-user' } });
  initial.resolve({ data: { session: { user: { id: 'stale-user' } } }, error: null });
  await Promise.resolve();
  await Promise.resolve();
  assert.deepEqual(sessions, ['new-user']);
  scheduled.forEach(callback => callback());
  await Promise.resolve();
  await Promise.resolve();
  assert.deepEqual(progress, [{ unlocked_level: 2 }]);
});

test('cleanup prevents delayed progress updates and unsubscribes', async () => {
  let listener;
  let unsubscribed = false;
  const scheduled = [];
  const sessions = [];
  const progress = [];
  const auth = {
    onAuthStateChange: callback => { listener = callback; return { data: { subscription: { unsubscribe() { unsubscribed = true; } } } }; },
    getSession: async () => ({ data: { session: null }, error: null })
  };
  const stop = startRhythmAuthLifecycle({
    auth,
    loadProgress: async () => ({ unlocked_level: 3 }),
    onSession: session => sessions.push(session),
    onProgress: snapshot => progress.push(snapshot),
    onStatus() {},
    schedule: callback => scheduled.push(callback)
  });
  await Promise.resolve();
  await Promise.resolve();
  listener('SIGNED_IN', { user: { id: 'learner' } });
  stop();
  scheduled.forEach(callback => callback());
  await Promise.resolve();
  assert.equal(unsubscribed, true);
  assert.deepEqual(progress, []);
});

test('failed progress refresh reports an error only for the current session', async () => {
  let listener;
  const scheduled = [];
  const statuses = [];
  const auth = {
    onAuthStateChange: callback => { listener = callback; return { data: { subscription: { unsubscribe() {} } } }; },
    getSession: async () => ({ data: { session: null }, error: null })
  };
  startRhythmAuthLifecycle({
    auth,
    loadProgress: async () => { throw new Error('offline'); },
    onSession() {},
    onProgress() {},
    onStatus: status => statuses.push(status),
    schedule: callback => scheduled.push(callback)
  });
  await Promise.resolve();
  await Promise.resolve();
  listener('SIGNED_IN', { user: { id: 'learner' } });
  scheduled.forEach(callback => callback());
  await Promise.resolve();
  await Promise.resolve();
  assert.ok(statuses.some(status => status.includes('offline')));
});


test('in-flight progress response is ignored after auth session changes', async () => {
  let listener;
  const first = deferred();
  const progress = [];
  let calls = 0;
  const auth = {
    onAuthStateChange: callback => { listener = callback; return { data: { subscription: { unsubscribe() {} } } }; },
    getSession: async () => ({ data: { session: null }, error: null })
  };
  const scheduled = [];
  startRhythmAuthLifecycle({
    auth,
    loadProgress: () => (++calls === 1 ? first.promise : Promise.resolve({ unlocked_level: 2 })),
    onSession() {},
    onProgress: snapshot => progress.push(snapshot),
    onStatus() {},
    schedule: callback => scheduled.push(callback)
  });
  await Promise.resolve();
  await Promise.resolve();
  listener('SIGNED_IN', { user: { id: 'first-user' } });
  scheduled.shift()();
  await Promise.resolve();
  listener('SIGNED_IN', { user: { id: 'second-user' } });
  scheduled.shift()();
  await Promise.resolve();
  await Promise.resolve();
  first.resolve({ unlocked_level: 1 });
  await Promise.resolve();
  await Promise.resolve();
  assert.deepEqual(progress, [{ unlocked_level: 2 }]);
});

test('in-flight progress response is ignored after lifecycle cleanup', async () => {
  const pending = deferred();
  let listener;
  let unsubscribed = false;
  const progress = [];
  const auth = {
    onAuthStateChange: callback => { listener = callback; return { data: { subscription: { unsubscribe() { unsubscribed = true; } } } }; },
    getSession: async () => ({ data: { session: { user: { id: 'learner' } } }, error: null })
  };
  const stop = startRhythmAuthLifecycle({
    auth,
    loadProgress: () => pending.promise,
    onSession() {},
    onProgress: snapshot => progress.push(snapshot),
    onStatus() {}
  });
  await Promise.resolve();
  await Promise.resolve();
  stop();
  pending.resolve({ unlocked_level: 3 });
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(unsubscribed, true);
  assert.deepEqual(progress, []);
});
