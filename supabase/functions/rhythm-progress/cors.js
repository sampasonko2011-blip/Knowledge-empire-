export function getRhythmCorsHeaders(origin, configuredOrigins = '') {
  const allowedOrigins = new Set(
    configuredOrigins.split(',').map(value => value.trim()).filter(Boolean)
  );
  const headers = {
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (origin && allowedOrigins.has(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Vary'] = 'Origin';
  }

  return headers;
}
