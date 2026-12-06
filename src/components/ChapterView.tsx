import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Calculator,
  Code2,
  Dumbbell,
  FolderGit2,
  ShieldCheck,
  Lock,
  CheckCircle2,
  Copy,
  Check,
  Sparkles,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Send,
  AlertCircle,
  Award,
  Play,
} from 'lucide-react';
import {
  ChapterMeta,
  ChapterProgressState,
  BossExamSession,
} from '../types/curriculum';
import { getLoadedChapterContent } from '../data/chapters/registry';
import { BinaryBitwiseLab } from './labs/BinaryBitwiseLab';
import { BooleanSetLab } from './labs/BooleanSetLab';
import { GraphMatrixLab } from './labs/GraphMatrixLab';
import { RecursionGraphLab } from './labs/RecursionGraphLab';
import { SpanBasisLab } from './labs/SpanBasisLab';
import { MatrixTransformLab } from './labs/MatrixTransformLab';
import { TrigFunctionLab } from './labs/TrigFunctionLab';
import { DotCrossLightingLab } from './labs/DotCrossLightingLab';
import { CombinationalCircuitLab } from './labs/CombinationalCircuitLab';
import { AluArithmeticLab } from './labs/AluArithmeticLab';
import { SequentialClockLab } from './labs/SequentialClockLab';
import { CpuDatapathLab } from './labs/CpuDatapathLab';
import { AssemblyWorkbenchLab } from './labs/AssemblyWorkbenchLab';
import { ControlFlowBranchLab } from './labs/ControlFlowBranchLab';
import { StackFrameCallLab } from './labs/StackFrameCallLab';
import { CompilerOptLab } from './labs/CompilerOptLab';
import { EliminationLuLab } from './labs/EliminationLuLab';
import { FourSubspacesLab } from './labs/FourSubspacesLab';
import { DeterminantCramerLab } from './labs/DeterminantCramerLab';
import { OrthogonalityLeastSquaresLab } from './labs/OrthogonalityLeastSquaresLab';
import { EigenBasisLab } from './labs/EigenBasisLab';
import { SvdColorKernelLab } from './labs/SvdColorKernelLab';
import { CalculusSpeedGraphLab } from './labs/CalculusSpeedGraphLab';
import { IntegralBezierLab } from './labs/IntegralBezierLab';
import { PhysicsSpringLab } from './labs/PhysicsSpringLab';
import { OpticsLensLab } from './labs/OpticsLensLab';
import { CpuPipelineLab } from './labs/CpuPipelineLab';
import { CacheMatrixLab } from './labs/CacheMatrixLab';
import { SimdGpuTensorLab } from './labs/SimdGpuTensorLab';
import { OsVirtualMemoryLab } from './labs/OsVirtualMemoryLab';
import { CompilerPipelineLab } from './labs/CompilerPipelineLab';
import { CameraHomographyLab } from './labs/CameraHomographyLab';
import { ComplexFourierLab } from './labs/ComplexFourierLab';
import { FftSignalLab } from './labs/FftSignalLab';
import { CoreForgeCapstoneLab } from './labs/CoreForgeCapstoneLab';
import { MathBlock, RichMathText } from './MathBlock';
import { TutorDrawer, LostTutorRequest } from './TutorDrawer';
import {
  LearnErrorBoundary,
  DecodeFormulaButton,
  FloatingLostButton,
  MicroLessonPager,
  MicroLessonCardItem,
  RecoveryMiniLessonCard,
  PracticeBossPanel,
} from './learn/LearnTools';

interface ChapterViewProps {
  chapterMeta: ChapterMeta;
  progress: ChapterProgressState;
  isMastered: boolean;
  onUpdateProgress: (updater: (prev: ChapterProgressState) => ChapterProgressState) => void;
  onMarkChapterMastered: (chapterId: number) => void;
  onBackToSkillTree: () => void;
}

