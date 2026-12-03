import React, { useEffect, useState } from 'react';
<<<<<<< HEAD
=======
import type { User } from 'firebase/auth';
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
import {
  AlertCircle,
  ArrowRight,
  Blocks,
  CheckCircle2,
  Cloud,
  CloudOff,
  Eye,
  EyeOff,
  FolderGit2,
  HardDrive,
  KeyRound,
  Loader2,
  Lock,
<<<<<<< HEAD
=======
  LogOut,
  Mail,
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
  Monitor,
  Plus,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
<<<<<<< HEAD
import {
  getSupabaseConfig,
  getSupabaseSession,
  getSupabaseUser,
  isSupabaseConfigured,
  onSupabaseAuthStateChange,
  type SupabaseUser,
} from '../services/supabaseAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  detectProviderFromApiKey,
  devmindApi,
  type ProviderPreset,
} from '../services/api';
=======
import { signInWithGoogle, signOutFirebase } from '../firebase';
import {
  supabaseSignIn,
  supabaseSignUp,
  supabaseSignOut,
  getSupabaseSession,
  getSupabaseUser,
  type SupabaseUser,
} from '../services/supabaseAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { devmindApi, type ProviderPreset } from '../services/api';
import type { FirestoreUserProfile } from '../services/firestoreSync';
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
import type { LlmProviderId, LocalProfile, PublicUserSession } from '../types/devmind';
import { PWAInstallButton } from './PWAInstallButton';

interface LoginGateProps {
<<<<<<< HEAD
  onAuthenticated: (
    token: string,
    session: PublicUserSession,
=======
  firebaseUser: User | null;
  firebaseAuthReady: boolean;
  cloudProfile: FirestoreUserProfile | null;
  loadingProfile: boolean;
  onAuthenticated: (
    token: string,
    session: PublicUserSession,
    profile?: FirestoreUserProfile | null,
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
    localProfile?: LocalProfile | null
  ) => void;
}

<<<<<<< HEAD
export const LoginGate: React.FC<LoginGateProps> = ({ onAuthenticated }) => {
  const { isOnline } = useOnlineStatus();
  const [authTab, setAuthTab] = useState<'local' | 'cloud'>('local');

  // Optional Supabase session check when configured via .env
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);

  // Local Profile state (Offline-First Auth)
=======
export const LoginGate: React.FC<LoginGateProps> = ({
  firebaseUser,
  firebaseAuthReady,
  cloudProfile,
  loadingProfile,
  onAuthenticated,
}) => {
  const { isOnline } = useOnlineStatus();
  const [authTab, setAuthTab] = useState<'local' | 'cloud'>(() =>
    typeof navigator !== 'undefined' && !navigator.onLine ? 'local' : 'local'
  );

  // Supabase Auth State
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [supabaseLoading, setSupabaseLoading] = useState(true);
  const [supabaseAuthMode, setSupabaseAuthMode] = useState<'signin' | 'signup'>('signin');
  const [sbEmail, setSbEmail] = useState('');
  const [sbPassword, setSbPassword] = useState('');
  const [sbDisplayName, setSbDisplayName] = useState('');
  const [sbSubmitting, setSbSubmitting] = useState(false);

  // Local Profile state (Phase 1: Offline-First Auth)
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
  const [localProfiles, setLocalProfiles] = useState<LocalProfile[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  const [unlockPasscode, setUnlockPasscode] = useState('');
  const [creatingProfile, setCreatingProfile] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileEmail, setNewProfileEmail] = useState('');
  const [newProfilePasscode, setNewProfilePasscode] = useState('');

<<<<<<< HEAD
  // BYOK LLM state
=======
  // Cloud + BYOK state
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
  const [presets, setPresets] = useState<ProviderPreset[]>([]);
  const [provider, setProvider] = useState<LlmProviderId>('openai');
  const [baseUrl, setBaseUrl] = useState('https://api.openai.com/v1');
  const [model, setModel] = useState('gpt-4o-mini');
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);

<<<<<<< HEAD
=======
  const [signingInGoogle, setSigningInGoogle] = useState(false);

>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    message: string;
    latencyMs?: number;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    devmindApi
      .getPresets()
      .then((res) => {
        setPresets(res.presets);
        const first = res.presets[0];
<<<<<<< HEAD
        if (first) {
=======
        if (first && !cloudProfile) {
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
          setProvider(first.id);
          setBaseUrl(first.defaultBaseUrl);
          setModel(first.defaultModel);
        }
      })
      .catch(() => {
        // Fallback defaults remain usable while backend warms up.
      });

    devmindApi
      .listLocalProfiles()
      .then((res) => {
        setLocalProfiles(res.profiles);
        if (res.profiles.length > 0) {
          setSelectedProfileId(res.profiles[0].id);
          setCreatingProfile(false);
        } else {
          setCreatingProfile(true);
        }
      })
      .catch(() => {
        setCreatingProfile(true);
      })
      .finally(() => setLoadingProfiles(false));
<<<<<<< HEAD
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let cancelled = false;
    getSupabaseUser()
      .then((u) => {
        if (!cancelled) setSupabaseUser(u);
      })
      .catch(() => {});

    const unsubscribeSb = onSupabaseAuthStateChange((u) => {
      if (!cancelled) {
        setSupabaseUser(u);
      }
    });

    return () => {
      cancelled = true;
      unsubscribeSb();
    };
  }, []);
