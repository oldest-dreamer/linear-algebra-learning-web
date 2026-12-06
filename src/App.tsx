import React, { useState, useEffect, useRef } from 'react';
import { Download, Upload, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  ChapterProgressState,
  StepId,
  TrackId,
  UserProgressStore,
} from './types/curriculum';
import {
  CURRICULUM_MAP,
  getChapterMeta,
  isChapterUnlocked,
} from './data/curriculumMap';
import { SkillTreeView } from './components/SkillTreeView';
import { ChapterView } from './components/ChapterView';
import { LearnErrorBoundary } from './components/learn/LearnTools';
import { AuthMenu, AuthenticatedNeonUser } from './components/auth/AuthMenu';
import { AuthGate } from './components/auth/AuthGate';
import {
  syncProgressOnSignIn,
  debouncedUpsertCloudProgress,
} from './lib/progressSync';

const STORAGE_KEY = 'coreforge_mastery_progress_v1';

const DEFAULT_CHAPTER_PROGRESS: ChapterProgressState = {
  highestUnlockedStage: 1,
  practiceAttempts: {},
  projectChecklist: {},
};

const INITIAL_STORE: UserProgressStore = {
  masteredChapters: [],
  chapters: {
    1: { ...DEFAULT_CHAPTER_PROGRESS },
    5: { ...DEFAULT_CHAPTER_PROGRESS },
  },
  lastActiveChapterId: null,
};

