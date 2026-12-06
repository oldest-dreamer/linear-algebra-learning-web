import React from 'react';
import { LogOut, Cloud } from 'lucide-react';
import { neonClient, isNeonConfigured } from '../../lib/neon';
import { useNeonAuth } from './AuthGate';

export interface AuthenticatedNeonUser {
  id: string;
  email: string;
  name?: string;
}

interface AuthMenuProps {
  syncStatus: 'idle' | 'syncing' | 'synced' | 'offline';
}

export const AuthMenu: React.FC<AuthMenuProps> = ({ syncStatus }) => {
  const { user, signOut } = useNeonAuth();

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

  if (!user) {
    return null;
  }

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
        onClick={signOut}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-medium transition-colors"
        title="Sign Out"
      >
        <LogOut className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Sign Out</span>
      </button>
    </div>
  );
};
