/**
 * src/services/supabaseAuth.ts
<<<<<<< HEAD
 * Frontend Supabase auth helpers for DevMind Studio.
 *
 * Supports:
 *  - Email/password sign-up & sign-in
 *  - Google & GitHub OAuth (PKCE)
 *  - Dynamic runtime Supabase project configuration (.env or UI settings)
 *  - Session persistence & token refresh
 */

import {
  clearSupabaseClientConfig,
  configureSupabaseClient,
  getSupabaseClient,
  getSupabaseConfig,
  isSupabaseConfigured,
} from '../supabase';
import type { User, Session, AuthError, SupabaseClient } from '@supabase/supabase-js';

export type { User as SupabaseUser, Session as SupabaseSession };
export {
  clearSupabaseClientConfig,
  configureSupabaseClient,
  getSupabaseConfig,
  isSupabaseConfigured,
};

function requireSupabaseClient(): SupabaseClient {
  const client = getSupabaseClient();
  if (!client) {
    throw new Error(
      'Supabase auth is not configured. Enter your Supabase Project URL and Anon Key, or set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.'
    );
  }
  return client;
}
=======
 * Frontend Supabase auth helpers for DevMind AI.
 *
 * Designed for Electron EXE — no Firebase authorized-domain requirement.
 * Supports:
 *  - Email/password sign-up & sign-in
 *  - Google OAuth via system browser (PKCE) for Electron
 *  - GitHub OAuth via system browser (PKCE) for Electron
 *  - Session persistence across EXE restarts
 *  - Token refresh
 */

import { supabase } from '../supabase';
import type { User, Session, AuthError } from '@supabase/supabase-js';

export type { User as SupabaseUser, Session as SupabaseSession };
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca

// ── Core helpers ──────────────────────────────────────────────────────────────

