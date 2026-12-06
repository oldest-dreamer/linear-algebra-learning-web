import React, { useState, useEffect } from 'react';
import { LogIn, LogOut, UserCheck, Cloud, Loader2, X, AlertCircle } from 'lucide-react';
import { neonClient, isNeonConfigured } from '../../lib/neon';

export interface AuthenticatedNeonUser {
  id: string;
  email: string;
  name?: string;
}

interface AuthMenuProps {
  syncStatus: 'idle' | 'syncing' | 'synced' | 'offline';
  onUserChanged: (user: AuthenticatedNeonUser | null) => void;
}

function extractUserFromResult(res: unknown): AuthenticatedNeonUser | null {
  if (!res || typeof res !== 'object') return null;
  const obj = res as Record<string, unknown>;
  const dataObj = (obj.data && typeof obj.data === 'object' ? obj.data : obj) as Record<
    string,
    unknown
  >;
  const userObj = (dataObj.user && typeof dataObj.user === 'object'
    ? dataObj.user
    : null) as Record<string, unknown> | null;

  if (userObj && typeof userObj.id === 'string' && typeof userObj.email === 'string') {
    return {
      id: userObj.id,
      email: userObj.email,
      name: typeof userObj.name === 'string' ? userObj.name : undefined,
    };
  }
  return null;
}

function extractErrorFromResult(res: unknown): string | null {
  if (!res || typeof res !== 'object') return null;
  const obj = res as Record<string, unknown>;
  if (obj.error && typeof obj.error === 'object') {
    const errObj = obj.error as Record<string, unknown>;
    if (typeof errObj.message === 'string' && errObj.message.trim()) {
      return errObj.message;
    }
  }
  return null;
}

export const AuthMenu: React.FC<AuthMenuProps> = ({ syncStatus, onUserChanged }) => {
  const [user, setUser] = useState<AuthenticatedNeonUser | null>(null);
  const [checkingSession, setCheckingSession] = useState<boolean>(isNeonConfigured);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isNeonConfigured || !neonClient) {
      setCheckingSession(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const sessionRes = await neonClient.auth.getSession();
        if (cancelled) return;
        const foundUser = extractUserFromResult(sessionRes);
        setUser(foundUser);
        onUserChanged(foundUser);
      } catch {
        // Silent guest fallback if auth endpoint is unreachable
      } finally {
        if (!cancelled) setCheckingSession(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!isNeonConfigured || !neonClient) {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 text-slate-400 border border-slate-800 text-xs font-mono select-none"
        title="Local browser storage active (VITE_NEON_AUTH_URL not configured)"
      >
        Guest Mode
      </span>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!neonClient || submitting) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setErrorMsg('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      let result: unknown;
      if (tab === 'signin') {
        result = await neonClient.auth.signIn.email({
          email: cleanEmail,
          password,
        });
      } else {
        const fallbackName = name.trim() || cleanEmail.split('@')[0] || 'CoreForge Engineer';
        result = await neonClient.auth.signUp.email({
          email: cleanEmail,
          password,
          name: fallbackName,
        });
      }

      const authError = extractErrorFromResult(result);
      if (authError) {
        setErrorMsg(authError);
        return;
      }

      let authedUser = extractUserFromResult(result);
      if (!authedUser) {
        const sessionRes = await neonClient.auth.getSession();
        authedUser = extractUserFromResult(sessionRes);
      }

      if (authedUser) {
        setUser(authedUser);
        onUserChanged(authedUser);
        setModalOpen(false);
        setPassword('');
      } else {
        setErrorMsg('Authentication succeeded, but no user session was returned. Please sign in.');
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to reach Neon Auth service right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    if (!neonClient) return;
    try {
      await neonClient.auth.signOut();
    } catch {
      // Ignore network error on sign-out
    } finally {
      setUser(null);
      onUserChanged(null);
    }
  };

  if (checkingSession) {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 text-slate-400 border border-slate-800 text-xs">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
        <span>Auth...</span>
      </span>
    );
  }

  if (user) {
    const initial = (user.name || user.email || 'U').trim().charAt(0).toUpperCase();
    return (
      <div className="flex items-center gap-2">
        <div
          className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
          title={user.email}
        >
          <span className="w-5 h-5 rounded-md bg-sky-500/20 border border-sky-500/40 text-sky-300 font-bold flex items-center justify-center text-[11px]">
            {initial}
          </span>
          <span className="hidden sm:inline max-w-[140px] truncate font-medium">
            {user.email}
          </span>
          <span
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono ${
              syncStatus === 'syncing'
                ? 'bg-sky-500/15 text-sky-300'
                : syncStatus === 'offline'
                ? 'bg-amber-500/15 text-amber-300'
                : 'bg-emerald-500/15 text-emerald-300'
            }`}
          >
            <Cloud className="w-3 h-3" />
            {syncStatus === 'syncing'
              ? 'Syncing'
              : syncStatus === 'offline'
              ? 'Local'
              : 'Synced'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-medium transition-colors"
          title="Sign Out"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Sign Out</span>
        </button>
      </div>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setErrorMsg(null);
          setModalOpen(true);
        }}
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-100 border border-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
      >
        <LogIn className="w-3.5 h-3.5 text-sky-400" />
        <span>Sign In</span>
      </button>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-950 border border-slate-800 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-sky-400" />
                <h3 className="text-base font-bold text-slate-100">
                  CoreForge Cloud Progress Sync
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Sign In / Sign Up Tabs */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setTab('signin');
                  setErrorMsg(null);
                }}
                className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                  tab === 'signin'
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('signup');
                  setErrorMsg(null);
                }}
                className={`py-2 rounded-lg text-xs font-bold transition-colors ${
                  tab === 'signup'
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {tab === 'signup' && (
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-300">
                    Name (optional)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ada Lovelace"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-300">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-300">Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-xs text-rose-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{tab === 'signin' ? 'Signing In...' : 'Creating Account...'}</span>
                  </>
                ) : (
                  <span>{tab === 'signin' ? 'Sign In & Sync Progress' : 'Create Account & Sync'}</span>
                )}
              </button>
            </form>

            <p className="text-[11px] text-slate-400 text-center">
              Your local chapter progress is automatically merged and backed up to Neon on sign-in.
            </p>
          </div>
        </div>
      )}
    </>
  );
};