=======

    // Load initial Supabase user
    getSupabaseUser()
      .then((u) => setSupabaseUser(u))
      .catch(() => {})
      .finally(() => setSupabaseLoading(false));
  }, []);

  useEffect(() => {
    if (!cloudProfile) return;
    setProvider(cloudProfile.preferredProvider);
    setModel(cloudProfile.preferredModel);
    setBaseUrl(cloudProfile.preferredBaseUrl);
  }, [cloudProfile]);

  useEffect(() => {
    if (firebaseUser) {
      setAuthTab('cloud');
    }
  }, [firebaseUser]);
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca

  const currentPreset = presets.find((p) => p.id === provider);
  const selectedProfile = localProfiles.find((p) => p.id === selectedProfileId) ?? null;

  const handleSelectProvider = (nextProvider: LlmProviderId) => {
    setProvider(nextProvider);
    setTestResult(null);
    setError(null);
    const preset = presets.find((p) => p.id === nextProvider);
    if (preset) {
      setBaseUrl(preset.defaultBaseUrl);
      setModel(preset.defaultModel);
    }
  };

<<<<<<< HEAD
=======
  const handleGoogleSignIn = async () => {
    if (!isOnline) {
      setError('Internet connection is required for Firebase Google Sign-In. Use a Local Profile to work offline.');
      return;
    }
    setError(null);
    setSigningInGoogle(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setError(msg);
      }
    } finally {
      setSigningInGoogle(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setError(null);
    try {
      await signOutFirebase();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign out.');
    }
  };

>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
  const handleCreateLocalProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const displayName = newProfileName.trim();
    if (!displayName) {
      setError('Please enter a display name for your local workspace profile.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await devmindApi.createLocalProfile({
        displayName,
        email: newProfileEmail.trim() || undefined,
        passcode: newProfilePasscode.trim() || undefined,
<<<<<<< HEAD
        linkedCloudUid: supabaseUser?.id,
        linkedCloudEmail: supabaseUser?.email || undefined,
      });
      onAuthenticated(res.token, res.session, res.profile);
=======
        linkedFirebaseUid: firebaseUser?.uid,
        linkedFirebaseEmail: firebaseUser?.email || undefined,
      });
      onAuthenticated(res.token, res.session, cloudProfile, res.profile);
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create local profile.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUnlockLocalProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProfile) {
      setError('Select a local profile or create a new one.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await devmindApi.unlockLocalProfile(
        selectedProfile.id,
        selectedProfile.hasPasscode ? unlockPasscode : undefined
      );
<<<<<<< HEAD
      onAuthenticated(res.token, res.session, res.profile);
=======
      onAuthenticated(res.token, res.session, cloudProfile, res.profile);
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to unlock local profile.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyConnection = async () => {
    setError(null);
    setTestResult(null);
    setTesting(true);
    try {
      const res = await devmindApi.testLlmConnection({
        provider,
        baseUrl: baseUrl.trim(),
        model: model.trim(),
        apiKey: apiKey.trim(),
      });
      setTestResult({
        ok: true,
        latencyMs: res.latencyMs,
        message: `Connected to ${res.model} (${res.latencyMs}ms).`,
      });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err instanceof Error ? err.message : 'Unable to reach provider endpoint.',
      });
    } finally {
      setTesting(false);
    }
  };

