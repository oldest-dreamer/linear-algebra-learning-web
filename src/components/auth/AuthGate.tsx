import React, { createContext, useContext, useState, useEffect } from 'react';
import { ShieldCheck, Loader2, AlertCircle, Lock } from 'lucide-react';
import { neonClient, isNeonConfigured } from '../../lib/neon';
import { AuthenticatedNeonUser } from './AuthMenu';

interface NeonAuthContextValue {
  user: AuthenticatedNeonUser | null;
  setUser: (user: AuthenticatedNeonUser | null) => void;
  signOut: () => Promise<void>;
}

const NeonAuthContext = createContext<NeonAuthContextValue>({
  user: null,
  setUser: () => {},
  signOut: async () => {},
});

export function useNeonAuth(): NeonAuthContextValue {
  return useContext(NeonAuthContext);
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
    if (typeof errObj.statusText === 'string' && errObj.statusText.trim()) {
      return errObj.statusText;
    }
  }
  if (typeof obj.error === 'string' && obj.error.trim()) {
    return obj.error;
  }
  return null;
}

function isRunningInIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

interface AuthGateProps {
  children: React.ReactNode;
  onUserChanged?: (user: AuthenticatedNeonUser | null) => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({ children, onUserChanged }) => {
  const inIframe = isRunningInIframe();
  const [user, setUserState] = useState<AuthenticatedNeonUser | null>(null);
  const [checkingSession, setCheckingSession] = useState<boolean>(isNeonConfigured && !inIframe);
  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [googleSubmitting, setGoogleSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const updateUser = (nextUser: AuthenticatedNeonUser | null) => {
    setUserState(nextUser);
    onUserChanged?.(nextUser);
  };

  useEffect(() => {
    if (inIframe || !isNeonConfigured || !neonClient) {
      setCheckingSession(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const sessionRes = await neonClient.auth.getSession();
        if (cancelled) return;
        const foundUser = extractUserFromResult(sessionRes);
        updateUser(foundUser);
      } catch {
        if (!cancelled) updateUser(null);
      } finally {
        if (!cancelled) setCheckingSession(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [inIframe]);

  const handleSignOut = async () => {
    if (neonClient) {
      try {
        await neonClient.auth.signOut();
      } catch {
        // Ignore sign-out network error and clear local session state immediately
      }
    }
    updateUser(null);
    setPassword('');
    setErrorMsg(null);
  };

  // Bypass login gate inside embedded iframes or when Neon Auth is not configured
  if (inIframe || !isNeonConfigured || !neonClient) {
    return (
      <NeonAuthContext.Provider value={{ user: null, setUser: updateUser, signOut: handleSignOut }}>
        {children}
      </NeonAuthContext.Provider>
    );
  }

  // Full-screen loading state while checking existing Neon session (or OAuth callback return)
  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-sky-400" />
          <div className="text-lg font-bold tracking-tight text-slate-100">CoreForge</div>
          <p className="text-xs font-mono text-slate-400">Checking session...</p>
        </div>
      </div>
    );
  }

  const handleContinueWithGoogle = async () => {
    if (!neonClient || googleSubmitting || submitting) return;
    setGoogleSubmitting(true);
    setErrorMsg(null);

    try {
      const result: unknown = await neonClient.auth.signIn.social({
        provider: 'google',
        callbackURL: window.location.origin,
      });

      const socialError = extractErrorFromResult(result);
      if (socialError) {
        setErrorMsg(socialError);
        setGoogleSubmitting(false);
        return;
      }

      // If signIn.social resolved directly with a user or session without full-page redirect
      let authedUser = extractUserFromResult(result);
      if (!authedUser) {
        const sessionRes = await neonClient.auth.getSession();
        authedUser = extractUserFromResult(sessionRes);
      }

      if (authedUser) {
        updateUser(authedUser);
        setGoogleSubmitting(false);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Google sign-in failed. Please verify Google OAuth is enabled in your Neon Auth project.'
      );
      setGoogleSubmitting(false);
    }
  };

  const handleSubmitEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!neonClient || submitting || googleSubmitting) return;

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
        const fallbackName = name.trim() || cleanEmail.split('@')[0] || 'CoreForge Student';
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
        setPassword('');
        updateUser(authedUser);
      } else {
        setErrorMsg('Authentication succeeded, but no active session was returned. Please sign in.');
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to reach the authentication service right now.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Mandatory Full-Screen Sign-In / Create Account Gate (Zero skip/guest buttons)
  if (!user) {
    return (
      <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md rounded-2xl bg-slate-950 border border-slate-800 p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="space-y-2 text-center">
            <div className="w-11 h-11 rounded-2xl bg-sky-500/15 border border-sky-500/30 flex items-center justify-center text-sky-400 mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-100">CoreForge</h1>
            <p className="text-xs text-slate-400">
              Mastery-Locked Computer Science, Silicon Architecture &amp; Visual Linear Algebra
            </p>
          </div>

          {/* Prominent "Continue with Google" Button */}
          <button
            type="button"
            onClick={handleContinueWithGoogle}
            disabled={googleSubmitting || submitting}
            className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-900 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-3 shadow-md transition-colors cursor-pointer"
          >
            {googleSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
                <span>Redirecting to Google...</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                <span>Continue with Google</span>
              </>
            )}
          </button>

          {/* Visual Divider */}
          <div className="relative flex items-center justify-center">
            <div className="border-t border-slate-800 w-full" />
            <span className="bg-slate-950 px-3 text-[11px] font-mono uppercase tracking-wider text-slate-500 whitespace-nowrap">
              or continue with email
            </span>
            <div className="border-t border-slate-800 w-full" />
          </div>

          {/* Sign In / Create Account Toggle Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setErrorMsg(null);
              }}
              className={`py-2.5 rounded-lg text-xs font-bold transition-colors ${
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
              className={`py-2.5 rounded-lg text-xs font-bold transition-colors ${
                tab === 'signup'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmitEmail} className="space-y-4">
            {tab === 'signup' && (
              <div className="space-y-1.5">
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

            <div className="space-y-1.5">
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

            <div className="space-y-1.5">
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
              disabled={submitting || googleSubmitting}
              className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{tab === 'signin' ? 'Signing In...' : 'Creating Account...'}</span>
                </>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  <span>{tab === 'signin' ? 'Sign In to CoreForge' : 'Create Account & Enter'}</span>
                </>
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-900 text-[11px] text-slate-500 text-center">
            Sign in is required to access the 36-chapter curriculum and cloud mastery sync.
          </div>
        </div>
      </div>
    );
  }

  return (
    <NeonAuthContext.Provider value={{ user, setUser: updateUser, signOut: handleSignOut }}>
      {children}
    </NeonAuthContext.Provider>
  );
};
