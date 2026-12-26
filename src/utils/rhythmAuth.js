import { buildAuthRedirectUrl } from './authRedirect.js';

export async function sendRhythmMagicLink({ auth, email, location }) {
  const normalizedEmail = typeof email === 'string' ? email.trim() : '';
  if (!normalizedEmail) throw new Error('Email is required');
  if (!auth || typeof auth.signInWithOtp !== 'function') {
    throw new TypeError('A valid Supabase auth client is required');
  }

  return auth.signInWithOtp({
    email: normalizedEmail,
    options: { emailRedirectTo: buildAuthRedirectUrl(location) }
  });
}
