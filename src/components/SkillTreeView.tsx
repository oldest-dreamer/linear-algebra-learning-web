import React, { useState } from 'react';
import { Lock, CheckCircle2, Unlock, ArrowRight, ShieldAlert, Cpu, Compass, X } from 'lucide-react';
import { ChapterMeta, StepId, TrackId } from '../types/curriculum';
import {
  CURRICULUM_MAP,
  isChapterUnlocked,
  getMissingPrerequisites,
} from '../data/curriculumMap';
import { getLoadedChapterContent } from '../data/chapters/registry';

interface SkillTreeViewProps {
  masteredChapters: number[];
  onSelectChapter: (chapterId: number) => void;
  activeStepFilter: 'ALL' | StepId;
  onChangeStepFilter: (filter: 'ALL' | StepId) => void;
  activeTrackFilter: 'ALL' | TrackId;
  onChangeTrackFilter: (filter: 'ALL' | TrackId) => void;
}

export const SkillTreeView: React.FC<SkillTreeViewProps> = ({
  masteredChapters,
  onSelectChapter,
  activeStepFilter,
  onChangeStepFilter,
  activeTrackFilter,
  onChangeTrackFilter,
}) => {
  const [lockedModalChapter, setLockedModalChapter] = useState<ChapterMeta | null>(null);

  const steps: {
    step: StepId;
    title: string;
    subtitle: string;
    rangeLabel: string;
  }[] = [
    {
      step: 1,
      title: 'Step 1: Foundations (Chapters 1–9)',
      subtitle:
        'Binary, Logic Gates, Sequential Clocks & IEEE-754 Float (Track A) · 3Blue1Brown Visual Linear Algebra Core (Track B)',
      rangeLabel: 'Ch 1–4 (Track A) · Ch 5–9 (Track B)',
    },
    {
      step: 2,
      title: 'Step 2: Hardware, Assembly & Engines (Chapters 10–27)',
      subtitle:
        'Von Neumann, x86-64 Assembly, Pipelining, Cache & AVX2 SIMD (Track A) · MIT 18.06, Color Science, Calculus & Physics Solvers (Track B)',
      rangeLabel: 'Ch 10–17 (Track A) · Ch 18–27 (Track B)',
    },
    {
      step: 3,
      title: 'Step 3: Deep Mastery & Grand Synthesis (Chapters 28–36)',
      subtitle:
        'Virtual Memory, Lock-Free Atomics, GPU SIMT Warps & Custom 16-Bit CPU (Track A) · 2D Convolution, FFT, 4×4 Projective 3D & Shader Ray-Marching (Track B)',
      rangeLabel: 'Ch 28–32 (Track A) · Ch 33–36 (Track B)',
    },
  ];

  const handleNodeClick = (chapter: ChapterMeta) => {
    const unlocked = isChapterUnlocked(chapter.id, masteredChapters);
    if (!unlocked) {
      // Strictly enforce lock: never open a locked chapter!
      setLockedModalChapter(chapter);
      return;
    }
    onSelectChapter(chapter.id);
  };

  const renderChapterCard = (chapter: ChapterMeta) => {
    const isMastered = masteredChapters.includes(chapter.id);
    const unlocked = isChapterUnlocked(chapter.id, masteredChapters);
    const isContentLoaded = Boolean(getLoadedChapterContent(chapter.id));
    const missingPrereqs = getMissingPrerequisites(chapter.id, masteredChapters);

    return (
      <button
        key={chapter.id}
        type="button"
        onClick={() => handleNodeClick(chapter)}
        className={`w-full text-left p-5 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
          isMastered
            ? 'bg-emerald-950/20 border-emerald-500/40 hover:border-emerald-400'
            : unlocked
            ? 'bg-slate-900/90 border-sky-500/50 hover:border-sky-400 shadow-sm'
            : 'bg-slate-950/75 border-slate-800/90 opacity-75 hover:opacity-95 hover:border-slate-700'
        }`}
      >
        <div className="space-y-2">
          {/* Unboxed Metadata Row with Typographic Separators (Zero-Pill Rule) */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
            <div className="flex items-center gap-2 text-slate-400">
              <span className="font-semibold text-slate-200">{chapter.code}</span>
              <span aria-hidden="true">·</span>
              <span>Track {chapter.track}</span>
              <span aria-hidden="true">·</span>
              <span>{chapter.estimatedHours.toFixed(1)}h</span>
              {isContentLoaded && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-sky-400">Wave {chapter.waveAvailable} Interactive</span>
                </>
              )}
            </div>

            {/* Semantic State Label + Icon (Not Hue Alone) */}
            <div className="flex items-center gap-1.5 font-sans font-medium">
              {isMastered ? (
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>MASTERED</span>
                </span>
              ) : unlocked ? (
                <span className="inline-flex items-center gap-1 text-sky-400">
                  <Unlock className="w-3.5 h-3.5" />
                  <span>UNLOCKED</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <Lock className="w-3.5 h-3.5" />
                  <span>LOCKED</span>
                </span>
              )}
            </div>
          </div>

          {/* Primary Chapter Title */}
          <h4 className="text-base font-semibold text-slate-100 leading-snug">
            Chapter {chapter.id}: {chapter.title}
          </h4>

          {/* Subtitle */}
          <p className="text-xs text-slate-400 leading-relaxed">{chapter.subtitle}</p>
        </div>

        {/* Footer Metadata & Prerequisite Chain */}
        <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="text-slate-400 truncate max-w-[75%]">
            {unlocked ? (
              <span className="text-slate-300">Anchor: {chapter.realWorldAnchor}</span>
            ) : (
              <span className="text-amber-400/90 font-mono">
                Requires Boss Gate:{' '}
                {missingPrereqs.map((p) => `Ch. ${p.id} (${p.code})`).join(' & ')}
              </span>
            )}
          </div>

          <span
            className={`inline-flex items-center gap-1 font-medium whitespace-nowrap shrink-0 ${
              unlocked ? 'text-sky-400' : 'text-slate-500'
            }`}
          >
            <span>{unlocked ? (isMastered ? 'Review Chapter' : 'Enter Chapter') : 'Inspect Lock'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </button>
    );
  };

  const unlockedCount = CURRICULUM_MAP.filter((ch) =>
    isChapterUnlocked(ch.id, masteredChapters)
  ).length;
  const all36Mastered = masteredChapters.length === 36;

  return (
    <div className="space-y-8">
      {/* CoreForge Grand Mastery Completion Banner (Celebrates ONLY when all 36/36 chapters are mastered) */}
      {all36Mastered && (
        <section className="rounded-2xl border-2 border-emerald-400/70 bg-gradient-to-r from-emerald-950/60 via-slate-900 to-amber-950/50 p-6 lg:p-8 shadow-2xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-emerald-300 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>COREFORGE GRAND MASTERY ACHIEVED · 36 / 36 BOSS GATES CONQUERED</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-100 tracking-tight">
                Congratulations, Full-Stack Architect — You Have Mastered All 36 Chapters from Silicon to Shaders!
              </h2>
              <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
                You have conquered every single stage, mini-project, and Socratic Boss Gate across both tracks without shortcuts—uniting CMOS logic gates, RISC-V &amp; x86-64 assembly, pipelined CPUs, caches, virtual memory, and compilers with 3Blue1Brown visual linear algebra, MIT 18.06 SVD, calculus, physics, 3D camera homography, and Radix-2 FFT signal processing.
              </p>
            </div>
            <div className="rounded-xl bg-slate-950/90 border border-emerald-500/50 px-5 py-4 text-center font-mono">
              <div className="text-xs text-emerald-400 font-bold">TOTAL MASTERY</div>
              <div className="text-3xl font-black text-slate-100 mt-0.5">36 / 36</div>
              <div className="text-[11px] text-amber-300 mt-0.5">100.0% COMPLETE</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-emerald-500/30 text-xs">
            <div className="rounded-xl bg-slate-950/80 border border-sky-500/40 p-4 space-y-1.5">
              <div className="font-mono font-bold text-sky-400 flex items-center gap-2">
                <Cpu className="w-4 h-4" />
                <span>TRACK A BADGE: CORE PC ARCHITECTURE, ASSEMBLY &amp; SYSTEMS (16/16)</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                Mastered Two&apos;s Complement &amp; IEEE-754, CMOS Combinational/Sequential Logic, ALU &amp; Single-Cycle/5-Stage Pipelined Datapaths, RISC-V &amp; x86-64 Assembly, Cache Tiling, AVX2 &amp; GPU Tensor Cores, OS Virtual Memory (TLB/Page Tables/mmap), and SSA Optimizing Compilers.
              </p>
            </div>
            <div className="rounded-xl bg-slate-950/80 border border-amber-500/40 p-4 space-y-1.5">
              <div className="font-mono font-bold text-amber-400 flex items-center gap-2">
                <Compass className="w-4 h-4" />
                <span>TRACK B BADGE: VISUAL LINEAR ALGEBRA, CALCULUS, PHYSICS &amp; DSP (20/20)</span>
              </div>
              <p className="text-slate-300 leading-relaxed">
                Mastered 3Blue1Brown Essence of Linear Algebra (Ch. 1–16), MIT 18.06 (PA=LU, Four Subspaces, QR Least Squares, Eigenvectors, SVD &amp; DaVinci Color Science), Calculus &amp; Cubic Bezier Motion Curves, Symplectic Springs &amp; Ray Optics, 3D MVP Camera Homography, and Cooley-Tukey FFT Signal Processing.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Hero Banner & Strict Mastery Progression Overview */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-mono">
                <span className="text-amber-400 font-semibold">MASTERY-LOCKED CURRICULUM</span>
                <span aria-hidden="true">·</span>
                <span>36 Chapters</span>
                <span aria-hidden="true">·</span>
                <span>2 Parallel Tracks</span>
                <span aria-hidden="true">·</span>
                <span>Zero Bypass Policy</span>
              </div>
              <h1
                className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-100 tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                From Silicon Transistors & x86-64 Assembly to Visual Linear Algebra, Color Science & Shaders
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
                CoreForge enforces university-level rigor. On Day 1, only{' '}
                <strong className="text-sky-400">Chapter 1 (Binary, Hex & Two&apos;s Complement)</strong> and{' '}
                <strong className="text-amber-400">Chapter 5 (Vectors, Magnitude & Normalization)</strong> are
                unlocked. To unlock any subsequent node, you must complete all 5 learning stages and defeat that
                chapter&apos;s live Socratic AI Boss Gate Exam.
              </p>
            </div>

            {/* Interactive Step & Track Filter Controls */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
                {(
                  [
                    { id: 'ALL', label: 'All Steps (1–3)' },
                    { id: 1, label: 'Step 1: Foundations' },
                    { id: 2, label: 'Step 2: Engines & Assembly' },
                    { id: 3, label: 'Step 3: Deep Mastery' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={String(tab.id)}
                    type="button"
                    onClick={() => onChangeStepFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeStepFilter === tab.id
                        ? 'bg-sky-500 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
                {(
                  [
                    { id: 'ALL', label: 'Both Tracks' },
                    { id: 'A', label: 'Track A: Core PC & Assembly' },
                    { id: 'B', label: 'Track B: Visual Math & AE/DaVinci' },
                  ] as const
                ).map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => onChangeTrackFilter(tr.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      activeTrackFilter === tr.id
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tr.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Live Progression Telemetry Card */}
          <div className="lg:col-span-4 rounded-xl bg-slate-950 border border-slate-800 p-5 flex flex-col justify-between space-y-4">
            <div>
              <div className="text-xs font-mono text-slate-400">PROGRESSION LEDGER</div>
              <div className="mt-2 flex items-baseline justify-between font-mono tabular-nums">
                <span className="text-3xl font-bold text-slate-100">
                  {masteredChapters.length} / 36
                </span>
                <span className="text-xs text-emerald-400">
                  {((masteredChapters.length / 36) * 100).toFixed(1)}% Mastered
                </span>
              </div>
              <div className="mt-2 w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${Math.max(3, (masteredChapters.length / 36) * 100)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800/80 text-xs font-mono tabular-nums">
              <div>
                <div className="text-slate-400 font-sans">Unlocked Nodes</div>
                <div className="text-base font-semibold text-sky-400 mt-0.5">{unlockedCount} / 36</div>
              </div>
              <div>
                <div className="text-slate-400 font-sans">Locked Nodes</div>
                <div className="text-base font-semibold text-slate-400 mt-0.5">
                  {36 - unlockedCount} 🔒
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => onSelectChapter(1)}
                className="flex-1 px-3 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs text-center transition-colors whitespace-nowrap shrink-0"
              >
                Launch Ch. 1 (Track A)
              </button>
              <button
                type="button"
                onClick={() => onSelectChapter(5)}
                className="flex-1 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs text-center transition-colors whitespace-nowrap shrink-0"
              >
                Launch Ch. 5 (Track B)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 36-Node Skill Tree Organized by Step 1, Step 2, Step 3 and Dual Tracks A & B */}
      <div className="space-y-10">
        {steps
          .filter((s) => activeStepFilter === 'ALL' || activeStepFilter === s.step)
          .map((stepGroup) => {
            const trackAChapters = CURRICULUM_MAP.filter(
              (ch) => ch.step === stepGroup.step && ch.track === 'A'
            );
            const trackBChapters = CURRICULUM_MAP.filter(
              (ch) => ch.step === stepGroup.step && ch.track === 'B'
            );

            return (
              <section key={stepGroup.step} className="space-y-5">
                <div className="pb-3 border-b border-slate-800 flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-bold text-slate-100">{stepGroup.title}</h2>
                    <p className="text-xs text-slate-400 mt-1">{stepGroup.subtitle}</p>
                  </div>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    {stepGroup.rangeLabel}
                  </span>
                </div>

                <div
                  className={`grid grid-cols-1 ${
                    activeTrackFilter === 'ALL' ? 'lg:grid-cols-2' : 'lg:grid-cols-1'
                  } gap-6 items-start`}
                >
                  {/* Track A Column */}
                  {(activeTrackFilter === 'ALL' || activeTrackFilter === 'A') && (
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between px-1">
                        <div className="flex items-center gap-2 text-sm font-semibold text-sky-400">
                          <Cpu className="w-4 h-4" />
                          <span>Track A: Core PC Architecture, Assembly & Systems</span>
                        </div>
                        <span className="text-xs font-mono text-slate-400 tabular-nums">
                          {trackAChapters.filter((c) => masteredChapters.includes(c.id)).length}/
                          {trackAChapters.length} Mastered
                        </span>
                      </div>
                      <div className="space-y-3">
                        {trackAChapters.map((ch) => renderChapterCard(ch))}
                      </div>
                    </div>
                  )}

                  {/* Track B Column */}
                  {(activeTrackFilter === 'ALL' || activeTrackFilter === 'B') && (
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between px-1">
                        <div className="flex items-center gap-2 text-sm font-semibold text-amber-400">
                          <Compass className="w-4 h-4" />
                          <span>Track B: Visual Linear Algebra, MIT 18.06, AE/DaVinci & Physics</span>
                        </div>
                        <span className="text-xs font-mono text-slate-400 tabular-nums">
                          {trackBChapters.filter((c) => masteredChapters.includes(c.id)).length}/
                          {trackBChapters.length} Mastered
                        </span>
                      </div>
                      <div className="space-y-3">
                        {trackBChapters.map((ch) => renderChapterCard(ch))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            );
          })}
      </div>

      {/* Strict Prerequisite Lock Modal when clicking a locked node */}
      {lockedModalChapter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-slate-950 border border-slate-800 p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5 text-amber-400">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span className="text-xs font-mono uppercase tracking-wider font-semibold">
                  Mastery Gate Enforcement · Node Locked
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLockedModalChapter(null)}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-100">
                🔒 Chapter {lockedModalChapter.id}: {lockedModalChapter.title}
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                CoreForge strictly prohibits skipping ahead without proving mastery. To unlock{' '}
                <strong className="text-slate-200">{lockedModalChapter.code}</strong>, you must first
                complete all 5 learning stages and pass the 3-Question Socratic AI Boss Gate Exam in the
                following prerequisite chapter(s):
              </p>
            </div>

            <div className="space-y-2">
              {getMissingPrerequisites(lockedModalChapter.id, masteredChapters).map((prereq) => {
                const prereqUnlocked = isChapterUnlocked(prereq.id, masteredChapters);
                return (
                  <div
                    key={prereq.id}
                    className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-mono text-amber-400">
                        Required Prerequisite Boss Gate · {prereq.code}
                      </div>
                      <div className="text-sm font-semibold text-slate-100 mt-0.5">
                        Chapter {prereq.id}: {prereq.title}
                      </div>
                    </div>
                    {prereqUnlocked && (
                      <button
                        type="button"
                        onClick={() => {
                          setLockedModalChapter(null);
                          onSelectChapter(prereq.id);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
                      >
                        Go to Ch. {prereq.id}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setLockedModalChapter(null)}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-medium border border-slate-800 transition-colors"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