export const ChapterView: React.FC<ChapterViewProps> = ({
  chapterMeta,
  progress,
  isMastered,
  onUpdateProgress,
  onMarkChapterMastered,
  onBackToSkillTree,
}) => {
  const content = getLoadedChapterContent(chapterMeta.id);

  const [activeStage, setActiveStage] = useState<number>(1);
  const [tutorOpen, setTutorOpen] = useState<boolean>(false);
  const [activeVideoUrl, setActiveVideoUrl] = useState<string | null>(null);
  const [activeSectionTitle, setActiveSectionTitle] = useState<string>(
    content?.sections[0]?.title || chapterMeta.title
  );
  const [labStateSummary, setLabStateSummary] = useState<string>(
    `Interactive Lab (${chapterMeta.labType}) initialized`
  );
  const [lostRequest, setLostRequest] = useState<LostTutorRequest | null>(null);
  const [activeCardPlainText, setActiveCardPlainText] = useState<string>('');

  // Stage 2: Expanded Worked Examples
  const [expandedExamples, setExpandedExamples] = useState<Record<string, boolean>>({
    [content?.workedExamples[0]?.id || '']: true,
  });

  // Stage 3: Active Code Language Tab & Copy state (Default tab = Python first)
  const [selectedCodeLang, setSelectedCodeLang] = useState<'cpp20' | 'python' | 'x86_64'>('python');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  // Stage 4: Practice Drills input & lab helper overlay triggers
  const [drillInputs, setDrillInputs] = useState<Record<string, string>>({});
  const [labHintOverlayActive, setLabHintOverlayActive] = useState<boolean>(false);
  const [binaryPreset, setBinaryPreset] = useState<{
    bitWidth?: 8 | 16;
    operandA?: number;
    operandB?: number;
    operation?: 'ADD' | 'SUB' | 'AND' | 'OR' | 'XOR' | 'NOT_A' | 'SHL_A' | 'SHR_A';
  } | null>(null);

  // Stage 5: Mini-Project Starter Code tab
  const [projectLang, setProjectLang] = useState<'cpp' | 'python'>('cpp');

  // Stage 6: Boss Gate Exam state
  const [bossInput, setBossInput] = useState<string>('');
  const [bossLoading, setBossLoading] = useState<boolean>(false);
  const [bossMissingKeyBanner, setBossMissingKeyBanner] = useState<string | null>(null);
  const [bossProvider, setBossProvider] = useState<string | null>(null);

  // If a Wave 2..18 chapter is unlocked after beating Wave 1 prerequisites, display its clean Wave card
  if (!content) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={onBackToSkillTree}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to 36-Node Skill Tree</span>
        </button>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 space-y-4">
          <div className="text-xs font-mono text-emerald-400">
            PREREQUISITE BOSS GATE CLEARED · SCHEDULED FOR WAVE {chapterMeta.waveAvailable}
          </div>
          <h1 className="text-2xl font-bold text-slate-100">
            Chapter {chapterMeta.id}: {chapterMeta.title}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
            Congratulations on defeating the prerequisite Boss Gate! You have unlocked{' '}
            <strong className="text-slate-100">{chapterMeta.code}</strong> ({chapterMeta.subtitle}). Full
            6-stage textbook content and the <code className="font-mono">{chapterMeta.labType}</code>{' '}
            simulation lab for this node are modularly registered for Expansion Wave{' '}
            {chapterMeta.waveAvailable}.
          </p>
          <div className="pt-2 text-xs font-mono text-slate-400">
            Real-World Anchor: {chapterMeta.realWorldAnchor}
          </div>
        </div>
      </div>
    );
  }

  const unlockNextStage = (targetStage: number) => {
    onUpdateProgress((prev) => ({
      ...prev,
      highestUnlockedStage: Math.max(prev.highestUnlockedStage, targetStage),
    }));
    setActiveStage(targetStage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Check if Stage 4 (Practice Drills) has at least 4 submitted attempts (or all 6) to unlock Stage 5
  const submittedDrillCount = content.practiceQuestions.filter(
    (q) => progress.practiceAttempts[q.id]?.unlockedSolution
  ).length;

  // Check if Stage 5 (Mini-Project) has all checklist items checked to unlock Stage 6
  const allChecklistCompleted = content.miniProject.verificationChecklist.every(
    (item) => Boolean(progress.projectChecklist[item.id])
  );

  // Stage definitions
  const stages = [
    { number: 1, label: '1. Deep Lesson & Lab', icon: BookOpen },
    { number: 2, label: '2. Worked Examples', icon: Calculator },
    { number: 3, label: '3. Dual Code Lab', icon: Code2 },
    { number: 4, label: '4. Practice Drills', icon: Dumbbell },
    { number: 5, label: '5. Mini-Project', icon: FolderGit2 },
    { number: 6, label: '6. AI Boss Gate', icon: ShieldCheck },
  ];

  // Stage 4 Practice Handlers
  const handleToggleHint = (questionId: string, targetHintLevel: 1 | 2) => {
    onUpdateProgress((prev) => {
      const existing = prev.practiceAttempts[questionId] || {
        submittedAnswer: '',
        unlockedSolution: false,
        hintLevel: 0,
      };
      const nextLevel = Math.max(existing.hintLevel, targetHintLevel) as 0 | 1 | 2;
      return {
        ...prev,
        practiceAttempts: {
          ...prev.practiceAttempts,
          [questionId]: {
            ...existing,
            hintLevel: nextLevel,
          },
        },
      };
    });

    if (targetHintLevel === 1) {
      setLabHintOverlayActive(true);
      if (chapterMeta.id === 1 && questionId === 'ch01-q1') {
        setBinaryPreset({ bitWidth: 8, operandA: 0xe4, operation: 'ADD' });
      }
    }
  };

  const handleSubmitPracticeAttempt = (questionId: string) => {
    const rawAns = (drillInputs[questionId] ?? '').trim();
    if (!rawAns) return;

    onUpdateProgress((prev) => {
      const prevHintLevel: 0 | 1 | 2 = prev.practiceAttempts[questionId]?.hintLevel ?? 0;
      const nextAttempts: ChapterProgressState['practiceAttempts'] = {
        ...prev.practiceAttempts,
        [questionId]: {
          submittedAnswer: rawAns,
          unlockedSolution: true,
          hintLevel: prevHintLevel,
        },
      };
      const totalDone = content.practiceQuestions.filter(
        (q) => nextAttempts[q.id]?.unlockedSolution
      ).length;
      return {
        ...prev,
        highestUnlockedStage:
          totalDone >= content.practiceQuestions.length
            ? Math.max(prev.highestUnlockedStage, 5)
            : prev.highestUnlockedStage,
        practiceAttempts: nextAttempts,
      };
    });
  };

  // Stage 5 Checklist Handler
  const handleToggleChecklist = (itemId: string) => {
    onUpdateProgress((prev) => {
      const nextChecklist = {
        ...prev.projectChecklist,
        [itemId]: !prev.projectChecklist[itemId],
      };
      const allDone = content.miniProject.verificationChecklist.every((i) =>
        Boolean(nextChecklist[i.id])
      );
      return {
        ...prev,
        highestUnlockedStage: allDone
          ? Math.max(prev.highestUnlockedStage, 6)
          : prev.highestUnlockedStage,
        projectChecklist: nextChecklist,
      };
    });
  };

  // Stage 6 Boss Gate API Call
  const handleBossGateAction = async (isInitialStart: boolean, studentReplyText?: string) => {
    if (bossLoading) return;
    setBossLoading(true);

    const existingSession: BossExamSession = progress.bossSession || {
      chapterId: chapterMeta.id,
      started: true,
      questionStatuses: [false, false, false],
      passed: false,
      masteryScore: 0,
      feedback: '',
      messages: [],
    };

    const updatedMessages =
      !isInitialStart && studentReplyText
        ? [
            ...existingSession.messages,
            {
              role: 'user' as const,
              content: studentReplyText,
              timestamp: new Date().toISOString(),
            },
          ]
        : [];

    if (!isInitialStart && studentReplyText) {
      setBossInput('');
      onUpdateProgress((prev) => ({
        ...prev,
        bossSession: {
          ...existingSession,
          started: true,
          messages: updatedMessages,
        },
      }));
    }

    try {
      const response = await fetch('/api/examiner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chapterId: chapterMeta.id,
          chapterTitle: chapterMeta.title,
          bossGateConfig: content.bossGateConfig,
          action: isInitialStart ? 'start' : 'reply',
          studentAnswer: studentReplyText || '',
          currentStatuses: isInitialStart
            ? [false, false, false]
            : existingSession.questionStatuses,
          history: updatedMessages,
        }),
      });

      const data = await response.json();

      if (data.noApiKeyConfigured) {
        setBossMissingKeyBanner(
          data.feedback ||
            'No AI provider key is configured in .env yet. Configure GROQ_API_KEY, OPENROUTER_API_KEY, or GEMINI_API_KEY in the Secrets panel.'
        );
      } else {
        setBossMissingKeyBanner(null);
      }

      if (data.provider) {
        setBossProvider(data.provider);
      }

      const rawStatuses = Array.isArray(data.questionStatuses) ? data.questionStatuses : [false, false, false];
      const normalizedStatuses: [boolean, boolean, boolean] = [
        Boolean(rawStatuses[0]),
        Boolean(rawStatuses[1]),
        Boolean(rawStatuses[2]),
      ];
      const allThreeTrue = normalizedStatuses[0] && normalizedStatuses[1] && normalizedStatuses[2];
      const strictlyPassed = Boolean(data.passed) && allThreeTrue;

      const nextSession: BossExamSession = {
        chapterId: chapterMeta.id,
        started: true,
        questionStatuses: normalizedStatuses,
        passed: strictlyPassed,
        masteryScore: typeof data.masteryScore === 'number' ? data.masteryScore : 0,
        feedback: data.feedback || '',
        messages: [
          ...updatedMessages,
          {
            role: 'examiner',
            content:
              data.reply ||
              'Examiner response received. Review your question statuses and continue.',
            timestamp: new Date().toISOString(),
          },
        ],
      };

      onUpdateProgress((prev) => ({
        ...prev,
        bossSession: nextSession,
      }));

      if (strictlyPassed) {
        onMarkChapterMastered(chapterMeta.id);
      }
    } catch (err) {
      onUpdateProgress((prev) => ({
        ...prev,
        bossSession: {
          ...existingSession,
          started: true,
          messages: [
            ...updatedMessages,
            {
              role: 'examiner',
              content: `Error communicating with /api/examiner: ${
                err instanceof Error ? err.message : 'Network error'
              }`,
              timestamp: new Date().toISOString(),
            },
          ],
        },
      }));
    } finally {
      setBossLoading(false);
    }
  };

  const activeCodeSample =
    content.codeSamples.find((c) => c.language === selectedCodeLang) || content.codeSamples[0];

  const renderInteractiveLab = () => {
    if (chapterMeta.labType === 'binary-bitwise') {
      return (
        <BinaryBitwiseLab
          onStateChange={setLabStateSummary}
          externalPreset={binaryPreset}
        />
      );
    }
    if (
      chapterMeta.labType === 'boolean_truth_table' ||
      chapterMeta.labType === 'sets_functions'
    ) {
      return (
        <BooleanSetLab
          mode={chapterMeta.labType}
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'recursion_graph') {
      return (
        <RecursionGraphLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'span_basis') {
      return (
        <SpanBasisLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'matrix_transform') {
      return (
        <MatrixTransformLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'trig_functions') {
      return (
        <TrigFunctionLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'dot_cross_lighting') {
      return (
        <DotCrossLightingLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'combinational_circuit') {
      return (
        <CombinationalCircuitLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'alu_arithmetic') {
      return (
        <AluArithmeticLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'sequential_clock') {
      return (
        <SequentialClockLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'cpu_datapath') {
      return (
        <CpuDatapathLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'assembly_workbench') {
      return (
        <AssemblyWorkbenchLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'control_flow_branch') {
      return (
        <ControlFlowBranchLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'stack_frame_call') {
      return (
        <StackFrameCallLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'compiler_opt') {
      return (
        <CompilerOptLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'elimination_lu') {
      return (
        <EliminationLuLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'four_subspaces') {
      return (
        <FourSubspacesLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'determinant_cramer') {
      return (
        <DeterminantCramerLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'orthogonality_least_squares') {
      return (
        <OrthogonalityLeastSquaresLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'eigen_basis') {
      return (
        <EigenBasisLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'svd_color_kernel') {
      return (
        <SvdColorKernelLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'calculus_speed_graph') {
      return (
        <CalculusSpeedGraphLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'integral_bezier') {
      return (
        <IntegralBezierLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'physics_spring') {
      return (
        <PhysicsSpringLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'optics_lens') {
      return (
        <OpticsLensLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'cpu_pipeline') {
      return (
        <CpuPipelineLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'cache_matrix') {
      return (
        <CacheMatrixLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'simd_gpu_tensor') {
      return (
        <SimdGpuTensorLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'os_virtual_memory') {
      return (
        <OsVirtualMemoryLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'compiler_pipeline') {
      return (
        <CompilerPipelineLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'camera_homography') {
      return (
        <CameraHomographyLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'complex_fourier') {
      return (
        <ComplexFourierLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'fft_signal') {
      return (
        <FftSignalLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    if (chapterMeta.labType === 'capstone_full_stack') {
      return (
        <CoreForgeCapstoneLab
          onStateChange={setLabStateSummary}
          externalHintToggle={labHintOverlayActive}
        />
      );
    }
    return (
      <GraphMatrixLab
        onStateChange={setLabStateSummary}
        externalHintToggle={labHintOverlayActive}
      />
    );
  };

  return (
    <div className="space-y-6">
      {/* Chapter Header & Navigation Bar */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToSkillTree}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to 36-Node Skill Tree</span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            {isMastered && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <Award className="w-4 h-4" />
                <span>CHAPTER MASTERED · DEPENDENT NODES UNLOCKED</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => setTutorOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/40 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Deepen / Ask AI Tutor</span>
            </button>
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
            <span className="text-sky-400 font-semibold">{chapterMeta.code}</span>
            <span aria-hidden="true">·</span>
            <span>Track {chapterMeta.track}</span>
            <span aria-hidden="true">·</span>
            <span>Step {chapterMeta.step}</span>
            <span aria-hidden="true">·</span>
            <span>{chapterMeta.realWorldAnchor}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 mt-1">
            Chapter {chapterMeta.id}: {chapterMeta.title}
          </h1>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed max-w-4xl">
            {content.overview}
          </p>
        </div>

        {/* Sequential 6-Stage Tab Bar */}
        <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-1.5">
          {stages.map((st) => {
            const Icon = st.icon;
            const isStageUnlocked =
              st.number <= progress.highestUnlockedStage || isMastered;
            const isActive = activeStage === st.number;
            const isCompleted =
              st.number < progress.highestUnlockedStage || isMastered;

            return (
              <button
                key={st.number}
                type="button"
                disabled={!isStageUnlocked}
                onClick={() => isStageUnlocked && setActiveStage(st.number)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 border ${
                  isActive
                    ? 'bg-sky-500 text-slate-950 font-semibold border-sky-400 shadow-sm'
                    : isStageUnlocked
                    ? 'bg-slate-950 text-slate-200 hover:bg-slate-800 border-slate-800'
                    : 'bg-slate-950/40 text-slate-600 border-slate-900 cursor-not-allowed'
                }`}
              >
                {!isStageUnlocked ? (
                  <Lock className="w-3.5 h-3.5 text-slate-600" />
                ) : isCompleted ? (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${
                      isActive ? 'text-slate-950' : 'text-emerald-400'
                    }`}
                  />
                ) : (
                  <Icon className="w-3.5 h-3.5" />
                )}
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ====================================================================
          STAGE 1: DEEP LESSON & INTERACTIVE LAB (WITH MICRO-LESSON PAGER & FORMULA DECODER)
         ==================================================================== */}
      {activeStage === 1 && (() => {
        const renderVideoFoundationCard = () =>
          content.videoEmbed ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-amber-400">
                    REQUIRED VISUAL FOUNDATION · {content.videoEmbed.author}
                  </div>
                  <h2 className="text-base font-semibold text-slate-100 mt-0.5">
                    {content.videoEmbed.title}
                  </h2>
                </div>
              </div>
              <div className="aspect-video w-full max-w-4xl mx-auto rounded-lg overflow-hidden border border-slate-800 bg-black">
                <iframe
                  src={activeVideoUrl || content.videoEmbed.embedUrl}
                  title={content.videoEmbed.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {content.videoEmbed.watchNotes}
              </p>

              {content.videoEmbed.companionVideos &&
                content.videoEmbed.companionVideos.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80 space-y-2">
                    <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                      3Blue1Brown Reference Video Chapters (Click Any Card to Load in Player):
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {content.videoEmbed.companionVideos.map((cv) => {
                        const isPlaying =
                          (activeVideoUrl || content.videoEmbed?.embedUrl) === cv.embedUrl;
                        return (
                          <button
                            key={cv.videoId}
                            type="button"
                            onClick={() => setActiveVideoUrl(cv.embedUrl)}
                            className={`p-3 rounded-lg border text-left transition-colors space-y-1 ${
                              isPlaying
                                ? 'bg-sky-500/15 border-sky-400 text-slate-100'
                                : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs font-mono">
                              <span className="text-amber-400 font-semibold">{cv.code}</span>
                              <span className="text-slate-500">ID: {cv.videoId}</span>
                            </div>
                            <div className="text-xs font-semibold text-white">{cv.title}</div>
                            <p className="text-[11px] text-slate-400 leading-relaxed">
                              {cv.summary}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
            </div>
          ) : null;

        const renderLabAndObjectivesCard = () => (
          <div className="space-y-6">
            <div>{renderInteractiveLab()}</div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 space-y-3">
              <h2 className="text-sm font-semibold text-slate-100">
                Chapter {chapterMeta.id} Mastery Objectives
              </h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-300 leading-relaxed">
                {content.learningObjectives.map((obj, i) => (
                  <li
                    key={i}
                    className="p-3 rounded-lg bg-slate-950/80 border border-slate-800/80 flex items-start gap-2.5"
                  >
                    <span className="font-mono text-sky-400 font-semibold">0{i + 1}.</span>
                    <RichMathText text={obj} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );

        const renderLessonSectionArticle = (sec: (typeof content.sections)[number]) => {
          const formulaPayload = [
            ...(sec.keyFormulas || []).map(
              (kf) => `${kf.label}: $$${kf.latex}$$ (${kf.explanation})`
            ),
            ...sec.paragraphs,
          ].join('\n\n');

          return (
            <article
              key={sec.id}
              onMouseEnter={() => setActiveSectionTitle(sec.title)}
              className="rounded-xl border border-slate-800 bg-slate-900/60 p-6 lg:p-8 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <h2 className="text-xl font-bold text-slate-100">{sec.title}</h2>
                  <p className="text-xs text-slate-400 mt-1">{sec.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSectionTitle(sec.title);
                    setTutorOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-sky-300 border border-slate-800 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask AI Tutor About This Section</span>
                </button>
              </div>

              {/* Textbook Prose Paragraphs with KaTeX Math */}
              <div className="space-y-4 text-sm sm:text-base text-slate-200 leading-relaxed">
                {sec.paragraphs.map((p, idx) => (
                  <p key={idx}>
                    <RichMathText text={p} />
                  </p>
                ))}
              </div>

              {/* Key KaTeX Formula Cards */}
              {sec.keyFormulas && sec.keyFormulas.length > 0 && (
                <div className="grid grid-cols-1 gap-3 pt-2">
                  {sec.keyFormulas.map((kf, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2"
                    >
                      <div className="text-xs font-mono text-sky-400 font-semibold">
                        {kf.label}
                      </div>
                      <div className="py-1 text-slate-100">
                        <MathBlock latex={kf.latex} displayMode={true} />
                      </div>
                      <div className="text-xs text-slate-400">{kf.explanation}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* Real-World Hardware / After Effects / DaVinci Resolve Connection Callout */}
              <div className="p-5 rounded-xl bg-amber-500/5 border border-amber-500/30 space-y-1.5">
                <div className="text-xs font-mono text-amber-400 font-semibold">
                  REAL-WORLD CONNECTION · {sec.realWorldCallout.domain}
                </div>
                <h3 className="text-sm font-semibold text-slate-100">
                  {sec.realWorldCallout.headline}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  <RichMathText text={sec.realWorldCallout.body} />
                </p>
              </div>

              {/* Beginner Decode Formula Button (Wrapped in Silent Error Boundary) */}
              <LearnErrorBoundary fallback={null}>
                <DecodeFormulaButton
                  chapterId={chapterMeta.id}
                  chapterTitle={`Chapter ${chapterMeta.id}: ${chapterMeta.title}`}
                  sectionId={sec.id}
                  sectionTitle={sec.title}
                  formulaText={formulaPayload}
                />
              </LearnErrorBoundary>
            </article>
          );
        };

        const fullStage1Fallback = (
          <div className="space-y-8">
            {renderVideoFoundationCard()}
            {renderLabAndObjectivesCard()}
            <div className="space-y-6">
              {content.sections.map((sec) => renderLessonSectionArticle(sec))}
            </div>
          </div>
        );

        const microCards: MicroLessonCardItem[] = [
          ...(content.videoEmbed
            ? [
                {
                  id: 'video-foundation',
                  badge: 'VISUAL FOUNDATION',
                  title: content.videoEmbed.title,
                  plainTextSummary: content.videoEmbed.watchNotes,
                  content: renderVideoFoundationCard(),
                },
              ]
            : []),
          {
            id: 'interactive-lab-objectives',
            badge: 'INTERACTIVE LAB',
            title: `Interactive Lab & Mastery Objectives`,
            plainTextSummary: content.learningObjectives.join(' | '),
            content: renderLabAndObjectivesCard(),
          },
          ...content.sections.map((sec, idx) => ({
            id: sec.id,
            badge: `CONCEPT CARD ${idx + 1}`,
            title: sec.title,
            plainTextSummary: `${sec.summary}\n\n${sec.paragraphs.join('\n\n')}`,
            content: renderLessonSectionArticle(sec),
          })),
        ];

        return (
          <div className="space-y-8">
            <LearnErrorBoundary fallback={fullStage1Fallback}>
              <MicroLessonPager
                chapterId={chapterMeta.id}
                cards={microCards}
                fallbackFullLesson={fullStage1Fallback}
                onActiveCardChange={(card) => {
                  setActiveSectionTitle(card.title);
                  setActiveCardPlainText(card.plainTextSummary);
                }}
              />
            </LearnErrorBoundary>

            {/* Stage 1 Completion Action */}
            <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Ready for Stage 2: University & MIT Worked Examples?
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Study 4 step-by-step solved problems before moving to the Python & C++20 Code Lab.
                </p>
              </div>
              <button
                type="button"
                onClick={() => unlockNextStage(2)}
                className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
              >
                Complete Stage 1 & Unlock Stage 2 →
              </button>
            </div>
          </div>
        );
      })()}

      {/* ====================================================================
          STAGE 2: WORKED EXAMPLES (4 DEEP STEP-BY-STEP PROOFS)
         ==================================================================== */}
      {activeStage === 2 && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">
                Stage 2: Step-by-Step Worked Examples ({content.workedExamples.length} Problems)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Expand each university & MIT-style problem to inspect every algebraic and bitwise step.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const allOpen: Record<string, boolean> = {};
                content.workedExamples.forEach((ex) => {
                  allOpen[ex.id] = true;
                });
                setExpandedExamples(allOpen);
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-xs text-slate-300 border border-slate-800 transition-colors"
            >
              Expand All Proofs
            </button>
          </div>

          <div className="space-y-4">
            {content.workedExamples.map((ex, idx) => {
              const isOpen = Boolean(expandedExamples[ex.id]);
              return (
                <div
                  key={ex.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/70 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedExamples((prev) => ({ ...prev, [ex.id]: !prev[ex.id] }))
                    }
                    className="w-full text-left p-5 flex items-start justify-between gap-4 hover:bg-slate-900 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
                        <span>WORKED EXAMPLE 0{idx + 1}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-400">{ex.sourceStyle}</span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-100">{ex.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        <RichMathText text={ex.problemStatement} />
                      </p>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 shrink-0">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 pb-5 pt-3 border-t border-slate-800 space-y-4 bg-slate-950/60">
                      {ex.givenData && (
                        <div className="flex flex-wrap gap-2 text-xs font-mono text-slate-400">
                          {ex.givenData.map((g, i) => (
                            <span
                              key={i}
                              className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800"
                            >
                              {g}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="space-y-3">
                        {ex.steps.map((st, sIdx) => (
                          <div
                            key={sIdx}
                            className="p-4 rounded-lg bg-slate-900 border border-slate-800 space-y-2"
                          >
                            <div className="text-xs font-semibold text-amber-300">
                              {st.stepTitle}
                            </div>
                            <p className="text-xs sm:text-sm text-slate-300">
                              <RichMathText text={st.explanation} />
                            </p>
                            {st.latex && (
                              <div className="pt-1 text-slate-100">
                                <MathBlock latex={st.latex} displayMode={true} />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/40 space-y-1">
                        <div className="text-xs font-mono text-emerald-400 font-semibold">
                          FINAL VERIFIED ANSWER
                        </div>
                        <div className="text-sm font-mono font-semibold text-slate-100">
                          {ex.finalAnswer}
                        </div>
                        <div className="text-xs text-slate-300 pt-1">
                          <strong>Engineering Takeaway:</strong> {ex.takeaway}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Completed All 4 Worked Examples?
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Proceed to Stage 3 to inspect the side-by-side C++20, Python, and Assembly implementations.
              </p>
            </div>
            <button
              type="button"
              onClick={() => unlockNextStage(3)}
              className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
            >
              Complete Stage 2 & Unlock Stage 3 →
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          STAGE 3: DUAL CODE LAB (C++20 + PYTHON + x86-64 ASSEMBLY SLOT)
         ==================================================================== */}
      {activeStage === 3 && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <h2 className="text-lg font-bold text-slate-100">
                  Stage 3: Dual Code Lab (C++20 + Python + Assembly Slot)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Compare production C++20 and Python implementations with line-by-line conceptual annotations.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
                {[...content.codeSamples]
                  .sort((a, b) => {
                    const order: Record<string, number> = { python: 0, cpp20: 1, x86_64: 2 };
                    return (order[a.language] ?? 99) - (order[b.language] ?? 99);
                  })
                  .map((sample) => (
                    <button
                      key={sample.language}
                      type="button"
                      onClick={() => setSelectedCodeLang(sample.language)}
                      className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        selectedCodeLang === sample.language
                          ? 'bg-sky-500 text-slate-950 font-semibold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sample.language === 'python'
                        ? 'Python 3'
                        : sample.language === 'cpp20'
                        ? 'C++20'
                        : 'RISC-V & x86-64 Assembly'}
                    </button>
                  ))}
              </div>
            </div>

            {activeCodeSample && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Code Block */}
                <div className="lg:col-span-8 rounded-xl border border-slate-800 bg-slate-950 overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-800 bg-slate-900/90 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <div>
                      <span className="text-slate-200 font-semibold">
                        {activeCodeSample.filename}
                      </span>
                      <span className="mx-2 text-slate-600">·</span>
                      <span className="text-slate-400">{activeCodeSample.compilerNotes}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(activeCodeSample.code);
                        setCopiedCode(true);
                        setTimeout(() => setCopiedCode(false), 1800);
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                    >
                      {copiedCode ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Source</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-4 overflow-x-auto whitespace-pre font-mono text-sm leading-relaxed text-slate-200 tabular-nums">
                    <code className="flex flex-col">
                      {(!activeCodeSample.code.includes('\n') &&
                      activeCodeSample.code.includes('\\n')
                        ? activeCodeSample.code.replace(/\\n/g, '\n')
                        : activeCodeSample.code
                      )
                        .split('\n')
                        .map((line, i) => (
                          <div key={i} className="block whitespace-pre">
                            <span className="inline-block w-9 pr-4 text-right text-slate-600 select-none">
                              {i + 1}
                            </span>
                            <span className="whitespace-pre">{line}</span>
                          </div>
                        ))}
                    </code>
                  </pre>
                </div>

                {/* Line-by-Line Conceptual Annotations */}
                <div className="lg:col-span-4 space-y-3">
                  <h3 className="text-sm font-semibold text-slate-100">
                    Line-by-Line Architecture Annotations
                  </h3>
                  {activeCodeSample.annotations.map((ann, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5"
                    >
                      <div className="text-xs font-mono text-amber-400 font-semibold">
                        Lines {ann.lines} · {ann.title}
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {ann.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Ready for Stage 4: Curated Practice Drills?
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Solve 6 progressive drills with visual lab nudges and formula hints (zero spoilers until you submit).
              </p>
            </div>
            <button
              type="button"
              onClick={() => unlockNextStage(4)}
              className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
            >
              Complete Stage 3 & Unlock Stage 4 →
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          STAGE 4: PRACTICE DRILLS (PROGRESSIVE HINTS — NO SPOILERS)
         ==================================================================== */}
      {activeStage === 4 && (
        <div className="space-y-6">
          {/* Embedded Interactive Lab Reference for Visual Hint 1 */}
          <div>{renderInteractiveLab()}</div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-100">
                Stage 4: Practice Drills (Progressive Hints — No Spoilers)
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Each problem includes Hint 1 (Visual/Conceptual Nudge) and Hint 2 (Formula Skeleton). The full solution stays locked until you submit your own answer attempt.
              </p>
            </div>
            <div className="text-xs font-mono text-sky-400 tabular-nums">
              {submittedDrillCount} / {content.practiceQuestions.length} Drills Attempted
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5">
            {content.practiceQuestions.map((q) => {
              const attempt = progress.practiceAttempts[q.id];
              const currentInput =
                drillInputs[q.id] !== undefined
                  ? drillInputs[q.id]
                  : attempt?.submittedAnswer || '';
              const hintLevel = attempt?.hintLevel || 0;
              const isSolvedOrAttempted = Boolean(attempt?.unlockedSolution);

              const normalizedSubmitted = (attempt?.submittedAnswer || '')
                .trim()
                .toLowerCase();
              const isExactMatch =
                isSolvedOrAttempted &&
                (q.acceptedAnswers.some((a) => a.toLowerCase() === normalizedSubmitted) ||
                  q.expectedKeywords.every((kw) =>
                    normalizedSubmitted.includes(kw.toLowerCase())
                  ));

              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                      <span className="text-sky-400 font-semibold">DRILL 0{q.number}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.category}</span>
                    </div>
                    {isSolvedOrAttempted && (
                      <span
                        className={`text-xs font-mono font-semibold ${
                          isExactMatch ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {isExactMatch ? '✓ Exact Match Verified' : 'Attempt Logged · Solution Unlocked'}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-semibold text-slate-100">{q.title}</h3>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    <RichMathText text={q.prompt} />
                  </p>

                  {/* Progressive Hint Controls */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleHint(q.id, 1)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        hintLevel >= 1
                          ? 'bg-sky-500/20 border-sky-500/50 text-sky-300'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Hint 1: Visual / Conceptual Nudge</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleHint(q.id, 2)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        hintLevel >= 2
                          ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Hint 2: Formula / Setup Skeleton</span>
                    </button>
                  </div>

                  {/* Hint 1 Display */}
                  {hintLevel >= 1 && (
                    <div className="p-3.5 rounded-lg bg-slate-950 border border-sky-500/30 text-xs space-y-1">
                      <div className="font-semibold text-sky-400">
                        Hint 1 ({q.hint1.title}):
                      </div>
                      <p className="text-slate-300">{q.hint1.nudge}</p>
                    </div>
                  )}

                  {/* Hint 2 Display */}
                  {hintLevel >= 2 && (
                    <div className="p-3.5 rounded-lg bg-slate-950 border border-amber-500/30 text-xs space-y-1.5">
                      <div className="font-semibold text-amber-400">
                        Hint 2 ({q.hint2.title}):
                      </div>
                      <p className="text-slate-300">{q.hint2.skeleton}</p>
                      {q.hint2.latex && (
                        <MathBlock latex={q.hint2.latex} displayMode={false} />
                      )}
                    </div>
                  )}

                  {/* Student Answer Submission Row */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      type="text"
                      value={currentInput}
                      onChange={(e) =>
                        setDrillInputs((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      placeholder={q.placeholder}
                      className="flex-1 min-w-[220px] px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm font-mono text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-sky-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleSubmitPracticeAttempt(q.id)}
                      disabled={!currentInput.trim()}
                      className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
                    >
                      Submit Attempt & Verify
                    </button>
                  </div>

                  {/* Full Solution (Strictly Hidden Until Attempt Submitted) */}
                  {isSolvedOrAttempted && (
                    <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/40 space-y-2 text-xs">
                      <div className="font-mono font-semibold text-emerald-400">
                        VERIFIED SOLUTION · Expected: {q.fullSolution.finalValue} (Your Answer:{' '}
                        {attempt?.submittedAnswer})
                      </div>
                      <p className="text-slate-200 leading-relaxed">
                        {q.fullSolution.explanation}
                      </p>
                      {q.fullSolution.latex && (
                        <MathBlock latex={q.fullSolution.latex} displayMode={true} />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-100">
                Complete All 6 Practice Drills to Unlock Stage 5 (Chapter Mini-Project)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Progress: {submittedDrillCount} / {content.practiceQuestions.length} drills submitted.
              </p>
            </div>
            <button
              type="button"
              disabled={submittedDrillCount < content.practiceQuestions.length}
              onClick={() => unlockNextStage(5)}
              className="px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
            >
              {submittedDrillCount >= content.practiceQuestions.length
                ? 'Proceed to Stage 5: Mini-Project →'
                : `Submit ${content.practiceQuestions.length - submittedDrillCount} More Drill(s) to Unlock`}
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          STAGE 5: CHAPTER MINI-PROJECT & VERIFICATION CHECKLIST
         ==================================================================== */}
      {activeStage === 5 && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-6 space-y-4">
            <div className="text-xs font-mono text-amber-400">
              STAGE 5 HANDS-ON ENGINEERING SPECIFICATION
            </div>
            <h2 className="text-xl font-bold text-slate-100">
              {content.miniProject.title}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {content.miniProject.overview}
            </p>

            <div className="space-y-2 pt-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-slate-400">
                Technical Requirements & Specifications
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                {content.miniProject.specifications.map((spec, i) => (
                  <li
                    key={i}
                    className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-start gap-2.5"
                  >
                    <span className="font-mono text-sky-400 font-semibold">0{i + 1}.</span>
                    <RichMathText text={spec} />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Starter Code Skeletons (C++20 and Python) */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-100">
                Reference Starter Code & Unit Test Harness
              </h3>
              <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
                <button
                  type="button"
                  onClick={() => setProjectLang('cpp')}
                  className={`px-3 py-1 text-xs font-mono rounded ${
                    projectLang === 'cpp'
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'text-slate-400'
                  }`}
                >
                  C++20 Reference Harness
                </button>
                <button
                  type="button"
                  onClick={() => setProjectLang('python')}
                  className={`px-3 py-1 text-xs font-mono rounded ${
                    projectLang === 'python'
                      ? 'bg-sky-500 text-slate-950 font-semibold'
                      : 'text-slate-400'
                  }`}
                >
                  Python 3 Reference Harness
                </button>
              </div>
            </div>

            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed">
              <code>
                {projectLang === 'cpp'
                  ? content.miniProject.cppStarterCode
                  : content.miniProject.pythonStarterCode}
              </code>
            </pre>
          </div>

          {/* Verification Test Cases & Interactive Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Test Cases */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-100">
                Mandatory Verification Test Cases
              </h3>
              <div className="space-y-3">
                {content.miniProject.testCases.map((tc) => (
                  <div
                    key={tc.id}
                    className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1 text-xs"
                  >
                    <div className="font-mono text-sky-400 font-semibold">
                      Input: {tc.input}
                    </div>
                    <div className="font-mono text-emerald-400">
                      Expected: {tc.expectedOutput}
                    </div>
                    <div className="text-slate-400 pt-0.5">{tc.rationale}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Self-Verification Checklist */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-100">
                    Self-Verification Checklist (Unlocks Boss Gate)
                  </h3>
                  <span className="text-xs font-mono text-amber-400 tabular-nums">
                    {
                      content.miniProject.verificationChecklist.filter((i) =>
                        Boolean(progress.projectChecklist[i.id])
                      ).length
                    }{' '}
                    / {content.miniProject.verificationChecklist.length} Checked
                  </span>
                </div>

                <div className="space-y-2.5">
                  {content.miniProject.verificationChecklist.map((item) => {
                    const checked = Boolean(progress.projectChecklist[item.id]);
                    return (
                      <label
                        key={item.id}
                        className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition-colors ${
                          checked
                            ? 'bg-emerald-950/20 border-emerald-500/40'
                            : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleToggleChecklist(item.id)}
                          className="mt-1 accent-emerald-500 w-4 h-4 shrink-0"
                        />
                        <div className="text-xs space-y-1">
                          <div className="font-semibold text-slate-100">{item.label}</div>
                          <div className="text-slate-400">{item.verificationDetail}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={!allChecklistCompleted}
                onClick={() => unlockNextStage(6)}
                className="w-full py-3 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-semibold text-xs transition-colors"
              >
                {allChecklistCompleted
                  ? 'Enter Stage 6: AI Boss Gate Exam →'
                  : 'Complete All 4 Verification Checks to Unlock Boss Gate'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          STAGE 6: STRICT AI BOSS GATE EXAM (/api/examiner) + PRACTICE BOSS & RECOVERY
         ==================================================================== */}
      {activeStage === 6 && (
        <div className="space-y-6">
          {/* Warm-Up Practice Boss Sandbox (Completely Isolated Local State — Does Not Unlock Chapter) */}
          <LearnErrorBoundary fallback={null}>
            <PracticeBossPanel
              chapterTitle={`Chapter ${chapterMeta.id}: ${chapterMeta.title}`}
              chapterSubtitle={chapterMeta.subtitle}
              questionPrompt={[
                ...content.bossGateConfig.syllabusTopics,
                content.bossGateConfig.questionBlueprints.q1ConceptualFocus,
                content.bossGateConfig.questionBlueprints.q2CalculationFocus,
                content.bossGateConfig.questionBlueprints.q3AppliedScenarioFocus,
              ].join(' · ')}
            />
          </LearnErrorBoundary>

          {/* Recovery Mini-Lesson (Offered when learner has submitted a real Boss Gate attempt and missed a question) */}
          {Boolean(
            progress.bossSession?.started &&
              !progress.bossSession?.passed &&
              progress.bossSession.messages.some((m) => m.role === 'user')
          ) && (
            <LearnErrorBoundary fallback={null}>
              <RecoveryMiniLessonCard
                chapterTitle={`Chapter ${chapterMeta.id}: ${chapterMeta.title}`}
                chapterSubtitle={chapterMeta.subtitle}
                missedQuestionText={
                  progress.bossSession?.messages
                    .filter((m) => m.role === 'examiner')
                    .slice(-1)[0]?.content || content.bossGateConfig.bossTitle
                }
                wrongAnswerText={
                  progress.bossSession?.messages
                    .filter((m) => m.role === 'user')
                    .slice(-1)[0]?.content || ''
                }
              />
            </LearnErrorBoundary>
          )}

          <div className="rounded-2xl border border-amber-500/40 bg-slate-900/80 p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-amber-400 font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>STRICT NO-SPOILER SOCRATIC EXAMINER</span>
                  {bossProvider && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-400">{bossProvider}</span>
                    </>
                  )}
                </div>
                <h2 className="text-xl font-bold text-slate-100 mt-1">
                  {content.bossGateConfig.bossTitle}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Examiner: {content.bossGateConfig.examinerPersona} · Generates 3 brand-new unseen questions dynamically on every attempt.
                </p>
              </div>

              <button
                type="button"
                disabled={bossLoading}
                onClick={() => handleBossGateAction(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5" />
                <span>
                  {progress.bossSession?.started
                    ? 'Regenerate Fresh 3-Question Boss Exam'
                    : 'Start Boss Gate Exam'}
                </span>
              </button>
            </div>

            {/* Live Status Indicators for Boss Question 1, 2, and 3 */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
              {[
                { idx: 0, label: 'Boss Q1: Conceptual Why' },
                { idx: 1, label: 'Boss Q2: Calculation / Derivation' },
                { idx: 2, label: 'Boss Q3: Applied PC / AE / DaVinci' },
              ].map((qItem) => {
                const passedQ = Boolean(
                  progress.bossSession?.questionStatuses?.[qItem.idx]
                );
                return (
                  <div
                    key={qItem.idx}
                    className={`p-3 rounded-xl border flex items-center justify-between ${
                      passedQ
                        ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <span>{qItem.label}</span>
                    <span className="font-semibold">
                      {passedQ ? '✓ PASSED' : 'PENDING'}
                    </span>
                  </div>
                );
              })}

              <div
                className={`p-3 rounded-xl border flex items-center justify-between ${
                  progress.bossSession?.passed
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-slate-950 border-slate-800 text-amber-300'
                }`}
              >
                <span>Mastery Score</span>
                <span className="font-bold text-sm">
                  {progress.bossSession?.masteryScore ?? 0}%
                </span>
              </div>
            </div>

            {/* Setup Notice if No API Key is Configured in .env */}
            {bossMissingKeyBanner && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/40 text-xs text-amber-200 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold block mb-0.5">
                    Multi-Provider AI Examiner Configuration Notice
                  </strong>
                  <span>{bossMissingKeyBanner}</span>
                </div>
              </div>
            )}

            {/* Victory Celebration Banner when passed === true AND all 3 questionStatuses === true */}
            {progress.bossSession?.passed && (
              <div className="p-5 rounded-xl bg-emerald-950/30 border border-emerald-500/60 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                    <Award className="w-5 h-5" />
                    <span>
                      BOSS GATE DEFEATED! Chapter {chapterMeta.id} Marked MASTERED!
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">
                    All three unseen Boss Gate questions have been verified. The next chapter node in Track{' '}
                    {chapterMeta.track} is now permanently unlocked in the Skill Tree!
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onBackToSkillTree}
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
                >
                  Return to Skill Tree & Open Next Chapter →
                </button>
              </div>
            )}

            {/* Examiner Chat Transcript */}
            {!progress.bossSession?.started ? (
              <div className="p-8 rounded-xl bg-slate-950 border border-slate-800 text-center space-y-3">
                <ShieldCheck className="w-10 h-10 text-amber-400 mx-auto" />
                <h3 className="text-base font-semibold text-slate-100">
                  Ready to Face the Chapter {chapterMeta.id} Boss Gate?
                </h3>
                <p className="text-xs text-slate-400 max-w-xl mx-auto leading-relaxed">
                  Clicking &ldquo;Start Boss Gate Exam&rdquo; invokes <code className="font-mono">/api/examiner</code> to
                  generate 3 brand-new exam questions from the Chapter {chapterMeta.id} syllabus. The AI Examiner
                  follows strict Socratic rules: if your answer is incomplete, it will give you a targeted hint and
                  will never spoil the answer until you derive it yourself.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="max-h-[480px] overflow-y-auto space-y-4 p-4 rounded-xl bg-slate-950 border border-slate-800">
                  {progress.bossSession.messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-xl text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-sky-500/15 border border-sky-500/30 text-slate-100 ml-8'
                          : 'bg-slate-900 border border-slate-800 text-slate-200 mr-4'
                      }`}
                    >
                      <div className="text-xs font-mono text-slate-400 mb-1.5">
                        {msg.role === 'user'
                          ? 'Candidate Submission'
                          : content.bossGateConfig.examinerPersona}
                      </div>
                      <div className="whitespace-pre-wrap">
                        <RichMathText text={msg.content} />
                      </div>
                    </div>
                  ))}
                  {bossLoading && (
                    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs font-mono text-amber-300">
                      Examiner is grading your derivation against the chapter rubric...
                    </div>
                  )}
                </div>

                {progress.bossSession.feedback && (
                  <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300">
                    <strong className="text-amber-400 font-mono">Examiner Rubric Feedback:</strong>{' '}
                    {progress.bossSession.feedback}
                  </div>
                )}

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!bossInput.trim()) return;
                    handleBossGateAction(false, bossInput);
                  }}
                  className="space-y-2"
                >
                  <textarea
                    rows={4}
                    value={bossInput}
                    onChange={(e) => setBossInput(e.target.value)}
                    placeholder="Write your answers and step-by-step explanations for Q1, Q2, and Q3 (you can answer all three together or one by one)..."
                    className="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={bossLoading || !bossInput.trim()}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-semibold text-xs transition-colors"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Answer to Examiner</span>
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating "I'm Lost" Button on Every Chapter Page */}
      <LearnErrorBoundary fallback={null}>
        <FloatingLostButton
          stageLabel={`Stage ${activeStage} (${activeSectionTitle})`}
          onTriggerLost={() => {
            const visibleSnippet =
              activeStage === 1
                ? activeCardPlainText ||
                  content.sections.find((s) => s.title === activeSectionTitle)?.paragraphs.join('\n') ||
                  content.sections[0]?.paragraphs.join('\n') ||
                  chapterMeta.subtitle
                : activeStage === 2
                ? content.workedExamples
                    .map((ex) => `${ex.title}: ${ex.problemStatement}`)
                    .join('\n')
                : activeStage === 3
                ? `Code Lab (${selectedCodeLang}): ${activeCodeSample?.filename || ''}`
                : activeStage === 4
                ? content.practiceQuestions.map((q) => `${q.title}: ${q.prompt}`).join('\n')
                : activeStage === 5
                ? `${content.miniProject.title}: ${content.miniProject.overview}`
                : `Boss Gate Preparation for ${chapterMeta.title}: ${chapterMeta.subtitle}`;

            setTutorOpen(true);
            setLostRequest({
              id: Date.now(),
              stageLabel: `Stage ${activeStage} · ${activeSectionTitle}`,
              visibleText: visibleSnippet.slice(0, 1600),
            });
          }}
        />
      </LearnErrorBoundary>

      {/* Slide-Over AI Tutor Drawer */}
      <TutorDrawer
        isOpen={tutorOpen}
        onClose={() => setTutorOpen(false)}
        chapterTitle={`Chapter ${chapterMeta.id}: ${chapterMeta.title}`}
        activeSectionTitle={activeSectionTitle}
        labStateSummary={labStateSummary}
        lostRequest={lostRequest}
      />
    </div>
  );
};
