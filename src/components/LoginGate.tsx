import React, { useEffect, useState } from 'react';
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
  Monitor,
  Plus,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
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
import type { LlmProviderId, LocalProfile, PublicUserSession } from '../types/devmind';
import { PWAInstallButton } from './PWAInstallButton';

interface LoginGateProps {
  onAuthenticated: (
    token: string,
    session: PublicUserSession,
    localProfile?: LocalProfile | null
  ) => void;
}

export const LoginGate: React.FC<LoginGateProps> = ({ onAuthenticated }) => {
  const { isOnline } = useOnlineStatus();
  const [authTab, setAuthTab] = useState<'local' | 'cloud'>('local');

  // Optional Supabase session check when configured via .env
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);

  // Local Profile state (Offline-First Auth)
  const [localProfiles, setLocalProfiles] = useState<LocalProfile[]>([]);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  const [unlockPasscode, setUnlockPasscode] = useState('');
  const [creatingProfile, setCreatingProfile] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');
  const [newProfileEmail, setNewProfileEmail] = useState('');
  const [newProfilePasscode, setNewProfilePasscode] = useState('');

  // BYOK LLM state
  const [presets, setPresets] = useState<ProviderPreset[]>([]);
  const [provider, setProvider] = useState<LlmProviderId>('openai');
  const [baseUrl, setBaseUrl] = useState('https://api.openai.com/v1');
  const [model, setModel] = useState('gpt-4o-mini');
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);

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
        if (first) {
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
        linkedCloudUid: supabaseUser?.id,
        linkedCloudEmail: supabaseUser?.email || undefined,
      });
      onAuthenticated(res.token, res.session, res.profile);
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
      onAuthenticated(res.token, res.session, res.profile);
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

  const handleOpenStudio = async (localWorkspaceOnly: boolean) => {
    const trimmedKey = apiKey.trim().replace(/^["']+|["']+$/g, '');
    if (!localWorkspaceOnly && currentPreset?.requiresKey !== false && !trimmedKey) {
      setError(
        `Please enter your ${currentPreset?.name || provider} API key, or click "Open Local Workspace".`
      );
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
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

      const res = await devmindApi.login({
        displayName,
        email,
        provider,
        baseUrl: baseUrl.trim(),
        model: model.trim(),
        apiKey: localWorkspaceOnly ? '' : trimmedKey,
        localWorkspaceOnly,
      });
      onAuthenticated(res.token, res.session, null);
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
                    Hybrid Offline + BYOK Workbench
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--ink-primary)] leading-snug">
                  Work offline locally, or launch directly with your API key.
                </h1>
                <p className="text-[12.5px] text-[var(--ink-secondary)] leading-relaxed">
                  Local profiles open your workspace with zero internet connection, or switch to Cloud API (BYOK) to route AI across your own provider key or Local Ollama.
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
                    title: 'BYOK Cloud AI Providers',
                    desc: 'Connect OpenAI, Gemini, OpenRouter, Anthropic, Groq, DeepSeek, or custom endpoints directly.',
                  },
                  {
                    icon: Blocks,
                    title: 'Local Ollama + Online AI Routing',
                    desc: 'Automatically fail over from cloud providers to your installed local Ollama models when offline.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Zero Plaintext Secrets',
                    desc: 'BYOK API keys stay in server memory and Electron desktop sessions use OS-backed safeStorage.',
                  },
                ].map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <div key={feature.title} className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--ink-primary)]">
                          {feature.title}
                        </div>
                        <div className="text-[11px] text-[var(--ink-secondary)] leading-relaxed">
                          {feature.desc}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="text-[11px] font-mono text-[var(--ink-muted)] pt-4 border-t border-[var(--border-hairline)]">
              Hybrid Core 2.1.0 · MIT License
            </div>
          </div>

          {/* Right Auth & Model Panel */}
          <div className="lg:col-span-7 p-8 bg-[var(--surface-elevated)] space-y-6">
            {/* Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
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
                  Cloud API (BYOK)
                </button>
              </div>
              <span className="text-[11px] font-mono text-[var(--ink-muted)]">
                {isOnline ? 'Online Ready' : 'Local Ready'}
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
                      Works 100% offline. You can configure your AI API key anytime inside the workspace.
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
                                  {prof.email} · {prof.linkedCloudUid ? 'Linked to Supabase' : 'Local-Only'}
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
                {/* Online Model Provider Endpoint (BYOK) */}
                <div className="space-y-4">
                  <div>
                    <h2 className="text-[15px] font-semibold tracking-tight text-[var(--ink-primary)]">
                      Online Model Provider Endpoint (BYOK)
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
                            { id: 'openrouter' as LlmProviderId, name: 'OpenRouter' },
                            { id: 'gemini' as LlmProviderId, name: 'Google Gemini' },
                            { id: 'anthropic' as LlmProviderId, name: 'Anthropic' },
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
                        onChange={(e) => {
                          const nextKey = e.target.value;
                          setApiKey(nextKey);
                          const detected = detectProviderFromApiKey(nextKey);
                          if (detected && detected !== provider && provider !== 'custom') {
                            handleSelectProvider(detected);
                          }
                        }}
                        placeholder={currentPreset?.requiresKey === false ? 'Not required for local server' : 'sk-... / sk-or-... / AIza...'}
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
                    disabled={testing || submitting}
                    onClick={handleVerifyConnection}
                    className="h-9 px-3.5 text-xs font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--surface-canvas)] text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-40 inline-flex items-center gap-1.5 transition-colors"
                  >
                    {testing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Verify Endpoint
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleOpenStudio(true)}
                      className="h-9 px-3.5 text-xs font-medium rounded-lg border border-[var(--border-strong)] bg-[var(--surface-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] disabled:opacity-40 transition-colors"
                    >
                      Open Local Workspace
                    </button>

                    <button
                      type="button"
                      disabled={submitting}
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
