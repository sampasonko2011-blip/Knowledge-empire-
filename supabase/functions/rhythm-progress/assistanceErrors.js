export function mapRhythmAssistanceError(error) {
  if (!error) return null;

  if (error.code === '42501') {
    return {
      status: 403,
      body: { error: 'assistance_forbidden' }
    };
  }

  return {
    status: 500,
    body: { error: 'assistance_mark_failed' }
  };
}
