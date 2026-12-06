import { neonClient, isNeonConfigured } from './neon';
import { ChapterProgressState, UserProgressStore } from '../types/curriculum';
import { CURRICULUM_MAP } from '../data/curriculumMap';

const VALID_CHAPTER_IDS = new Set(CURRICULUM_MAP.map((c) => c.id));

function isValidProgressStore(obj: unknown): obj is UserProgressStore {
  if (!obj || typeof obj !== 'object') return false;
  const candidate = obj as Record<string, unknown>;
  return Array.isArray(candidate.masteredChapters) && typeof candidate.chapters === 'object' && candidate.chapters !== null;
}

/**
 * Safely merges local and cloud legitimate progress without ever inventing unlocked chapters.
 */
export function mergeUserProgressStores(
  localStore: UserProgressStore,
  cloudRaw: unknown
): UserProgressStore {
  if (!isValidProgressStore(cloudRaw)) {
    return localStore;
  }

  const cloudStore = cloudRaw;

  // Union of legitimate mastered chapter IDs
  const mergedMasteredSet = new Set<number>();
  for (const id of [...localStore.masteredChapters, ...cloudStore.masteredChapters]) {
    if (typeof id === 'number' && VALID_CHAPTER_IDS.has(id)) {
      mergedMasteredSet.add(id);
    }
  }
  const masteredChapters = Array.from(mergedMasteredSet).sort((a, b) => a - b);

  // Merge per-chapter progress records
  const allChapterKeys = new Set<number>([
    ...Object.keys(localStore.chapters).map(Number),
    ...Object.keys(cloudStore.chapters).map(Number),
  ]);

  const mergedChapters: Record<number, ChapterProgressState> = {};

  for (const chId of allChapterKeys) {
    if (!VALID_CHAPTER_IDS.has(chId)) continue;
    const loc = localStore.chapters[chId];
    const cld = cloudStore.chapters[chId];

    if (loc && !cld) {
      mergedChapters[chId] = loc;
      continue;
    }
    if (cld && !loc) {
      mergedChapters[chId] = cld;
      continue;
    }
    if (!loc || !cld) continue;

    const highestUnlockedStage = Math.max(
      loc.highestUnlockedStage || 1,
      cld.highestUnlockedStage || 1
    );

    const practiceAttempts = {
      ...(loc.practiceAttempts || {}),
      ...(cld.practiceAttempts || {}),
    };
    for (const [qId, locAttempt] of Object.entries(loc.practiceAttempts || {})) {
      const cldAttempt = cld.practiceAttempts?.[qId];
      if (cldAttempt) {
        practiceAttempts[qId] = {
          submittedAnswer: cldAttempt.submittedAnswer || locAttempt.submittedAnswer,
          unlockedSolution: Boolean(locAttempt.unlockedSolution || cldAttempt.unlockedSolution),
          hintLevel: Math.max(locAttempt.hintLevel || 0, cldAttempt.hintLevel || 0) as 0 | 1 | 2,
        };
      }
    }

    const projectChecklist: Record<string, boolean> = {
      ...(loc.projectChecklist || {}),
      ...(cld.projectChecklist || {}),
    };
    for (const key of Object.keys(projectChecklist)) {
      projectChecklist[key] = Boolean(
        loc.projectChecklist?.[key] || cld.projectChecklist?.[key]
      );
    }

    // Prefer a passed bossSession, or whichever session has more progress
    let bossSession = cld.bossSession || loc.bossSession;
    if (loc.bossSession?.passed && !cld.bossSession?.passed) {
      bossSession = loc.bossSession;
    } else if (cld.bossSession?.passed && !loc.bossSession?.passed) {
      bossSession = cld.bossSession;
    } else if (loc.bossSession && cld.bossSession) {
      bossSession =
        (loc.bossSession.masteryScore || 0) >= (cld.bossSession.masteryScore || 0)
          ? loc.bossSession
          : cld.bossSession;
    }

    mergedChapters[chId] = {
      highestUnlockedStage,
      practiceAttempts,
      projectChecklist,
      ...(bossSession ? { bossSession } : {}),
    };
  }

  return {
    masteredChapters,
    chapters: mergedChapters,
    lastActiveChapterId:
      cloudStore.lastActiveChapterId ?? localStore.lastActiveChapterId ?? null,
  };
}

/**
 * On sign-in: fetches the user's row from public.coreforge_progress (user_id = session.user.id).
 * If cloud progress exists, merges and restores it into local state;
 * if none exists yet, uploads current local progress via upsert.
 */
export async function syncProgressOnSignIn(
  userId: string,
  currentLocalStore: UserProgressStore
): Promise<{ store: UserProgressStore; synced: boolean }> {
  if (!isNeonConfigured || !neonClient || !userId) {
    return { store: currentLocalStore, synced: false };
  }

  try {
    const { data, error } = await neonClient
      .from('coreforge_progress')
      .select('user_id, progress_json, updated_at')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.warn('[ProgressSync] Could not fetch cloud progress:', error.message);
      return { store: currentLocalStore, synced: false };
    }

    if (data && data.progress_json) {
      const rawJson =
        typeof data.progress_json === 'string'
          ? JSON.parse(data.progress_json)
          : data.progress_json;
      const merged = mergeUserProgressStores(currentLocalStore, rawJson);

      // Upsert merged state so cloud also has any local progress earned prior to sign-in
      await neonClient.from('coreforge_progress').upsert(
        {
          user_id: userId,
          progress_json: merged,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );

      return { store: merged, synced: true };
    } else {
      // No cloud row exists yet — upload current local progress
      const { error: upsertErr } = await neonClient.from('coreforge_progress').upsert(
        {
          user_id: userId,
          progress_json: currentLocalStore,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );

      if (upsertErr) {
        console.warn('[ProgressSync] Initial cloud upsert error:', upsertErr.message);
        return { store: currentLocalStore, synced: false };
      }

      return { store: currentLocalStore, synced: true };
    }
  } catch (err) {
    console.warn('[ProgressSync] Network/parse error during sign-in sync:', err);
    return { store: currentLocalStore, synced: false };
  }
}

let debounceTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Debounced upsert of latest legitimate progress JSON to public.coreforge_progress.
 * Wrapped in try/catch so it never blocks UI if offline.
 */
export function debouncedUpsertCloudProgress(
  userId: string,
  store: UserProgressStore,
  onStatusChange?: (status: 'syncing' | 'synced' | 'offline') => void
): void {
  if (!isNeonConfigured || !neonClient || !userId) return;

  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  onStatusChange?.('syncing');

  debounceTimer = setTimeout(async () => {
    try {
      if (!neonClient) return;
      const { error } = await neonClient.from('coreforge_progress').upsert(
        {
          user_id: userId,
          progress_json: store,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );

      if (error) {
        console.warn('[ProgressSync] Upsert error:', error.message);
        onStatusChange?.('offline');
      } else {
        onStatusChange?.('synced');
      }
    } catch (err) {
      console.warn('[ProgressSync] Offline or network error during upsert:', err);
      onStatusChange?.('offline');
    }
  }, 750);
}
