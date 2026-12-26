export function buildAuthRedirectUrl({ origin, pathname }) {
  const base = new URL(origin);
  if (!['http:', 'https:'].includes(base.protocol)) {
    throw new TypeError('Unsupported authentication redirect protocol');
  }
  if (typeof pathname !== 'string' || !pathname.startsWith('/')) {
    throw new TypeError('Authentication redirect pathname must be absolute');
  }
  return new URL(pathname, base.origin).toString();
}