<<<<<<< HEAD
  const handleOpenStudio = async (localWorkspaceOnly: boolean) => {
    const trimmedKey = apiKey.trim().replace(/^["']+|["']+$/g, '');
    if (!localWorkspaceOnly && currentPreset?.requiresKey !== false && !trimmedKey) {
      setError(
        `Please enter your ${currentPreset?.name || provider} API key, or click "Open Local Workspace".`
=======
  const handleSupabaseAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sbEmail.trim() || !sbPassword.trim()) {
      setError('Please provide both email and password.');
      return;
    }
    setError(null);
    setSbSubmitting(true);
    try {
      if (supabaseAuthMode === 'signup') {
        const res = await supabaseSignUp({
          email: sbEmail.trim(),
          password: sbPassword.trim(),
          displayName: sbDisplayName.trim() || undefined,
        });
        setSupabaseUser(res.user);
      } else {
        const res = await supabaseSignIn({
          email: sbEmail.trim(),
          password: sbPassword.trim(),
        });
        setSupabaseUser(res.user);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Supabase authentication failed.');
    } finally {
      setSbSubmitting(false);
    }
  };

  const handleSupabaseSignOut = async () => {
    setError(null);
    try {
      await supabaseSignOut();
      setSupabaseUser(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign out of Supabase.');
    }
  };

  const handleOpenStudio = async (localWorkspaceOnly: boolean) => {
    const activeAuthUser = supabaseUser || firebaseUser;
    if (!activeAuthUser) {
      setError(
        'Sign in with Supabase Cloud, or switch to the Local Profile tab to work completely offline.'
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
      );
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
<<<<<<< HEAD
      if (!localWorkspaceOnly && isOnline && provider !== 'ollama' && (trimmedKey || provider === 'custom')) {
        await devmindApi.testLlmConnection({
          provider,
          baseUrl: baseUrl.trim(),
          model: model.trim(),
          apiKey: trimmedKey,
        });
      }
      const displayName =
        (supabaseUser?.user_metadata?.full_name as string) ||
        (supabaseUser?.user_metadata?.name as string) ||
        'Developer';
      const email = supabaseUser?.email || 'dev@workspace.local';

      // Verify Supabase JWT with backend when signed into Supabase
      if (supabaseUser) {
        const sbSession = await getSupabaseSession().catch(() => null);
        if (sbSession?.access_token) {
          const cfg = getSupabaseConfig();
          try {
            const verified = await devmindApi.verifySupabaseSession(
              sbSession.access_token,
              cfg.url && cfg.anonKey
                ? { supabaseUrl: cfg.url, supabaseAnonKey: cfg.anonKey }
                : undefined
            );
            if (!localWorkspaceOnly && trimmedKey) {
              const loginRes = await devmindApi.login({
                displayName,
                email,
                provider,
                baseUrl: baseUrl.trim(),
                model: model.trim(),
                apiKey: trimmedKey,
                localWorkspaceOnly: false,
              });
              onAuthenticated(loginRes.token, loginRes.session, null);
              return;
            }
            onAuthenticated(verified.token, verified.session, null);
            return;
          } catch {
            // Fall through to standard session login if server-side verification fails
          }
        }
      }
=======
      const displayName =
        (supabaseUser?.user_metadata?.full_name as string) ||
        (supabaseUser?.user_metadata?.name as string) ||
        firebaseUser?.displayName ||
        cloudProfile?.displayName ||
        'Developer';
      const email =
        supabaseUser?.email ||
        firebaseUser?.email ||
        cloudProfile?.email ||
        'dev@workspace.local';
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca

      const res = await devmindApi.login({
        displayName,
        email,
        provider,
        baseUrl: baseUrl.trim(),
        model: model.trim(),
<<<<<<< HEAD
        apiKey: localWorkspaceOnly ? '' : trimmedKey,
        localWorkspaceOnly,
      });
      onAuthenticated(res.token, res.session, null);
=======
        apiKey: localWorkspaceOnly ? '' : apiKey.trim(),
        localWorkspaceOnly,
      });
      onAuthenticated(res.token, res.session, cloudProfile, null);
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Workspace session startup failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[var(--surface-sidebar)] text-[var(--ink-primary)] flex flex-col">
      {/* macOS Sequoia Unified Header */}
      <header className="h-12 px-5 border-b border-[var(--border-hairline)] apple-vibrancy flex items-center justify-between win-drag-region">
        <div className="flex items-center gap-3 win-no-drag">
          <div className="flex items-center gap-2 mr-1">
            <button
              type="button"
              onClick={() => window.devmindDesktop?.close()}
              title="Close"
              className="w-3 h-3 rounded-full bg-[#FF5F57] border border-black/15 hover:brightness-95 transition"
              aria-label="Close window"
            />
            <button
              type="button"
              onClick={() => window.devmindDesktop?.minimize()}
              title="Minimize"
              className="w-3 h-3 rounded-full bg-[#FEBC2E] border border-black/15 hover:brightness-95 transition"
              aria-label="Minimize window"
            />
            <button
              type="button"
              onClick={() => window.devmindDesktop?.toggleMaximize()}
              title="Zoom"
              className="w-3 h-3 rounded-full bg-[#28C840] border border-black/15 hover:brightness-95 transition"
              aria-label="Toggle maximize window"
            />
          </div>
          <img
            src="/icon.png"
            alt="DevMind Studio"
            className="w-6 h-6 rounded-[7px] object-contain shrink-0 shadow-xs"
            draggable={false}
          />
          <span className="text-[13px] font-semibold tracking-tight text-[var(--ink-primary)]">
            DevMind Studio
          </span>
          <span className="text-[11px] text-[var(--ink-muted)] font-mono">v2.1</span>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-[var(--ink-secondary)] win-no-drag">
          <PWAInstallButton />
          <span className="inline-flex items-center gap-1.5">
            {isOnline ? (
              <>
                <Cloud className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                Online · Hybrid Ready
              </>
            ) : (
              <>
                <CloudOff className="w-3.5 h-3.5 text-[var(--status-warning)]" />
                Offline · Local Ready
              </>
            )}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[var(--ink-muted)]">
            <Monitor className="w-3.5 h-3.5" />
            Standalone Desktop
          </span>
        </div>
      </header>

      {/* Centered Apple Welcome Sheet */}
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-[980px] grid grid-cols-1 lg:grid-cols-12 apple-sheet overflow-hidden">
          {/* Left macOS Welcome Summary */}
          <div className="lg:col-span-5 p-8 bg-[var(--surface-subtle)] border-b lg:border-b-0 lg:border-r border-[var(--border-hairline)] flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="flex items-center gap-3.5">
                <img
                  src="/icon.png"
                  alt="DevMind Studio"
                  className="w-14 h-14 rounded-[14px] object-contain shadow-md border border-[var(--border-hairline)] bg-[var(--surface-canvas)] p-1"
                  draggable={false}
                />
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-primary)]">
                    DevMind Studio
                  </div>
                  <div className="text-sm font-semibold text-[var(--ink-primary)]">
<<<<<<< HEAD
                    Hybrid Offline + BYOK Workbench
=======
                    Hybrid Offline + Cloud Workbench
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--ink-primary)] leading-snug">
<<<<<<< HEAD
                  Work offline locally, or launch directly with your API key.
                </h1>
                <p className="text-[12.5px] text-[var(--ink-secondary)] leading-relaxed">
                  Local profiles open your workspace with zero internet connection, or switch to Cloud API (BYOK) to route AI across your own provider key or Local Ollama.
=======
                  Work offline locally, or sync privately with Cloud.
                </h1>
                <p className="text-[12.5px] text-[var(--ink-secondary)] leading-relaxed">
                  Local profiles open your workspace with zero internet connection. Connect Firebase anytime to enable conflict-safe cloud sync, and route AI across Local Ollama or Online providers.
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                </p>
              </div>

              <div className="pt-4 space-y-3.5 border-t border-[var(--border-hairline)]">
                {[
                  {
                    icon: HardDrive,
                    title: 'Offline-First Local Profiles',
                    desc: 'Unlock your workspace without internet; optional local passcodes are hashed with scrypt on the backend.',
                  },
                  {
                    icon: Cloud,
<<<<<<< HEAD
                    title: 'BYOK Cloud AI Providers',
                    desc: 'Connect OpenAI, Gemini, OpenRouter, Anthropic, Groq, DeepSeek, or custom endpoints directly.',
=======
                    title: 'Conflict-Safe Firebase Sync',
                    desc: 'Queued offline edits synchronize automatically when online — newer cloud data is never silently overwritten.',
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                  },
                  {
                    icon: Blocks,
                    title: 'Local Ollama + Online AI Routing',
                    desc: 'Automatically fail over from cloud providers to your installed local Ollama models when offline.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Zero Plaintext Secrets',
<<<<<<< HEAD
                    desc: 'BYOK API keys stay in server memory and Electron desktop sessions use OS-backed safeStorage.',
=======
                    desc: 'API keys stay in server memory and Electron desktop sessions use OS-backed safeStorage.',
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                  },
                ].map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <div key={feature.title} className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
<<<<<<< HEAD
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--ink-primary)]">
                          {feature.title}
                        </div>
                        <div className="text-[11px] text-[var(--ink-secondary)] leading-relaxed">
                          {feature.desc}
                        </div>