export async function supabaseSignUp(opts: {
  email: string;
  password: string;
  displayName?: string;
}): Promise<{ user: User; session: Session | null }> {
<<<<<<< HEAD
  const client = requireSupabaseClient();
  const { data, error } = await client.auth.signUp({
    email: opts.email,
    password: opts.password,
    options: {
      emailRedirectTo: getOAuthRedirectUrl(),
=======
  const { data, error } = await supabase.auth.signUp({
    email: opts.email,
    password: opts.password,
    options: {
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
      data: {
        full_name: opts.displayName ?? opts.email.split('@')[0],
      },
    },
  });
  if (error) throw toReadableError(error);
  if (!data.user) throw new Error('Sign-up succeeded but no user was returned.');
  return { user: data.user, session: data.session };
}

export async function supabaseSignIn(opts: {
  email: string;
  password: string;
}): Promise<{ user: User; session: Session }> {
<<<<<<< HEAD
  const client = requireSupabaseClient();
  const { data, error } = await client.auth.signInWithPassword({
=======
  const { data, error } = await supabase.auth.signInWithPassword({
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
    email: opts.email,
    password: opts.password,
  });
  if (error) throw toReadableError(error);
  if (!data.user || !data.session) throw new Error('Sign-in failed — no session returned.');
  return { user: data.user, session: data.session };
}

<<<<<<< HEAD
export async function supabaseSignInWithGoogle(): Promise<void> {
  const client = requireSupabaseClient();
  const redirectTo = getOAuthRedirectUrl();
  const { error } = await client.auth.signInWithOAuth({
=======
/**
 * Google OAuth via PKCE — works in Electron EXE without authorized-domain config.
 * Opens the system browser; Supabase redirects back to the deep-link scheme.
 */
export async function supabaseSignInWithGoogle(): Promise<void> {
  const redirectTo = getOAuthRedirectUrl();
  const { error } = await supabase.auth.signInWithOAuth({
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: false,
    },
  });
  if (error) throw toReadableError(error);
}

<<<<<<< HEAD
export async function supabaseSignInWithGitHub(): Promise<void> {
  const client = requireSupabaseClient();
  const redirectTo = getOAuthRedirectUrl();
  const { error } = await client.auth.signInWithOAuth({
=======
/**
 * GitHub OAuth via PKCE — alternative to Google, also EXE-compatible.
 */
export async function supabaseSignInWithGitHub(): Promise<void> {
  const redirectTo = getOAuthRedirectUrl();
  const { error } = await supabase.auth.signInWithOAuth({
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
    provider: 'github',
    options: {
      redirectTo,
      skipBrowserRedirect: false,
    },
  });
  if (error) throw toReadableError(error);
}

export async function supabaseSignOut(): Promise<void> {
<<<<<<< HEAD
  const client = getSupabaseClient();
  if (!client) return;
  const { error } = await client.auth.signOut();
=======
  const { error } = await supabase.auth.signOut();
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
  if (error) throw toReadableError(error);
}

export async function getSupabaseSession(): Promise<Session | null> {
<<<<<<< HEAD
  const client = getSupabaseClient();
  if (!client) return null;
  const { data } = await client.auth.getSession();
=======
  const { data } = await supabase.auth.getSession();
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
  return data.session ?? null;
}

export async function getSupabaseUser(): Promise<User | null> {
<<<<<<< HEAD
  const client = getSupabaseClient();
  if (!client) return null;
  const { data } = await client.auth.getUser();
  return data.user ?? null;
}

export function onSupabaseAuthStateChange(
  callback: (user: User | null, session: Session | null) => void
): () => void {
  const client = getSupabaseClient();
  if (!client) return () => {};
  const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
=======
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

/**
 * Subscribe to auth state changes — returns unsubscribe function.
 */
export function onSupabaseAuthStateChange(
  callback: (user: User | null, session: Session | null) => void
): () => void {
  const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
    callback(session?.user ?? null, session);
  });
  return () => listener.subscription.unsubscribe();
}

<<<<<<< HEAD
export async function handleSupabaseOAuthCallback(): Promise<{ user: User; session: Session } | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data, error } = await client.auth.getSession();
=======
/**
 * Exchange an OAuth code/hash in the URL for a session (call on deep-link return).
 */
export async function handleSupabaseOAuthCallback(): Promise<{ user: User; session: Session } | null> {
  const { data, error } = await supabase.auth.getSession();
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
  if (error || !data.session) return null;
  return { user: data.session.user, session: data.session };
}

<<<<<<< HEAD
export async function supabaseResetPassword(email: string): Promise<void> {
  const client = requireSupabaseClient();
  const { error } = await client.auth.resetPasswordForEmail(email, {
=======
// ── Password reset ────────────────────────────────────────────────────────────

export async function supabaseResetPassword(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
    redirectTo: getOAuthRedirectUrl(),
  });
  if (error) throw toReadableError(error);
}

// ── Utilities ─────────────────────────────────────────────────────────────────

function getOAuthRedirectUrl(): string {
<<<<<<< HEAD
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    return 'devmind://auth/callback';
  }
  return `${window.location.origin}/`;
=======
  // Electron EXE deep-link scheme; falls back to localhost for web dev
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    return 'devmind://auth/callback';
  }
  return `${window.location.origin}/auth/callback`;
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
}

function toReadableError(err: AuthError): Error {
  const map: Record<string, string> = {
    'Invalid login credentials': 'Incorrect email or password. Please try again.',
    'Email not confirmed':
      'Please check your email and click the confirmation link before signing in.',
    'User already registered': 'An account with this email already exists. Try signing in.',
    'Password should be at least 6 characters': 'Password must be at least 6 characters.',
<<<<<<< HEAD
    'Signup is disabled': 'Email sign-up is disabled in your Supabase Auth settings.',
    'Unsupported provider':
      'This OAuth provider is not enabled in your Supabase Dashboard → Authentication → Providers.',
    'Failed to fetch':
      'Unable to reach your Supabase URL. Verify the Project URL and your internet connection.',
=======
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
  };
  const readable = Object.entries(map).find(([k]) => err.message.includes(k))?.[1];
  return new Error(readable ?? err.message ?? 'Authentication failed.');
}
