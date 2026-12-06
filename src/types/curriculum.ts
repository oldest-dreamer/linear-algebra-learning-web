export type TrackId = 'A' | 'B';
export type StepId = 1 | 2 | 3;

export type LabType =
  | 'binary-bitwise'
  | 'boolean_truth_table'
  | 'sets_functions'
  | 'recursion_graph'
  | 'span_basis'
  | 'matrix_transform'
  | 'trig_functions'
  | 'dot_cross_lighting'
  | 'combinational_circuit'
  | 'alu_arithmetic'
  | 'sequential_clock'
  | 'cpu_datapath'
  | 'assembly_workbench'
  | 'control_flow_branch'
  | 'stack_frame_call'
  | 'compiler_opt'
  | 'elimination_lu'
  | 'four_subspaces'
  | 'determinant_cramer'
  | 'orthogonality_least_squares'
  | 'eigen_basis'
  | 'svd_color_kernel'
  | 'calculus_speed_graph'
  | 'integral_bezier'
  | 'physics_spring'
  | 'optics_lens'
  | 'cpu_pipeline'
  | 'cache_matrix'
  | 'simd_gpu_tensor'
  | 'os_virtual_memory'
  | 'compiler_pipeline'
  | 'camera_homography'
  | 'complex_fourier'
  | 'fft_signal'
  | 'capstone_full_stack'
  | 'graph-matrix'
  | 'logic-gate'
  | 'memory-hex'
  | 'cpu-pipeline'
  | 'x86-register'
  | 'linear-transform'
  | 'eigen-composer'
  | 'calculus-motion'
  | 'fourier-signal'
  | 'shader-ray';

export interface ChapterMeta {
  id: number;
  code: string;
  title: string;
  subtitle: string;
  track: TrackId;
  step: StepId;
  prerequisites: number[];
  labType: LabType;
  estimatedHours: number;
  tags: string[];
  realWorldAnchor: string;
  waveAvailable: number;
}

export interface LessonSection {
  id: string;
  title: string;
  summary: string;
  paragraphs: string[];
  keyFormulas?: {
    label: string;
    latex: string;
    explanation: string;
  }[];
  realWorldCallout: {
    domain: string;
    headline: string;
    body: string;
  };
  interactivePrompt?: string;
}

export interface WorkedExampleStep {
  stepTitle: string;
  explanation: string;
  latex?: string;
}

export interface WorkedExample {
  id: string;
  title: string;
  sourceStyle: string;
  problemStatement: string;
  givenData?: string[];
  steps: WorkedExampleStep[];
  finalAnswer: string;
  takeaway: string;
}

export interface CodeAnnotation {
  lines: string;
  title: string;
  explanation: string;
}

export interface CodeSample {
  language: 'cpp20' | 'python' | 'x86_64';
  label: string;
  filename: string;
  code: string;
  compilerNotes: string;
  annotations: CodeAnnotation[];
}

export interface PracticeQuestion {
  id: string;
  number: number;
  title: string;
  category: string;
  prompt: string;
  placeholder: string;
  expectedKeywords: string[];
  acceptedAnswers: string[];
  hint1: {
    title: string;
    nudge: string;
    labActionLabel?: string;
  };
  hint2: {
    title: string;
    skeleton: string;
    latex?: string;
  };
  fullSolution: {
    explanation: string;
    latex?: string;
    finalValue: string;
  };
}

export interface MiniProjectTestCase {
  id: string;
  input: string;
  expectedOutput: string;
  rationale: string;
}

export interface MiniProjectChecklistItem {
  id: string;
  label: string;
  verificationDetail: string;
}

export interface MiniProject {
  title: string;
  tagline: string;
  overview: string;
  specifications: string[];
  cppStarterCode: string;
  pythonStarterCode: string;
  testCases: MiniProjectTestCase[];
  verificationChecklist: MiniProjectChecklistItem[];
}

export interface BossGateConfig {
  bossTitle: string;
  examinerPersona: string;
  syllabusTopics: string[];
  questionBlueprints: {
    q1ConceptualFocus: string;
    q2CalculationFocus: string;
    q3AppliedScenarioFocus: string;
  };
  gradingRubric: string[];
}

export interface ChapterContent {
  meta: ChapterMeta;
  videoEmbed?: {
    title: string;
    author: string;
    embedUrl: string;
    watchNotes: string;
    companionVideos?: {
      code: string;
      title: string;
      videoId: string;
      embedUrl: string;
      summary: string;
    }[];
  };
  overview: string;
  learningObjectives: string[];
  sections: LessonSection[];
  workedExamples: WorkedExample[];
  codeSamples: CodeSample[];
  practiceQuestions: PracticeQuestion[];
  miniProject: MiniProject;
  bossGateConfig: BossGateConfig;
}

export interface BossExamMessage {
  role: 'user' | 'examiner';
  content: string;
  timestamp: string;
}

export interface BossExamSession {
  chapterId: number;
  started: boolean;
  questionStatuses: [boolean, boolean, boolean];
  passed: boolean;
  masteryScore: number;
  feedback: string;
  messages: BossExamMessage[];
}

export interface ChapterProgressState {
  highestUnlockedStage: number; // 1..6
  practiceAttempts: Record<string, { submittedAnswer: string; unlockedSolution: boolean; hintLevel: 0 | 1 | 2 }>;
  projectChecklist: Record<string, boolean>;
  bossSession?: BossExamSession;
}

export interface UserProgressStore {
  masteredChapters: number[];
  chapters: Record<number, ChapterProgressState>;
  lastActiveChapterId: number | null;
}