=======
                      <div>
                        <div className="text-xs font-semibold text-[var(--ink-primary)]">
                          {feature.title}
                        </div>
                        <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5 leading-relaxed">
                          {feature.desc}
                        </p>
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

<<<<<<< HEAD
            <div className="text-[11px] font-mono text-[var(--ink-muted)] pt-4 border-t border-[var(--border-hairline)]">
              Hybrid Core 2.1.0 · MIT License
            </div>
          </div>

          {/* Right Auth & Model Panel */}
          <div className="lg:col-span-7 p-8 bg-[var(--surface-elevated)] space-y-6">
            {/* Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
=======
            <div className="pt-4 border-t border-[var(--border-hairline)] text-[11px] text-[var(--ink-muted)] font-mono flex items-center justify-between">
              <span>Hybrid Core 2.1.0</span>
              <span>MIT License</span>
            </div>
          </div>

          {/* Right Auth & Workspace Entry Sheet */}
          <div className="lg:col-span-7 p-8 bg-[var(--surface-elevated)] space-y-6">
            {/* Mode Switcher: Local Profile vs Firebase Cloud */}
            <div className="flex items-center justify-between gap-3">
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
              <div className="apple-segmented">
                <button
                  type="button"
                  data-active={authTab === 'local'}
                  onClick={() => {
                    setAuthTab('local');
                    setError(null);
                  }}
                  className="apple-segmented-item h-8 px-3.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5"
                >
                  <HardDrive className="w-3.5 h-3.5" />
                  Local Profile (Offline)
                </button>
                <button
                  type="button"
                  data-active={authTab === 'cloud'}
                  onClick={() => {
                    setAuthTab('cloud');
                    setError(null);
                  }}
                  className="apple-segmented-item h-8 px-3.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5"
                >
                  <Cloud className="w-3.5 h-3.5" />
