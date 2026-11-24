/**
 * src/services/supabaseAuth.ts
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

// ── Core helpers ──────────────────────────────────────────────────────────────

export async function supabaseSignUp(opts: {
  email: string;
  password: string;
  displayName?: string;
}): Promise<{ user: User; session: Session | null }> {
  const { data, error } = await supabase.auth.signUp({
    email: opts.email,
    password: opts.password,
    options: {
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
  const { data, error } = await supabase.auth.signInWithPassword({
    email: opts.email,
    password: opts.password,
  });
  if (error) throw toReadableError(error);
  if (!data.user || !data.session) throw new Error('Sign-in failed — no session returned.');
  return { user: data.user, session: data.session };
}

/**
 * Google OAuth via PKCE — works in Electron EXE without authorized-domain config.
 * Opens the system browser; Supabase redirects back to the deep-link scheme.
 */
export async function supabaseSignInWithGoogle(): Promise<void> {
  const redirectTo = getOAuthRedirectUrl();
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: false,
    },
  });
  if (error) throw toReadableError(error);
}

/**
 * GitHub OAuth via PKCE — alternative to Google, also EXE-compatible.
 */
export async function supabaseSignInWithGitHub(): Promise<void> {
  const redirectTo = getOAuthRedirectUrl();
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: {
      redirectTo,
      skipBrowserRedirect: false,
    },
  });
  if (error) throw toReadableError(error);
}

export async function supabaseSignOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw toReadableError(error);
}

export async function getSupabaseSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}

export async function getSupabaseUser(): Promise<User | null> {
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
    callback(session?.user ?? null, session);
  });
  return () => listener.subscription.unsubscribe();
}

/**
 * Exchange an OAuth code/hash in the URL for a session (call on deep-link return).
 */
export async function handleSupabaseOAuthCallback(): Promise<{ user: User; session: Session } | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) return null;
  return { user: data.session.user, session: data.session };
}

// ── Password reset ────────────────────────────────────────────────────────────

export async function supabaseResetPassword(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: getOAuthRedirectUrl(),
  });
  if (error) throw toReadableError(error);
}

// ── Utilities ─────────────────────────────────────────────────────────────────

function getOAuthRedirectUrl(): string {
  // Electron EXE deep-link scheme; falls back to localhost for web dev
  if (typeof window !== 'undefined' && window.location.protocol === 'file:') {
    return 'devmind://auth/callback';
  }
  return `${window.location.origin}/auth/callback`;
}

function toReadableError(err: AuthError): Error {
  const map: Record<string, string> = {
    'Invalid login credentials': 'Incorrect email or password. Please try again.',
    'Email not confirmed':
      'Please check your email and click the confirmation link before signing in.',
    'User already registered': 'An account with this email already exists. Try signing in.',
    'Password should be at least 6 characters': 'Password must be at least 6 characters.',
  };
  const readable = Object.entries(map).find(([k]) => err.message.includes(k))?.[1];
  return new Error(readable ?? err.message ?? 'Authentication failed.');
}
