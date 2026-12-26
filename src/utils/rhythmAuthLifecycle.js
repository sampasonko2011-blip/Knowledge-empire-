export function startRhythmAuthLifecycle({
  auth,
  loadProgress,
  onSession,
  onProgress,
  onStatus,
  schedule = callback => setTimeout(callback, 0)
}) {
  let active = true;
  let authRevision = 0;

  const refresh = async revision => {
    try {
      const snapshot = await loadProgress();
      if (!active || revision !== authRevision) return;
      onProgress(snapshot);
      onStatus('Authenticated · progress loaded from server.');
    } catch (error) {
      if (!active || revision !== authRevision) return;
      onStatus('Progress could not be loaded: ' + (error?.message ?? 'unknown error'));
    }
  };

  const { data: listener, error: listenerError } = auth.onAuthStateChange((_event, session) => {
    authRevision += 1;
    const revision = authRevision;
    if (!active) return;
    onSession(session);
    if (!session) {
      onStatus('Signed out · local practice only.');
      return;
    }
    schedule(() => {
      if (active && revision === authRevision) void refresh(revision);
    });
  });

  if (listenerError) {
    onStatus('Secure session listener unavailable: ' + listenerError.message);
  }

  const initialRevision = authRevision;
  Promise.resolve()
    .then(() => auth.getSession())
    .then(({ data, error }) => {
      if (!active || initialRevision !== authRevision) return;
      if (error) {
        onStatus('Secure session unavailable. Sign in to save progress.');
        return;
      }
      const session = data?.session ?? null;
      onSession(session);
      if (session) void refresh(initialRevision);
      else onStatus('Practice mode · sign in to save verified progression.');
    })
    .catch(error => {
      if (active && initialRevision === authRevision) {
        onStatus('Secure session unavailable: ' + (error?.message ?? 'unknown error'));
      }
    });

  return () => {
    active = false;
    authRevision += 1;
    listener?.subscription?.unsubscribe();
  };
}
