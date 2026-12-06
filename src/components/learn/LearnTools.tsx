import React, { Component, ErrorInfo, ReactNode, useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Layers,
  Loader2,
  ShieldAlert,
  RotateCcw,
  CheckCircle2,
  Send,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  LifeBuoy,
  FlaskConical,
} from 'lucide-react';
import { RichMathText } from '../MathBlock';
import { getLearnPack } from '../../data/learn';
import { LearnPack } from '../../data/learn/types';

// ============================================================================
// 0. SILENT ERROR BOUNDARY (Falls back to original UI if any new tool fails)
// ============================================================================
interface LearnErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface LearnErrorBoundaryState {
  hasError: boolean;
}

export class LearnErrorBoundary extends Component<LearnErrorBoundaryProps, LearnErrorBoundaryState> {
  constructor(props: LearnErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_: Error): LearnErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn('[LearnErrorBoundary] Falling back silently to default UI:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// Deterministic string hash for localStorage cache keys
function hashFormulaKey(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

// ============================================================================
// 1. DECODE FORMULA BUTTON + INLINE EXPANDABLE CARD (Stage 1 Cards)
// ============================================================================
interface DecodeFormulaButtonProps {
  chapterId: number;
  chapterTitle: string;
  sectionId: string;
  sectionTitle: string;
  formulaText: string;
}

export const DecodeFormulaButton: React.FC<DecodeFormulaButtonProps> = ({
  chapterId,
  chapterTitle,
  sectionId,
  sectionTitle,
  formulaText,
}) => {
  const cacheKey = `coreforge_decode_${chapterId}_${sectionId}_${hashFormulaKey(formulaText)}`;
  const [decodedText, setDecodedText] = useState<string | null>(() => {
    try {
      return localStorage.getItem(cacheKey);
    } catch {
      return null;
    }
  });
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [cooldown, setCooldown] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [providerBadge, setProviderBadge] = useState<string | null>(null);
  const inFlightRef = useRef<boolean>(false);

  if (!formulaText || !formulaText.trim()) {
    return null;
  }

  const handleDecode = async (forceRefresh = false) => {
    // If already cached and not forcing refresh, just toggle open/close
    if (decodedText && !forceRefresh) {
      setIsOpen((prev) => !prev);
      return;
    }

    if (inFlightRef.current || isLoading || cooldown) return;

    inFlightRef.current = true;
    setIsLoading(true);
    setErrorMsg(null);
    setIsOpen(true);

    try {
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'decode',
          chapterTitle,
          activeSection: sectionTitle,
          formulaText: formulaText.slice(0, 1800),
          userQuery: `Please decode every symbol and formula in "${sectionTitle}" for a total beginner.`,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setErrorMsg(
          data.message ||
            'All AI tutor providers are momentarily busy. Wait a few seconds and click Retry.'
        );
      } else if (data.reply) {
        setDecodedText(data.reply);
        if (data.provider) setProviderBadge(data.provider);
        try {
          localStorage.setItem(cacheKey, data.reply);
        } catch {
          // Ignore storage quota errors safely
        }
      }
    } catch {
      setErrorMsg('Could not reach the AI decoder right now. Please click Retry in a moment.');
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
      setCooldown(true);
      setTimeout(() => {
        setCooldown(false);
      }, 3000);
    }
  };

  return (
    <div className="mt-4 pt-3 border-t border-slate-800/80">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => handleDecode(false)}
          disabled={isLoading || (cooldown && !decodedText)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
            isOpen && decodedText
              ? 'bg-amber-500/20 text-amber-200 border-amber-500/40'
              : 'bg-slate-900/90 hover:bg-amber-500/15 text-amber-300 border-amber-500/30'
          } disabled:opacity-50`}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
              Decoding Symbols & Formula...
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              {decodedText ? (isOpen ? 'Hide Formula Decoder' : 'Show Decoded Formula') : 'Decode Formula (Plain English + Numbers)'}
              {decodedText && (
                isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />
              )}
            </>
          )}
        </button>

        {decodedText && isOpen && (
          <button
            type="button"
            onClick={() => handleDecode(true)}
            disabled={isLoading || cooldown}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium text-slate-400 hover:text-amber-300 bg-slate-900/80 border border-slate-800 disabled:opacity-40"
            title="Re-generate formula explanation"
          >
            <RotateCcw className="w-3 h-3" />
            {cooldown ? 'Wait 3s...' : 'Re-decode'}
          </button>
        )}
      </div>

      {isOpen && (
        <div className="mt-3 p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 text-sm text-slate-200 space-y-2">
          <div className="flex items-center justify-between border-b border-amber-500/20 pb-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              Beginner Symbol-by-Symbol Formula Decoder
            </span>
            {providerBadge && (
              <span className="text-[10px] font-mono text-amber-400/80 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/20">
                {providerBadge}
              </span>
            )}
          </div>

          {isLoading && (
            <div className="flex items-center gap-2.5 py-3 text-xs text-amber-200/90">
              <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
              Translating every symbol into plain words and plugging in tiny numbers (1, 2, 3)...
            </div>
          )}

          {!isLoading && errorMsg && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-rose-950/40 border border-rose-500/30 text-xs text-rose-200">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => handleDecode(true)}
                disabled={cooldown}
                className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 font-bold shrink-0 disabled:opacity-40"
              >
                {cooldown ? 'Cooldown (3s)...' : 'Retry Decode'}
              </button>
            </div>
          )}

          {!isLoading && !errorMsg && decodedText && (
            <div className="leading-relaxed text-slate-200">
              <RichMathText text={decodedText} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 2. FLOATING "I'M LOST" BUTTON (Every Chapter Page)
// ============================================================================
interface FloatingLostButtonProps {
  onTriggerLost: () => void;
  stageLabel: string;
}

export const FloatingLostButton: React.FC<FloatingLostButtonProps> = ({
  onTriggerLost,
  stageLabel,
}) => {
  return (
    <div className="fixed bottom-5 right-5 z-40">
      <button
        type="button"
        onClick={onTriggerLost}
        className="group flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-xs sm:text-sm shadow-xl shadow-amber-500/25 border border-amber-300/60 transition-all hover:scale-[1.02] active:scale-95"
        title={`Open AI Tutor and explain ${stageLabel} step by step`}
      >
        <LifeBuoy className="w-4 h-4 sm:w-5 sm:h-5 text-slate-950 animate-pulse" />
        <span>I&apos;m Lost — Explain This Simply</span>
      </button>
    </div>
  );
};

// ============================================================================
// 3. BIG PICTURE LEARN PACK CARD & MICRO-LESSON CARD PAGER (Stage 1)
// ============================================================================
interface BigPictureLearnPackCardProps {
  pack: LearnPack;
  collapsible?: boolean;
  defaultExpanded?: boolean;
}

export const BigPictureLearnPackCard: React.FC<BigPictureLearnPackCardProps> = ({
  pack,
  collapsible = false,
  defaultExpanded = true,
}) => {
  // Local React state only — no localStorage
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);
  const [revealedChecks, setRevealedChecks] = useState<Record<number, boolean>>({});

  const toggleCheck = (idx: number) => {
    setRevealedChecks((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="rounded-2xl border border-emerald-500/35 bg-slate-900/85 p-5 lg:p-6 space-y-5 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400">
              BIG PICTURE · CHAPTER {pack.chapter} QUICK START
            </div>
            <h2 className="text-lg font-bold text-slate-100">
              Big Picture: Intuition, Symbols & Self-Checks
            </h2>
          </div>
        </div>

        {collapsible && (
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          >
            <span>{isExpanded ? 'Collapse Big Picture' : 'Expand Big Picture'}</span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>

      {(!collapsible || isExpanded) && (
        <div className="space-y-5">
          {/* Hook, Analogy, Tiny Example Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/90 border border-emerald-500/25 space-y-1.5">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-emerald-400">
                1. Why It Matters (The Hook)
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{pack.hook}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/90 border border-sky-500/25 space-y-1.5">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-sky-400">
                2. Physical Analogy
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{pack.analogy}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/90 border border-amber-500/25 space-y-1.5">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-amber-400">
                3. Tiny Number Example
              </div>
              <p className="text-sm text-slate-200 leading-relaxed font-mono">{pack.tinyExample}</p>
            </div>
          </div>

          {/* Symbols Decoder Table */}
          {pack.symbols.length > 0 && (
            <div className="space-y-2.5">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                Symbol & Notation Cheat Sheet
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/90">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-400 font-mono text-xs">
                      <th className="py-2.5 px-4 w-48">Symbol / Term</th>
                      <th className="py-2.5 px-4">Plain-English Meaning</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {pack.symbols.map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-900/40">
                        <td className="py-2.5 px-4 font-mono font-bold text-amber-300 whitespace-nowrap">
                          {item.symbol}
                        </td>
                        <td className="py-2.5 px-4 text-slate-200">{item.meaning}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Common Mistakes List */}
          {pack.mistakes.length > 0 && (
            <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 space-y-2">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                Common Beginner Traps to Watch Out For
              </div>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200 list-disc list-inside">
                {pack.mistakes.map((mistake, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {mistake}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Check Yourself Interactive Items */}
          {pack.checks.length > 0 && (
            <div className="space-y-3">
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Check Yourself (20-Second Warm-Up)
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pack.checks.map((chk, idx) => {
                  const isShown = Boolean(revealedChecks[idx]);
                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="text-[11px] font-mono text-emerald-400 font-bold">
                          CHECK Q{idx + 1}
                        </div>
                        <p className="text-sm font-medium text-slate-100">{chk.question}</p>
                      </div>

                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() => toggleCheck(idx)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 transition-colors"
                        >
                          <span>{isShown ? 'Hide answer' : 'Show answer'}</span>
                        </button>

                        {isShown && (
                          <div className="p-3 rounded-lg bg-emerald-950/30 border border-emerald-500/30 text-xs space-y-1">
                            <div className="font-mono font-bold text-emerald-300">
                              Answer: {chk.answer}
                            </div>
                            <div className="text-slate-300">Why: {chk.why}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export interface MicroLessonCardItem {
  id: string;
  badge: string;
  title: string;
  plainTextSummary: string;
  content: ReactNode;
}

interface MicroLessonPagerProps {
  chapterId: number;
  cards: MicroLessonCardItem[];
  fallbackFullLesson: ReactNode;
  onActiveCardChange?: (card: MicroLessonCardItem) => void;
}

export const MicroLessonPager: React.FC<MicroLessonPagerProps> = ({
  chapterId,
  cards,
  fallbackFullLesson,
  onActiveCardChange,
}) => {
  const [showFullLesson, setShowFullLesson] = useState<boolean>(false);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const learnPack = getLearnPack(chapterId);

  const allCards: MicroLessonCardItem[] = learnPack
    ? [
        {
          id: `learn-pack-ch-${chapterId}`,
          badge: 'BIG PICTURE',
          title: 'Big Picture',
          plainTextSummary: `${learnPack.hook} ${learnPack.analogy} ${learnPack.tinyExample}`,
          content: (
            <LearnErrorBoundary fallback={null}>
              <BigPictureLearnPackCard pack={learnPack} collapsible={false} />
            </LearnErrorBoundary>
          ),
        },
        ...cards,
      ]
    : cards;

  // Reset card index when switching chapters
  useEffect(() => {
    setCurrentIndex(0);
  }, [chapterId]);

  const safeIndex = Math.min(Math.max(0, currentIndex), Math.max(0, allCards.length - 1));

  useEffect(() => {
    if (allCards.length > 0 && allCards[safeIndex] && onActiveCardChange) {
      onActiveCardChange(allCards[safeIndex]);
    }
  }, [safeIndex, chapterId, allCards.length]);

  // Fall back automatically if splitting produces fewer than 2 cards
  if (allCards.length < 2) {
    return (
      <div className="space-y-6">
        {learnPack && (
          <LearnErrorBoundary fallback={null}>
            <BigPictureLearnPackCard pack={learnPack} collapsible={true} defaultExpanded={true} />
          </LearnErrorBoundary>
        )}
        {fallbackFullLesson}
      </div>
    );
  }

  const activeCard = allCards[safeIndex];
  const progressPct = Math.round(((safeIndex + 1) / allCards.length) * 100);

  return (
    <div className="space-y-5">
      {/* Top Pager Control Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/90 border border-indigo-500/30 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">
                {showFullLesson
                  ? 'Full Lesson Scroll Mode'
                  : `Micro-Lesson Mode • Card ${safeIndex + 1} of ${allCards.length}`}
              </span>
              {!showFullLesson && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {progressPct}%
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {showFullLesson
                ? 'Viewing all sections and interactive lab on a single page.'
                : 'One concept card at a time so formulas and visuals stay clear.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowFullLesson((prev) => !prev)}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors shrink-0 self-start sm:self-auto"
        >
          <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
          {showFullLesson ? 'Switch to Micro-Lesson Cards' : 'Show full lesson'}
        </button>
      </div>

      {showFullLesson ? (
        <div className="space-y-6">
          {learnPack && (
            <LearnErrorBoundary fallback={null}>
              <BigPictureLearnPackCard pack={learnPack} collapsible={true} defaultExpanded={true} />
            </LearnErrorBoundary>
          )}
          <div>{fallbackFullLesson}</div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Progress Bar & Quick-Jump Pills */}
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/90 space-y-3">
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {allCards.map((card, idx) => {
                const isCurr = idx === safeIndex;
                const isDone = idx < safeIndex;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 border ${
                      isCurr
                        ? 'bg-indigo-600/25 text-indigo-200 border-indigo-500/50 font-bold shadow-sm'
                        : isDone
                        ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20 hover:bg-emerald-500/20'
                        : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-75">
                      {idx + 1}/{allCards.length}
                    </span>
                    <span className="truncate max-w-[160px]">{card.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Micro-Card Content */}
          <div className="transition-all duration-200">{activeCard.content}</div>

          {/* Bottom Back / Next Navigation Bar */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={safeIndex === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              Back
            </button>

            <div className="text-center">
              <span className="text-xs font-mono text-slate-400">
                Card <strong className="text-white">{safeIndex + 1}</strong> of{' '}
                <strong className="text-white">{allCards.length}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.min(allCards.length - 1, prev + 1))}
              disabled={safeIndex >= allCards.length - 1}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 disabled:opacity-40 transition-colors"
            >
              Next Card
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 4. RECOVERY MINI-LESSON CARD (Stage 6 — Offered after a missed real Boss question)
// ============================================================================
interface RecoveryMiniLessonCardProps {
  chapterTitle: string;
  chapterSubtitle: string;
  missedQuestionText: string;
  wrongAnswerText: string;
}

export const RecoveryMiniLessonCard: React.FC<RecoveryMiniLessonCardProps> = ({
  chapterTitle,
  chapterSubtitle,
  missedQuestionText,
  wrongAnswerText,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [cooldown, setCooldown] = useState<boolean>(false);
  const [lessonReply, setLessonReply] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [providerBadge, setProviderBadge] = useState<string | null>(null);
  const inFlightRef = useRef<boolean>(false);

  const handleRequestRecovery = async () => {
    if (inFlightRef.current || isLoading || cooldown) return;

    inFlightRef.current = true;
    setIsOpen(true);
    setIsLoading(true);
    setErrorMsg(null);

    try {
      // Security & pedagogy rule: ONLY send chapter topic, missed question text, and learner's wrong answer.
      // NEVER send the expected solution or grading rubric.
      const res = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'recovery',
          chapterTitle,
          activeSection: chapterSubtitle,
          missedQuestionText: missedQuestionText.slice(0, 1500),
          wrongAnswer: wrongAnswerText.slice(0, 1200),
          userQuery:
            'Help me understand the concept I missed using a brand-new example with different numbers so I can retry the Boss Gate myself.',
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setErrorMsg(
          data.message ||
            'AI Tutor providers are momentarily busy. Please wait a few seconds and click Retry.'
        );
      } else if (data.reply) {
        setLessonReply(data.reply);
        if (data.provider) setProviderBadge(data.provider);
      }
    } catch {
      setErrorMsg('Could not reach the Recovery Tutor right now. Please try again in a moment.');
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
      setCooldown(true);
      setTimeout(() => {
        setCooldown(false);
      }, 3000);
    }
  };

  return (
    <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0 mt-0.5">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
              Stuck on a Boss Gate Question?
            </span>
            <p className="text-xs text-slate-300 mt-0.5">
              Get a quick <strong>Recovery Mini-Lesson</strong> that teaches the underlying concept with a brand-new example (no spoilers) so you can retry the real Boss Gate with confidence.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRequestRecovery}
          disabled={isLoading || cooldown}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shrink-0 transition-colors disabled:opacity-50 self-start sm:self-center"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Building Mini-Lesson...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              {lessonReply ? 'Refresh Recovery Mini-Lesson' : 'Recovery Mini-Lesson'}
            </>
          )}
        </button>
      </div>

      {isOpen && (
        <div className="p-4 rounded-xl bg-slate-950/90 border border-amber-500/30 text-sm text-slate-200 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              Concept Recovery Mini-Lesson (Different Example • Zero Spoilers)
            </span>
            <div className="flex items-center gap-2">
              {providerBadge && (
                <span className="text-[10px] font-mono text-amber-300/80 bg-amber-950/50 px-2 py-0.5 rounded border border-amber-500/20">
                  {providerBadge}
                </span>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Hide
              </button>
            </div>
          </div>

          {isLoading && (
            <div className="flex items-center gap-2.5 py-4 text-xs text-amber-200">
              <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
              Crafting a step-by-step walkthrough using a fresh analogy and tiny numbers...
            </div>
          )}

          {!isLoading && errorMsg && (
            <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/30 text-xs text-rose-200 flex items-center justify-between gap-2">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={handleRequestRecovery}
                disabled={cooldown}
                className="px-3 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 font-bold"
              >
                Retry
              </button>
            </div>
          )}

          {!isLoading && !errorMsg && lessonReply && (
            <div className="leading-relaxed space-y-2">
              <RichMathText text={lessonReply} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 5. PRACTICE BOSS PANEL (Stage 6 — Isolated Local State, NEVER Unlocks Chapter)
// ============================================================================
interface PracticeBossPanelProps {
  chapterTitle: string;
  chapterSubtitle: string;
  questionPrompt: string;
}

interface PracticeChatMessage {
  role: 'examiner' | 'user';
  text: string;
  provider?: string;
}

export const PracticeBossPanel: React.FC<PracticeBossPanelProps> = ({
  chapterTitle,
  chapterSubtitle,
  questionPrompt,
}) => {
  // CRITICAL ISOLATION RULE: All Practice Boss state lives exclusively in local component useState.
  // It NEVER reads or writes progress localStorage and NEVER triggers chapter-unlock callbacks.
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [practiceStarted, setPracticeStarted] = useState<boolean>(false);
  const [messages, setMessages] = useState<PracticeChatMessage[]>([]);
  const [questionStatuses, setQuestionStatuses] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [score, setScore] = useState<number>(0);
  const [passed, setPassed] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('');
  const [input, setInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [cooldown, setCooldown] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inFlightRef = useRef<boolean>(false);

  const startNewPracticeRound = async () => {
    if (inFlightRef.current || isLoading || cooldown) return;

    inFlightRef.current = true;
    setIsOpen(true);
    setPracticeStarted(true);
    setIsLoading(true);
    setErrorMsg(null);
    setMessages([]);
    setQuestionStatuses([false, false, false]);
    setScore(0);
    setPassed(false);
    setFeedback('');

    try {
      const res = await fetch('/api/examiner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'practice',
          chapterTitle,
          bossConfig: {
            questionPrompt: `Generate 3 beginner-friendly warm-up practice questions on ${chapterTitle} (${chapterSubtitle}) inspired by: ${questionPrompt}`,
            gradingRubric:
              'Warm-up practice mode: award credit for clear intuitive understanding and step-by-step reasoning with simple numbers.',
          },
          history: [],
          userAnswer: 'Start a 3-question warm-up Practice Boss round with small, friendly numbers.',
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setErrorMsg(
          data.message ||
            'Practice Boss AI providers are momentarily busy. Wait a few seconds and click Retry.'
        );
      } else {
        setMessages([
          {
            role: 'examiner',
            text: data.reply || 'Welcome to Practice Mode! Let us try 3 warm-up questions.',
            provider: data.provider,
          },
        ]);
      }
    } catch {
      setErrorMsg('Could not connect to Practice Boss examiner. Please try again shortly.');
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
      setCooldown(true);
      setTimeout(() => setCooldown(false), 3000);
    }
  };

  const handleSubmitPracticeAnswer = async () => {
    if (!input.trim() || inFlightRef.current || isLoading || cooldown) return;

    const userText = input.trim();
    setInput('');
    inFlightRef.current = true;
    setIsLoading(true);
    setErrorMsg(null);

    const updatedHistory: PracticeChatMessage[] = [
      ...messages,
      { role: 'user', text: userText },
    ];
    setMessages(updatedHistory);

    try {
      const res = await fetch('/api/examiner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'practice',
          chapterTitle,
          bossConfig: {
            questionPrompt: `Generate 3 beginner-friendly warm-up practice questions on ${chapterTitle} (${chapterSubtitle}) inspired by: ${questionPrompt}`,
            gradingRubric:
              'Warm-up practice mode: award credit for clear intuitive understanding and step-by-step reasoning with simple numbers.',
          },
          history: updatedHistory,
          userAnswer: userText,
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setErrorMsg(
          data.message || 'Practice examiner is momentarily busy. Please retry your answer.'
        );
      } else {
        const statuses: [boolean, boolean, boolean] = Array.isArray(data.questionStatuses) &&
          data.questionStatuses.length === 3
          ? [
              Boolean(data.questionStatuses[0]),
              Boolean(data.questionStatuses[1]),
              Boolean(data.questionStatuses[2]),
            ]
          : questionStatuses;

        setQuestionStatuses(statuses);
        setScore(typeof data.score === 'number' ? data.score : score);
        setPassed(Boolean(data.passed && statuses.every(Boolean)));
        if (data.feedbackSummary) setFeedback(data.feedbackSummary);
        setMessages([
          ...updatedHistory,
          {
            role: 'examiner',
            text: data.reply || 'Good effort! Keep going.',
            provider: data.provider,
          },
        ]);
      }
    } catch {
      setErrorMsg('Network hiccup while grading practice answer. Please try again.');
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
      setCooldown(true);
      setTimeout(() => setCooldown(false), 3000);
    }
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900/90 border border-cyan-500/30 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 text-[11px] font-extrabold uppercase tracking-wider">
              <FlaskConical className="w-3.5 h-3.5" />
              PRACTICE MODE (Does Not Unlock Chapter)
            </span>
          </div>
          <h4 className="text-sm font-bold text-white">
            Warm-Up Practice Boss (Zero-Stakes Sandbox)
          </h4>
          <p className="text-xs text-slate-400">
            Nervous about the real Boss Gate? Try 3 brand-new warm-up questions with tiny numbers first. Practice mode is completely isolated and never affects your real Boss Gate record.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {practiceStarted && (
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700"
            >
              {isOpen ? 'Minimize Practice' : 'Show Practice'}
            </button>
          )}
          <button
            type="button"
            onClick={startNewPracticeRound}
            disabled={isLoading || cooldown}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs transition-colors disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Generating Practice...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                {practiceStarted ? 'New Practice Questions' : 'Practice Boss'}
              </>
            )}
          </button>
        </div>
      </div>

      {isOpen && practiceStarted && (
        <div className="pt-3 border-t border-slate-800 space-y-4">
          {/* Practice Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-950/80 border border-cyan-500/20">
            <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-300">
              PRACTICE MODE (Does Not Unlock Chapter)
            </span>
            <div className="flex items-center gap-2">
              {questionStatuses.map((ok, idx) => (
                <span
                  key={idx}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 border ${
                    ok
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {ok && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                  Practice Q{idx + 1}
                </span>
              ))}
              <span className="text-xs font-mono text-cyan-300 ml-1">Score: {score}/100</span>
            </div>
          </div>

          {passed && (
            <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-200 flex items-center justify-between gap-2">
              <span>
                <strong>Practice Round Complete!</strong> You nailed all 3 warm-up questions. Remember: this was <strong>PRACTICE MODE (Does Not Unlock Chapter)</strong> — now use the official Boss Gate below to earn chapter mastery!
              </span>
            </div>
          )}

          {/* Practice Transcript */}
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-xl text-sm ${
                  m.role === 'user'
                    ? 'bg-cyan-600/20 border border-cyan-500/30 text-slate-100 ml-6'
                    : 'bg-slate-950/90 border border-slate-800 text-slate-200 mr-2'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                  <span>
                    {m.role === 'user'
                      ? 'Your Practice Answer'
                      : 'Practice Coach (Warm-Up Only)'}
                  </span>
                  {m.provider && <span className="text-cyan-400">{m.provider}</span>}
                </div>
                <div className="leading-relaxed">
                  <RichMathText text={m.text} />
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-cyan-300">
                <Loader2 className="w-4 h-4 animate-spin" />
                Practice Coach is reviewing your warm-up response...
              </div>
            )}
          </div>

          {feedback && (
            <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-xs text-cyan-200">
              <strong>Coach Summary:</strong> {feedback}
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-xs text-rose-200 flex items-center justify-between">
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={startNewPracticeRound}
                disabled={cooldown}
                className="px-3 py-1 rounded bg-rose-500/20 border border-rose-500/40 font-bold"
              >
                Retry
              </button>
            </div>
          )}

          {/* Practice Answer Input */}
          <div className="flex flex-col sm:flex-row gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your warm-up practice answers for Q1, Q2, Q3 here..."
              rows={2}
              className="flex-1 bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleSubmitPracticeAnswer}
              disabled={!input.trim() || isLoading || cooldown}
              className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs inline-flex items-center justify-center gap-2 disabled:opacity-40 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              {cooldown ? 'Wait 3s...' : 'Submit Practice Answer'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