<<<<<<< HEAD
                  Cloud API (BYOK)
                </button>
              </div>
              <span className="text-[11px] font-mono text-[var(--ink-muted)]">
                {isOnline ? 'Online Ready' : 'Local Ready'}
=======
                  Supabase Cloud + BYOK
                </button>
              </div>
              <span className="text-[11px] font-mono text-[var(--ink-muted)]">
                {supabaseUser ? 'Supabase Connected' : firebaseUser ? 'Cloud Signed In' : 'Local Ready'}
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
              </span>
            </div>

            {authTab === 'local' ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[15px] font-semibold tracking-tight text-[var(--ink-primary)]">
                      Local Workspace Profile
                    </h2>
                    <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
<<<<<<< HEAD
                      Works 100% offline. You can configure your AI API key anytime inside the workspace.
=======
                      Works 100% offline. You can optionally link Firebase Cloud Sync anytime inside the workspace.
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                    </p>
                  </div>
                  {localProfiles.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setCreatingProfile((v) => !v);
                        setError(null);
                      }}
                      className="h-7 px-2.5 text-xs font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--surface-canvas)] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] inline-flex items-center gap-1 shrink-0"
                    >
                      {creatingProfile ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5" />
                          Existing Profiles ({localProfiles.length})
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          New Profile
                        </>
                      )}
                    </button>
                  )}
                </div>

                {loadingProfiles ? (
                  <div className="h-24 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] flex items-center justify-center gap-2 text-xs text-[var(--ink-secondary)]">
                    <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-primary)]" />
                    Loading local profiles...
                  </div>
                ) : !creatingProfile && localProfiles.length > 0 ? (
                  <form onSubmit={handleUnlockLocalProfile} className="space-y-4">
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {localProfiles.map((prof) => {
                        const active = prof.id === selectedProfileId;
                        return (
                          <button
                            key={prof.id}
                            type="button"
                            onClick={() => {
                              setSelectedProfileId(prof.id);
                              setUnlockPasscode('');
                              setError(null);
                            }}
                            className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${
                              active
                                ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                                : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)]'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-9 h-9 rounded-full bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--accent-primary)] flex items-center justify-center text-xs font-semibold shrink-0">
                                {prof.displayName.charAt(0).toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-[var(--ink-primary)] truncate flex items-center gap-1.5">
                                  <span>{prof.displayName}</span>
                                  {prof.hasPasscode && (
                                    <Lock className="w-3 h-3 text-[var(--ink-muted)] shrink-0" />
                                  )}
                                </div>
                                <div className="text-[11px] font-mono text-[var(--ink-muted)] truncate">
<<<<<<< HEAD
                                  {prof.email} · {prof.linkedCloudUid ? 'Linked to Supabase' : 'Local-Only'}
=======
                                  {prof.email} · {prof.linkedFirebaseUid ? 'Linked to Cloud' : 'Local-Only'}
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                                </div>
                              </div>
                            </div>
                            <span className="text-[10px] font-mono text-[var(--ink-muted)] shrink-0">
                              {new Date(prof.lastActiveAt).toLocaleDateString()}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {selectedProfile?.hasPasscode && (
                      <div>
                        <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">
                          Local Profile Passcode
                        </label>
                        <input
                          type="password"
                          value={unlockPasscode}
                          onChange={(e) => setUnlockPasscode(e.target.value)}
                          placeholder="Enter local passcode"
                          className="w-full h-9 px-3 text-xs font-mono rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:border-[var(--accent-primary)]"
                        />
                      </div>
                    )}

                    <div className="pt-2 flex items-center justify-between gap-3 border-t border-[var(--border-hairline)]">
                      <span className="text-[11px] text-[var(--ink-muted)] inline-flex items-center gap-1.5">
                        <FolderGit2 className="w-3.5 h-3.5" />
                        No internet required
                      </span>
                      <button
                        type="submit"
                        disabled={submitting || !selectedProfile}
                        className="h-9 px-4 text-xs font-semibold rounded-lg bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-40 inline-flex items-center gap-1.5 transition-colors shadow-xs"
                      >
                        {submitting ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <>
                            Unlock Workspace
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleCreateLocalProfile} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      <div>
                        <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">
                          Display Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={newProfileName}
                          onChange={(e) => setNewProfileName(e.target.value)}
                          placeholder="e.g. Alex Chen"
                          className="w-full h-9 px-3 text-xs rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:border-[var(--accent-primary)]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">
                          Local Email (Optional)
                        </label>
                        <input
                          type="email"
                          value={newProfileEmail}
                          onChange={(e) => setNewProfileEmail(e.target.value)}
                          placeholder="alex@local.devmind"
                          className="w-full h-9 px-3 text-xs font-mono rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:border-[var(--accent-primary)]"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[11px] font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          Optional Local Passcode (min 4 chars)
                        </label>
                        <span className="text-[10px] text-[var(--ink-muted)]">
                          Salted scrypt hash — never stored in plaintext
                        </span>
                      </div>
                      <input
                        type="password"
                        value={newProfilePasscode}
                        onChange={(e) => setNewProfilePasscode(e.target.value)}
                        placeholder="Leave empty for instant local unlock"
                        className="w-full h-9 px-3 text-xs font-mono rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:border-[var(--accent-primary)]"
                      />
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-3 border-t border-[var(--border-hairline)]">
                      <span className="text-[11px] text-[var(--ink-muted)]">
                        Stored locally in your desktop data folder
                      </span>
                      <button
                        type="submit"
                        disabled={submitting || !newProfileName.trim()}
                        className="h-9 px-4 text-xs font-semibold rounded-lg bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-40 inline-flex items-center gap-1.5 transition-colors shadow-xs"
                      >
                        {submitting ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <>
                            Create Local Profile & Open
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}

                {error && (
                  <div className="px-3.5 py-2.5 rounded-xl border border-[var(--status-danger)]/35 bg-[var(--status-danger)]/10 text-xs text-[var(--status-danger)] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span className="break-words">{error}</span>
                  </div>
                )}
              </div>
            ) : (
              <>
<<<<<<< HEAD
                {/* Online Model Provider Endpoint (BYOK) */}
                <div className="space-y-4">
                  <div>
                    <h2 className="text-[15px] font-semibold tracking-tight text-[var(--ink-primary)]">
                      Online Model Provider Endpoint (BYOK)
=======
                {/* Supabase Cloud Authentication */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-[15px] font-semibold tracking-tight text-[var(--ink-primary)]">
                        1. Supabase Cloud Authentication
                      </h2>
                      <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                        Authenticate securely via Supabase Auth. Works seamlessly with zero domain restrictions on Windows.
                      </p>
                    </div>
                  </div>

                  {supabaseLoading ? (
                    <div className="h-11 px-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)] flex items-center gap-2.5 text-xs text-[var(--ink-secondary)]">
                      <Loader2 className="w-4 h-4 animate-spin text-[var(--accent-primary)]" />
                      Checking Supabase session...
                    </div>
                  ) : !supabaseUser && !firebaseUser ? (
                    <div className="space-y-3 p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-subtle)]">
                      {/* Sub-tabs: Sign In vs Sign Up */}
                      <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-2 mb-3">
                        <button
                          type="button"
                          onClick={() => {
                            setSupabaseAuthMode('signin');
                            setError(null);
                          }}
                          className={`text-xs font-medium pb-1 border-b-2 transition-all ${
                            supabaseAuthMode === 'signin'
                              ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                              : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-secondary)]'
                          }`}
                        >
                          Sign In
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSupabaseAuthMode('signup');
                            setError(null);
                          }}
                          className={`text-xs font-medium pb-1 border-b-2 transition-all ${
                            supabaseAuthMode === 'signup'
                              ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                              : 'border-transparent text-[var(--ink-muted)] hover:text-[var(--ink-secondary)]'
                          }`}
                        >
                          Sign Up
                        </button>
                      </div>

                      <form onSubmit={handleSupabaseAuth} className="space-y-3">
                        {supabaseAuthMode === 'signup' && (
                          <div>
                            <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">
                              Display Name (Optional)
                            </label>
                            <input
                              type="text"
                              value={sbDisplayName}
                              onChange={(e) => setSbDisplayName(e.target.value)}
                              placeholder="e.g. John Doe"
                              className="w-full h-8 px-3 text-xs rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)]"
                            />
                          </div>
                        )}

                        <div>
                          <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">
                            Email *
                          </label>
                          <input
                            type="email"
                            required
                            value={sbEmail}
                            onChange={(e) => setSbEmail(e.target.value)}
                            placeholder="developer@example.com"
                            className="w-full h-8 px-3 text-xs font-mono rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)]"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">
                            Password *
                          </label>
                          <input
                            type="password"
                            required
                            value={sbPassword}
                            onChange={(e) => setSbPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full h-8 px-3 text-xs font-mono rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)]"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={sbSubmitting}
                          className="w-full h-9 mt-2 text-xs font-semibold rounded-lg bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs transition-colors"
                        >
                          {sbSubmitting ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <>
                              <Mail className="w-3.5 h-3.5" />
                              {supabaseAuthMode === 'signup' ? 'Create Supabase Account' : 'Sign In with Supabase'}
                            </>
                          )}
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl border border-[var(--status-success)]/35 bg-[var(--surface-subtle)] flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center text-xs font-semibold shrink-0">
                          {((supabaseUser?.user_metadata?.full_name as string) || supabaseUser?.email || firebaseUser?.displayName || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13px] font-semibold text-[var(--ink-primary)] truncate flex items-center gap-1.5">
                            <span>{(supabaseUser?.user_metadata?.full_name as string) || firebaseUser?.displayName || 'Supabase User'}</span>
                            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--status-success)] shrink-0" />
                          </div>
                          <div className="text-[11px] font-mono text-[var(--ink-muted)] truncate">
                            {supabaseUser?.email || firebaseUser?.email} · Supabase Cloud Connected
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={supabaseUser ? handleSupabaseSignOut : handleGoogleSignOut}
                        className="h-7 px-3 text-[11px] font-medium rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] inline-flex items-center gap-1.5 shrink-0 transition-colors"
                      >
                        <LogOut className="w-3 h-3" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>

                {/* Step 2: Optional BYOK LLM Endpoint */}
                <div className="pt-5 border-t border-[var(--border-hairline)] space-y-4">
                  <div>
                    <h2 className="text-[14px] font-semibold tracking-tight text-[var(--ink-primary)]">
                      2. Online Model Provider Endpoint (Optional)
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                    </h2>
                    <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                      Configure a BYOK cloud endpoint or launch directly with Local AI (Ollama) / Local AST mode.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1.5">
                      Provider Preset
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                      {(presets.length > 0
                        ? presets
                        : [
                            { id: 'openai' as LlmProviderId, name: 'OpenAI' },
<<<<<<< HEAD
                            { id: 'openrouter' as LlmProviderId, name: 'OpenRouter' },
                            { id: 'gemini' as LlmProviderId, name: 'Google Gemini' },
                            { id: 'anthropic' as LlmProviderId, name: 'Anthropic' },
=======
                            { id: 'anthropic' as LlmProviderId, name: 'Anthropic' },
                            { id: 'openrouter' as LlmProviderId, name: 'OpenRouter' },
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                            { id: 'ollama' as LlmProviderId, name: 'Ollama' },
                          ]
                      ).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectProvider(item.id)}
                          className={`h-8 px-2.5 text-xs font-medium rounded-lg border text-left truncate transition-all ${
                            provider === item.id
                              ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                              : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">
                        API Base URL
                      </label>
                      <input
                        type="url"
                        value={baseUrl}
                        onChange={(e) => setBaseUrl(e.target.value)}
                        placeholder="https://api.openai.com/v1"
                        className="w-full h-9 px-3 text-xs font-mono rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:border-[var(--accent-primary)]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-[var(--ink-secondary)] mb-1">
                        Model Identifier
                      </label>
                      <input
                        type="text"
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        list="provider-model-suggestions"
                        placeholder="gpt-4o-mini"
                        className="w-full h-9 px-3 text-xs font-mono rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:border-[var(--accent-primary)]"
                      />
                      {currentPreset && (
                        <datalist id="provider-model-suggestions">
                          {currentPreset.suggestedModels.map((m) => (
                            <option key={m} value={m} />
                          ))}
                        </datalist>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1">
                        <KeyRound className="w-3 h-3" />
                        Provider API Key
                      </label>
                      <span className="text-[11px] text-[var(--ink-muted)]">
                        {currentPreset?.requiresKey === false ? 'Optional for Ollama' : 'Server session memory only'}
                      </span>
                    </div>
                    <div className="relative">
                      <input
                        type={showKey ? 'text' : 'password'}
                        value={apiKey}
<<<<<<< HEAD
                        onChange={(e) => {
                          const nextKey = e.target.value;
                          setApiKey(nextKey);
                          const detected = detectProviderFromApiKey(nextKey);
                          if (detected && detected !== provider && provider !== 'custom') {
                            handleSelectProvider(detected);
                          }
                        }}
                        placeholder={currentPreset?.requiresKey === false ? 'Not required for local server' : 'sk-... / sk-or-... / AIza...'}
=======
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder={currentPreset?.requiresKey === false ? 'Not required for local server' : 'sk-...'}
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                        className="w-full h-9 pl-3 pr-9 text-xs font-mono rounded-lg bg-[var(--surface-canvas)] border border-[var(--border-hairline)] text-[var(--ink-primary)] focus:border-[var(--accent-primary)]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowKey((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                        title={showKey ? 'Hide key' : 'Show key'}
                      >
                        {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                {testResult && (
                  <div
                    className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center gap-2 ${
                      testResult.ok
                        ? 'border-[var(--status-success)]/35 bg-[var(--status-success)]/10 text-[var(--status-success)]'
                        : 'border-[var(--status-danger)]/35 bg-[var(--status-danger)]/10 text-[var(--status-danger)]'
                    }`}
                  >
                    {testResult.ok ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{testResult.message}</span>
                  </div>
                )}

                {error && (
                  <div className="px-3.5 py-2.5 rounded-xl border border-[var(--status-danger)]/35 bg-[var(--status-danger)]/10 text-xs text-[var(--status-danger)] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span className="break-words">{error}</span>
                  </div>
                )}

                <div className="pt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-[var(--border-hairline)]">
                  <button
                    type="button"
<<<<<<< HEAD
                    disabled={testing || submitting}
=======
                    disabled={testing || submitting || (!supabaseUser && !firebaseUser)}
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                    onClick={handleVerifyConnection}
                    className="h-9 px-3.5 text-xs font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--surface-canvas)] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-40 inline-flex items-center gap-1.5 transition-colors"
                  >
                    {testing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Verify Endpoint
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
<<<<<<< HEAD
                      disabled={submitting}
=======
                      disabled={submitting || (!supabaseUser && !firebaseUser)}
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                      onClick={() => handleOpenStudio(true)}
                      className="h-9 px-3.5 text-xs font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--surface-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-40 transition-colors"
                    >
                      Open Local Workspace
                    </button>

                    <button
                      type="button"
<<<<<<< HEAD
                      disabled={submitting}
=======
                      disabled={submitting || (!supabaseUser && !firebaseUser)}
>>>>>>> 2aaa002d901d8c0aba23aa7b31db9dac26c141ca
                      onClick={() => handleOpenStudio(false)}
                      className="h-9 px-4 text-xs font-semibold rounded-lg bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-hover)] disabled:opacity-40 inline-flex items-center gap-1.5 transition-colors shadow-xs"
                    >
                      {submitting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <>
                          Launch Studio
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