export default function App() {
  const [store, setStore] = useState<UserProgressStore>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as UserProgressStore;
        if (parsed && Array.isArray(parsed.masteredChapters) && parsed.chapters) {
          return parsed;
        }
      }
    } catch {
      // Fallback to clean initial store
    }
    return INITIAL_STORE;
  });

  const [activeView, setActiveView] = useState<'skill-tree' | 'chapter'>('skill-tree');
  const [activeChapterId, setActiveChapterId] = useState<number>(1);
  const [stepFilter, setStepFilter] = useState<'ALL' | StepId>('ALL');
  const [trackFilter, setTrackFilter] = useState<'ALL' | TrackId>('ALL');

  // Progress Backup Export / Import Modal
  const [backupModalOpen, setBackupModalOpen] = useState<boolean>(false);
  const [importJsonText, setImportJsonText] = useState<string>('');
  const [importFeedback, setImportFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Server AI Provider Configuration Status
  const [providerStatus, setProviderStatus] = useState<{
    checked: boolean;
    anyConfigured: boolean;
    configuredProviders: string[];
  }>({ checked: false, anyConfigured: true, configuredProviders: [] });

  // Neon Managed Better Auth User & Cloud Progress Sync State
  const [authUser, setAuthUser] = useState<AuthenticatedNeonUser | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'offline'>('idle');
  const initialCloudSyncDoneRef = useRef<boolean>(false);
  const storeRef = useRef<UserProgressStore>(store);
  storeRef.current = store;

  const handleUserChanged = async (nextUser: AuthenticatedNeonUser | null) => {
    setAuthUser(nextUser);
    if (!nextUser) {
      initialCloudSyncDoneRef.current = false;
      setSyncStatus('idle');
      return;
    }

    setSyncStatus('syncing');
    try {
      const { store: mergedStore, synced } = await syncProgressOnSignIn(
        nextUser.id,
        storeRef.current
      );
      setStore(mergedStore);
      initialCloudSyncDoneRef.current = true;
      setSyncStatus(synced ? 'synced' : 'offline');
    } catch {
      initialCloudSyncDoneRef.current = true;
      setSyncStatus('offline');
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore quota errors
    }

    if (authUser && initialCloudSyncDoneRef.current) {
      debouncedUpsertCloudProgress(authUser.id, store, (status) => {
        setSyncStatus(status);
      });
    }
  }, [store, authUser]);

  useEffect(() => {
    fetch('/api/status')
      .then((r) => r.json())
      .then((data) => {
        if (data && typeof data.anyConfigured === 'boolean') {
          setProviderStatus({
            checked: true,
            anyConfigured: data.anyConfigured,
            configuredProviders: Array.isArray(data.configuredProviders)
              ? data.configuredProviders
              : [],
          });
        }
      })
      .catch(() => {
        // Ignore offline status check
      });
  }, []);

  // Strict Anti-Bypass Selection Handler: refuses to open any locked chapter in state/routing
  const handleSelectChapter = (chapterId: number) => {
    if (!isChapterUnlocked(chapterId, store.masteredChapters)) {
      return;
    }
    setActiveChapterId(chapterId);
    setActiveView('chapter');
    setStore((prev) => ({
      ...prev,
      lastActiveChapterId: chapterId,
      chapters: {
        ...prev.chapters,
        [chapterId]: prev.chapters[chapterId] || { ...DEFAULT_CHAPTER_PROGRESS },
      },
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateChapterProgress = (
    chapterId: number,
    updater: (prev: ChapterProgressState) => ChapterProgressState
  ) => {
    setStore((prev) => {
      const current = prev.chapters[chapterId] || { ...DEFAULT_CHAPTER_PROGRESS };
      return {
        ...prev,
        chapters: {
          ...prev.chapters,
          [chapterId]: updater(current),
        },
      };
    });
  };

  const handleMarkChapterMastered = (chapterId: number) => {
    setStore((prev) => {
      if (prev.masteredChapters.includes(chapterId)) return prev;
      return {
        ...prev,
        masteredChapters: [...prev.masteredChapters, chapterId],
      };
    });
  };

  const handleExportProgress = () => {
    const jsonStr = JSON.stringify(store, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `coreforge-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportProgress = () => {
    try {
      const parsed = JSON.parse(importJsonText) as UserProgressStore;
      if (!parsed || !Array.isArray(parsed.masteredChapters) || typeof parsed.chapters !== 'object') {
        setImportFeedback({
          type: 'error',
          message: 'Invalid JSON schema: missing masteredChapters array or chapters map.',
        });
        return;
      }
      // Validate chapter IDs
      const validIds = new Set(CURRICULUM_MAP.map((c) => c.id));
      const cleanMastered = parsed.masteredChapters.filter(
        (id) => typeof id === 'number' && validIds.has(id)
      );
      setStore({
        masteredChapters: cleanMastered,
        chapters: parsed.chapters,
        lastActiveChapterId: parsed.lastActiveChapterId ?? null,
      });
      setImportFeedback({
        type: 'success',
        message: `Successfully restored progress (${cleanMastered.length} mastered chapters).`,
      });
      setImportJsonText('');
    } catch (err) {
      setImportFeedback({
        type: 'error',
        message: `JSON Parse Error: ${err instanceof Error ? err.message : 'Invalid JSON'}`,
      });
    }
  };

  const currentChapterMeta = getChapterMeta(activeChapterId) || CURRICULUM_MAP[0];
  const currentChapterProgress =
    store.chapters[currentChapterMeta.id] || DEFAULT_CHAPTER_PROGRESS;

  const mainAppContent = (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col justify-between">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 flex items-center justify-between gap-8 px-6 py-4 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
        {/* Zone 1: Single text element brand wordmark */}
        <button
          type="button"
          onClick={() => setActiveView('skill-tree')}
          className="text-lg font-bold tracking-tight text-slate-100 hover:text-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          CoreForge
        </button>

        {/* Zone 2: 4–5 concise single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <button
            type="button"
            onClick={() => {
              setActiveView('skill-tree');
              setTrackFilter('ALL');
            }}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'skill-tree' && trackFilter === 'ALL'
                ? 'text-sky-400 underline underline-offset-8'
                : ''
            }`}
          >
            Skill Tree
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveView('skill-tree');
              setTrackFilter('A');
            }}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'skill-tree' && trackFilter === 'A'
                ? 'text-sky-400 underline underline-offset-8'
                : ''
            }`}
          >
            Track A Hardware
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveView('skill-tree');
              setTrackFilter('B');
            }}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'skill-tree' && trackFilter === 'B'
                ? 'text-amber-400 underline underline-offset-8'
                : ''
            }`}
          >
            Track B Visual Math
          </button>
          <button
            type="button"
            onClick={() => handleSelectChapter(1)}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'chapter' && activeChapterId === 1
                ? 'text-sky-400 underline underline-offset-8'
                : ''
            }`}
          >
            Chapter 1 Lab
          </button>
          <button
            type="button"
            onClick={() => handleSelectChapter(5)}
            className={`hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeView === 'chapter' && activeChapterId === 5
                ? 'text-amber-400 underline underline-offset-8'
                : ''
            }`}
          >
            Chapter 5 Lab
          </button>
        </nav>

        {/* Zone 3: Auth Menu + Primary Action (Progress Backup JSON) */}
        <div className="flex items-center gap-3 shrink-0">
          <LearnErrorBoundary fallback={null}>
            <AuthMenu syncStatus={syncStatus} />
          </LearnErrorBoundary>
          <button
            type="button"
            onClick={() => {
              setImportFeedback(null);
              setBackupModalOpen(true);
            }}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-500 rounded-lg hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0"
          >
            Progress Backup
          </button>
        </div>
      </header>

      {/* Friendly Setup Banner if no API Key is configured in .env yet */}
      {providerStatus.checked && !providerStatus.anyConfigured && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4">
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 text-xs text-amber-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                <strong>AI Tutor & Boss Gate Provider Notice:</strong> No live API key detected in{' '}
                <code className="font-mono">.env</code> yet. Configure{' '}
                <code className="font-mono">GROQ_API_KEY</code>,{' '}
                <code className="font-mono">OPENROUTER_API_KEY</code>, or{' '}
                <code className="font-mono">GEMINI_API_KEY</code> in the Secrets panel to enable live AI
                Socratic grading.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Container (1440px Desktop Presence) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {activeView === 'skill-tree' ? (
          <SkillTreeView
            masteredChapters={store.masteredChapters}
            onSelectChapter={handleSelectChapter}
            activeStepFilter={stepFilter}
            onChangeStepFilter={setStepFilter}
            activeTrackFilter={trackFilter}
            onChangeTrackFilter={setTrackFilter}
          />
        ) : (
          <ChapterView
            chapterMeta={currentChapterMeta}
            progress={currentChapterProgress}
            isMastered={store.masteredChapters.includes(currentChapterMeta.id)}
            onUpdateProgress={(updater) =>
              handleUpdateChapterProgress(currentChapterMeta.id, updater)
            }
            onMarkChapterMastered={handleMarkChapterMastered}
            onBackToSkillTree={() => setActiveView('skill-tree')}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-800/80 px-6 py-5 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            CoreForge · Mastery-Locked CSE, Core PC Architecture, x86-64 Assembly & Visual Linear Algebra
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveView('skill-tree')}
              className="hover:text-slate-200 transition-colors"
            >
              36-Node Skill Tree
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setBackupModalOpen(true)}
              className="hover:text-slate-200 transition-colors"
            >
              Export / Import JSON Progress
            </button>
          </div>
        </div>
      </footer>

      {/* Safe Export / Import JSON Progress Backup Modal */}
      {backupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-slate-950 border border-slate-800 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-100">
                Export / Import Mastery Progress Backup (JSON)
              </h3>
              <button
                type="button"
                onClick={() => setBackupModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="text-xs font-semibold text-slate-200">
                1. Export Current Progress Snapshot
              </div>
              <p className="text-xs text-slate-400">
                Download your mastered chapters ({store.masteredChapters.length}/36), completed checklists,
                and stage unlocks as a portable JSON file.
              </p>
              <button
                type="button"
                onClick={handleExportProgress}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download JSON Backup</span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="text-xs font-semibold text-slate-200">
                2. Restore Progress from JSON Backup
              </div>
              <textarea
                rows={4}
                value={importJsonText}
                onChange={(e) => setImportJsonText(e.target.value)}
                placeholder='Paste exported JSON backup here (e.g. {"masteredChapters":[1],"chapters":{...}})'
                className="w-full p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-sky-500"
              />
              {importFeedback && (
                <div
                  className={`p-2.5 rounded-lg text-xs flex items-center gap-2 ${
                    importFeedback.type === 'success'
                      ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300'
                      : 'bg-rose-500/15 border border-rose-500/40 text-rose-300'
                  }`}
                >
                  {importFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{importFeedback.message}</span>
                </div>
              )}
              <button
                type="button"
                disabled={!importJsonText.trim()}
                onClick={handleImportProgress}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-semibold text-xs transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Import & Restore JSON</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <LearnErrorBoundary fallback={mainAppContent}>
      <AuthGate onUserChanged={handleUserChanged}>{mainAppContent}</AuthGate>
    </LearnErrorBoundary>
  );
}
