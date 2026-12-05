import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  HelpCircle,
  Cpu,
  GitBranch,
  Sparkles,
  ArrowRight,
  Zap,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface CpuPipelineLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type StreamPresetId = 'clean_stream' | 'alu_raw_hazard' | 'load_use_hazard' | 'control_flush';
type StageCell = 'IF' | 'ID' | 'EX' | 'MEM' | 'WB' | 'STALL' | 'FLUSH' | '';

interface PipelineRow {
  asm: string;
  rd?: string;
  rs1?: string;
  rs2?: string;
  forwardingNote?: string;
  isFlushedSpeculative?: boolean;
  cells: StageCell[];
}

function buildPipelineSchedule(
  preset: StreamPresetId,
  forwardingOn: boolean,
  compilerReordered: boolean
): { rows: PipelineRow[]; totalCycles: number; retiredCount: number; stallFlushCycles: number } {
  if (preset === 'clean_stream') {
    const insts = [
      { asm: 'add  x1, x2, x3', rd: 'x1', rs1: 'x2', rs2: 'x3' },
      { asm: 'sub  x4, x5, x6', rd: 'x4', rs1: 'x5', rs2: 'x6' },
      { asm: 'and  x7, x8, x9', rd: 'x7', rs1: 'x8', rs2: 'x9' },
      { asm: 'or   x10, x11, x12', rd: 'x10', rs1: 'x11', rs2: 'x12' },
      { asm: 'xor  x13, x14, x15', rd: 'x13', rs1: 'x14', rs2: 'x15' },
    ];
    const rows: PipelineRow[] = insts.map((inst, idx) => {
      const cells: StageCell[] = Array(9).fill('');
      cells[idx] = 'IF';
      cells[idx + 1] = 'ID';
      cells[idx + 2] = 'EX';
      cells[idx + 3] = 'MEM';
      cells[idx + 4] = 'WB';
      return { ...inst, cells };
    });
    return { rows, totalCycles: 9, retiredCount: 5, stallFlushCycles: 0 };
  }

  if (preset === 'alu_raw_hazard') {
    if (forwardingOn) {
      const rows: PipelineRow[] = [
        {
          asm: 'add  x1, x2, x3',
          rd: 'x1',
          rs1: 'x2',
          rs2: 'x3',
          cells: ['IF', 'ID', 'EX', 'MEM', 'WB', '', '', '', '', ''],
        },
        {
          asm: 'sub  x4, x1, x5',
          rd: 'x4',
          rs1: 'x1',
          rs2: 'x5',
          forwardingNote: 'EX/MEM → EX Forward (x1)',
          cells: ['', 'IF', 'ID', 'EX', 'MEM', 'WB', '', '', '', ''],
        },
        {
          asm: 'and  x6, x1, x7',
          rd: 'x6',
          rs1: 'x1',
          rs2: 'x7',
          forwardingNote: 'MEM/WB → EX Forward (x1)',
          cells: ['', '', 'IF', 'ID', 'EX', 'MEM', 'WB', '', '', ''],
        },
        {
          asm: 'or   x8, x4, x9',
          rd: 'x8',
          rs1: 'x4',
          rs2: 'x9',
          forwardingNote: 'MEM/WB → EX Forward (x4)',
          cells: ['', '', '', 'IF', 'ID', 'EX', 'MEM', 'WB', '', ''],
        },
      ];
      return { rows, totalCycles: 8, retiredCount: 4, stallFlushCycles: 0 };
    } else {
      // Forwarding OFF: sub needs x1 after add's WB (2 STALL bubbles)
      const rows: PipelineRow[] = [
        {
          asm: 'add  x1, x2, x3',
          rd: 'x1',
          rs1: 'x2',
          rs2: 'x3',
          cells: ['IF', 'ID', 'EX', 'MEM', 'WB', '', '', '', '', ''],
        },
        {
          asm: 'sub  x4, x1, x5',
          rd: 'x4',
          rs1: 'x1',
          rs2: 'x5',
          forwardingNote: 'RAW Hazard on x1: 2 STALL Bubbles (No Forwarding)',
          cells: ['', 'IF', 'ID', 'STALL', 'STALL', 'EX', 'MEM', 'WB', '', ''],
        },
        {
          asm: 'and  x6, x1, x7',
          rd: 'x6',
          rs1: 'x1',
          rs2: 'x7',
          cells: ['', '', 'IF', 'STALL', 'STALL', 'ID', 'EX', 'MEM', 'WB', ''],
        },
        {
          asm: 'or   x8, x9, x10',
          rd: 'x8',
          rs1: 'x9',
          rs2: 'x10',
          cells: ['', '', '', '', '', 'IF', 'ID', 'EX', 'MEM', 'WB'],
        },
      ];
      return { rows, totalCycles: 10, retiredCount: 4, stallFlushCycles: 2 };
    }
  }

  if (preset === 'load_use_hazard') {
    if (compilerReordered && forwardingOn) {
      // Independent ori slotted right after lw eliminates the 1-cycle load-use stall!
      const rows: PipelineRow[] = [
        {
          asm: 'lw   x1, 0(x2)',
          rd: 'x1',
          rs1: 'x2',
          cells: ['IF', 'ID', 'EX', 'MEM', 'WB', '', '', '', ''],
        },
        {
          asm: 'ori  x6, x7, 8   [Reordered into Load Slot!]',
          rd: 'x6',
          rs1: 'x7',
          forwardingNote: 'Independent instruction hides MEM latency!',
          cells: ['', 'IF', 'ID', 'EX', 'MEM', 'WB', '', '', ''],
        },
        {
          asm: 'add  x4, x1, x5',
          rd: 'x4',
          rs1: 'x1',
          rs2: 'x5',
          forwardingNote: 'MEM/WB → EX Forward (x1) — 0 Stalls!',
          cells: ['', '', 'IF', 'ID', 'EX', 'MEM', 'WB', '', ''],
        },
        {
          asm: 'sub  x8, x4, x6',
          rd: 'x8',
          rs1: 'x4',
          rs2: 'x6',
          forwardingNote: 'EX/MEM → EX Forward (x4)',
          cells: ['', '', '', 'IF', 'ID', 'EX', 'MEM', 'WB', ''],
        },
      ];
      return { rows, totalCycles: 8, retiredCount: 4, stallFlushCycles: 0 };
    }

    if (forwardingOn) {
      // Standard 1-cycle Load-Use Stall even with Forwarding ON (MEM -> EX needs 1 bubble)
      const rows: PipelineRow[] = [
        {
          asm: 'lw   x1, 0(x2)',
          rd: 'x1',
          rs1: 'x2',
          cells: ['IF', 'ID', 'EX', 'MEM', 'WB', '', '', '', ''],
        },
        {
          asm: 'add  x4, x1, x5',
          rd: 'x4',
          rs1: 'x1',
          rs2: 'x5',
          forwardingNote: '1 Mandatory Load-Use STALL + MEM/WB → EX Forward (x1)',
          cells: ['', 'IF', 'ID', 'STALL', 'EX', 'MEM', 'WB', '', ''],
        },
        {
          asm: 'ori  x6, x7, 8',
          rd: 'x6',
          rs1: 'x7',
          cells: ['', '', 'IF', 'STALL', 'ID', 'EX', 'MEM', 'WB', ''],
        },
        {
          asm: 'sub  x8, x4, x6',
          rd: 'x8',
          rs1: 'x4',
          rs2: 'x6',
          forwardingNote: 'EX/MEM → EX Forward (x6)',
          cells: ['', '', '', '', 'IF', 'ID', 'EX', 'MEM', 'WB'],
        },
      ];
      return { rows, totalCycles: 9, retiredCount: 4, stallFlushCycles: 1 };
    } else {
      // Forwarding OFF: 2 stall bubbles
      const rows: PipelineRow[] = [
        {
          asm: 'lw   x1, 0(x2)',
          rd: 'x1',
          rs1: 'x2',
          cells: ['IF', 'ID', 'EX', 'MEM', 'WB', '', '', '', '', ''],
        },
        {
          asm: 'add  x4, x1, x5',
          rd: 'x4',
          rs1: 'x1',
          rs2: 'x5',
          forwardingNote: '2 STALL Bubbles waiting for lw WB',
          cells: ['', 'IF', 'ID', 'STALL', 'STALL', 'EX', 'MEM', 'WB', '', ''],
        },
        {
          asm: 'ori  x6, x7, 8',
          rd: 'x6',
          rs1: 'x7',
          cells: ['', '', 'IF', 'STALL', 'STALL', 'ID', 'EX', 'MEM', 'WB', ''],
        },
        {
          asm: 'sub  x8, x9, x10',
          rd: 'x8',
          rs1: 'x9',
          rs2: 'x10',
          cells: ['', '', '', '', '', 'IF', 'ID', 'EX', 'MEM', 'WB'],
        },
      ];
      return { rows, totalCycles: 10, retiredCount: 4, stallFlushCycles: 2 };
    }
  }

  // Control Hazard & Pipeline Flush (beq resolved in EX stage, flushing 2 wrong-path instructions)
  const rows: PipelineRow[] = [
    {
      asm: 'beq  x1, x2, target  [TAKEN in EX]',
      rs1: 'x1',
      rs2: 'x2',
      forwardingNote: 'Branch Taken resolved at end of Cycle 3 (EX)',
      cells: ['IF', 'ID', 'EX', 'MEM', 'WB', '', '', '', ''],
    },
    {
      asm: 'add  x3, x4, x5      [Wrong Path → FLUSHED]',
      rd: 'x3',
      rs1: 'x4',
      rs2: 'x5',
      isFlushedSpeculative: true,
      cells: ['', 'IF', 'ID', 'FLUSH', '', '', '', '', ''],
    },
    {
      asm: 'sub  x6, x7, x8      [Wrong Path → FLUSHED]',
      rd: 'x6',
      rs1: 'x7',
      rs2: 'x8',
      isFlushedSpeculative: true,
      cells: ['', '', 'IF', 'FLUSH', '', '', '', '', ''],
    },
    {
      asm: 'target: ori x9, x0, 42',
      rd: 'x9',
      rs1: 'x0',
      forwardingNote: 'Correct branch target fetched at Cycle 4',
      cells: ['', '', '', 'IF', 'ID', 'EX', 'MEM', 'WB', ''],
    },
    {
      asm: 'add  x10, x9, x1',
      rd: 'x10',
      rs1: 'x9',
      rs2: 'x1',
      forwardingNote: 'EX/MEM → EX Forward (x9)',
      cells: ['', '', '', '', 'IF', 'ID', 'EX', 'MEM', 'WB'],
    },
  ];
  return { rows, totalCycles: 9, retiredCount: 3, stallFlushCycles: 2 };
}

type TwoBitState = 0 | 1 | 2 | 3; // 0: SN (Strongly Not-Taken), 1: WN, 2: WT, 3: ST (Strongly Taken)
const TWO_BIT_LABELS: Record<TwoBitState, string> = {
  0: '00: Strongly Not-Taken (SN)',
  1: '01: Weakly Not-Taken (WN)',
  2: '10: Weakly Taken (WT)',
  3: '11: Strongly Taken (ST)',
};

export const CpuPipelineLab: React.FC<CpuPipelineLabProps> = ({
  onStateChange,
  externalHintToggle = false,
}) => {
  const [activeTab, setActiveTab] = useState<'pipeline_diagram' | 'branch_predictor'>(
    'pipeline_diagram'
  );
  const [showHints, setShowHints] = useState<boolean>(externalHintToggle);

  useEffect(() => {
    if (externalHintToggle) setShowHints(true);
  }, [externalHintToggle]);

  // ==========================================================================
  // TAB 1 STATE: 5-Stage Pipeline Space-Time Diagram
  // ==========================================================================
  const [streamPreset, setStreamPreset] = useState<StreamPresetId>('load_use_hazard');
  const [forwardingOn, setForwardingOn] = useState<boolean>(true);
  const [compilerReordered, setCompilerReordered] = useState<boolean>(false);
  const [activeCycle, setActiveCycle] = useState<number>(9);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);

  const schedule = useMemo(
    () => buildPipelineSchedule(streamPreset, forwardingOn, compilerReordered),
    [streamPreset, forwardingOn, compilerReordered]
  );

  useEffect(() => {
    setActiveCycle(schedule.totalCycles);
  }, [schedule.totalCycles, streamPreset, forwardingOn, compilerReordered]);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setActiveCycle((prev) => {
        if (prev >= schedule.totalCycles) {
          setIsAutoPlaying(false);
          return schedule.totalCycles;
        }
        return prev + 1;
      });
    }, 650);
    return () => clearInterval(timer);
  }, [isAutoPlaying, schedule.totalCycles]);

  const effectiveCpi = useMemo(() => {
    return schedule.totalCycles / schedule.retiredCount;
  }, [schedule]);

  // ==========================================================================
  // TAB 2 STATE: Dynamic Branch Predictor Arena (Always-NT vs 1-Bit vs 2-Bit)
  // ==========================================================================
  const [branchPattern, setBranchPattern] = useState<('T' | 'N')[]>([
    'T', 'T', 'T', 'T', 'N',
    'T', 'T', 'T', 'T', 'N',
    'T', 'T', 'T', 'T', 'N',
  ]);
  const [penaltyPerMispredict, setPenaltyPerMispredict] = useState<number>(3);

  const branchComparison = useMemo(() => {
    let oneBitState: 'T' | 'N' = 'T'; // Start predicting Taken (typical loop steady state)
    let twoBitState: TwoBitState = 3; // Start at 11: Strongly Taken (ST)

    let alwaysNtCorrect = 0;
    let oneBitCorrect = 0;
    let twoBitCorrect = 0;

    const trace = branchPattern.map((actual, idx) => {
      // 1. Always Not-Taken
      const predNT: 'T' | 'N' = 'N';
      const hitNT = predNT === actual;
      if (hitNT) alwaysNtCorrect++;

      // 2. 1-Bit Predictor
      const pred1B = oneBitState;
      const hit1B = pred1B === actual;
      if (hit1B) oneBitCorrect++;
      oneBitState = actual; // Flips immediately on a single misprediction!

      // 3. 2-Bit Saturating Counter
      const stateBefore2B = twoBitState;
      const pred2B: 'T' | 'N' = twoBitState >= 2 ? 'T' : 'N';
      const hit2B = pred2B === actual;
      if (hit2B) twoBitCorrect++;
      if (actual === 'T') {
        twoBitState = Math.min(3, twoBitState + 1) as TwoBitState;
      } else {
        twoBitState = Math.max(0, twoBitState - 1) as TwoBitState;
      }

      return {
        step: idx + 1,
        actual,
        predNT,
        hitNT,
        pred1B,
        hit1B,
        pred2B,
        hit2B,
        stateBefore2B,
        stateAfter2B: twoBitState,
      };
    });

    const total = branchPattern.length || 1;
    return {
      trace,
      finalTwoBitState: twoBitState,
      alwaysNtAcc: (alwaysNtCorrect / total) * 100,
      oneBitAcc: (oneBitCorrect / total) * 100,
      twoBitAcc: (twoBitCorrect / total) * 100,
      alwaysNtMispredicts: total - alwaysNtCorrect,
      oneBitMispredicts: total - oneBitCorrect,
      twoBitMispredicts: total - twoBitCorrect,
    };
  }, [branchPattern]);

  // Notify AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'pipeline_diagram') {
      onStateChange(
        `5-Stage RISC-V Pipeline Lab: stream=${streamPreset}, forwarding=${
          forwardingOn ? 'ON' : 'OFF'
        }, compilerReorder=${compilerReordered ? 'ON' : 'OFF'}, cycles=${
          schedule.totalCycles
        }, effectiveCPI=${effectiveCpi.toFixed(2)}`
      );
    } else {
      onStateChange(
        `Branch Predictor Arena: pattern=${branchPattern.join('')}, 1-Bit Accuracy=${branchComparison.oneBitAcc.toFixed(
          1
        )}% vs 2-Bit Saturating Accuracy=${branchComparison.twoBitAcc.toFixed(1)}%`
      );
    }
  }, [
    activeTab,
    streamPreset,
    forwardingOn,
    compilerReordered,
    schedule,
    effectiveCpi,
    branchPattern,
    branchComparison,
    onStateChange,
  ]);

  const getCellBadgeStyle = (cell: StageCell) => {
    switch (cell) {
      case 'IF':
        return 'bg-sky-500/20 text-sky-300 border-sky-500/40';
      case 'ID':
        return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40';
      case 'EX':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'MEM':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'WB':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'STALL':
        return 'bg-rose-500/30 text-rose-200 border-rose-400 font-bold animate-pulse';
      case 'FLUSH':
        return 'bg-rose-600/35 text-rose-200 border-rose-500 font-bold line-through';
      default:
        return 'bg-slate-950/40 text-slate-700 border-slate-900';
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="text-xs font-mono text-sky-400 font-semibold">
            INTERACTIVE WORKBENCH · 5-STAGE RISC-V PIPELINE, FORWARDING & BRANCH PREDICTION
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            IF/ID/EX/MEM/WB Hazard Space-Time Diagram & 2-Bit Saturating Branch Predictor Arena
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('pipeline_diagram')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              activeTab === 'pipeline_diagram'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Tab 1: 5-Stage Pipeline Space-Time Diagram</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('branch_predictor')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              activeTab === 'branch_predictor'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            <span>Tab 2: 1-Bit vs. 2-Bit Dynamic Branch Predictor</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHints((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
              showHints
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{showHints ? 'Hide Lab Hints' : 'Show Lab Hints'}</span>
          </button>
        </div>
      </div>

      {/* ====================================================================
          TAB 1: 5-STAGE PIPELINE SPACE-TIME DIAGRAM
         ==================================================================== */}
      {activeTab === 'pipeline_diagram' && (
        <div className="space-y-5">
          {/* Instruction Stream Presets & Forwarding / Reordering Toggles */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/70 p-3.5 rounded-xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'clean_stream', label: '1. Clean Stream (0 Hazards)' },
                  { id: 'alu_raw_hazard', label: '2. ALU-to-ALU RAW Hazard' },
                  { id: 'load_use_hazard', label: '3. Load-Use Hazard (lw → add)' },
                  { id: 'control_flush', label: '4. Control Hazard (beq Flush)' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setStreamPreset(p.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    streamPreset === p.id
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setForwardingOn((p) => !p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  forwardingOn
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-rose-500/20 border-rose-400 text-rose-300'
                }`}
              >
                Data Forwarding: {forwardingOn ? 'ON (EX/MEM & MEM/WB Bypass)' : 'OFF (Stall Until WB)'}
              </button>

              {streamPreset === 'load_use_hazard' && (
                <button
                  type="button"
                  onClick={() => setCompilerReordered((p) => !p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    compilerReordered
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-slate-950 border-slate-700 text-slate-300'
                  }`}
                >
                  Compiler Reordering: {compilerReordered ? 'APPLIED (0 Bubbles!)' : 'OFF (1 Stall Bubble)'}
                </button>
              )}
            </div>
          </div>

          {/* Cycle Step Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/50 p-3.5 rounded-xl border border-slate-800 text-xs font-mono">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsAutoPlaying(false);
                  setActiveCycle(1);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to C1</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveCycle((prev) => (prev < schedule.totalCycles ? prev + 1 : 1))
                }
                className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold"
              >
                Step Cycle (+1) →
              </button>

              <button
                type="button"
                onClick={() => {
                  if (activeCycle >= schedule.totalCycles) setActiveCycle(1);
                  setIsAutoPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-sky-500 text-slate-950 font-semibold"
              >
                {isAutoPlaying ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>{isAutoPlaying ? 'Pause' : 'Auto-Step Cycles'}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <span className="text-sky-400">
                Active Clock Cycle: C{activeCycle} / C{schedule.totalCycles}
              </span>
              <span className="text-emerald-400">
                Retired Instructions: {schedule.retiredCount}
              </span>
              <span className="text-rose-400">
                Stall/Flush Cycles: {schedule.stallFlushCycles}
              </span>
              <span className="px-2.5 py-1 rounded bg-amber-500/15 border border-amber-500/40 text-amber-300 font-bold">
                Effective CPI = {effectiveCpi.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Pipeline Gantt Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
            <table className="w-full text-left border-collapse font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/90 text-slate-400">
                  <th className="py-2.5 px-3">RISC-V Instruction</th>
                  {Array.from({ length: schedule.totalCycles }, (_, idx) => {
                    const cNum = idx + 1;
                    const isHighlighted = cNum === activeCycle;
                    return (
                      <th
                        key={cNum}
                        className={`py-2.5 px-2 text-center w-14 ${
                          isHighlighted ? 'text-sky-300 bg-sky-500/15 font-bold' : ''
                        }`}
                      >
                        C{cNum}
                      </th>
                    );
                  })}
                  <th className="py-2.5 px-3">Forwarding / Hazard Diagnostic</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {schedule.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className={
                      row.isFlushedSpeculative ? 'bg-rose-950/20' : 'hover:bg-slate-900/40'
                    }
                  >
                    <td className="py-2.5 px-3 font-semibold text-slate-100 whitespace-nowrap">
                      {row.asm}
                      {showHints && (row.rd || row.rs1) && (
                        <div className="text-[10px] text-slate-500 font-normal">
                          {row.rd ? `writes ${row.rd} ` : ''}
                          {row.rs1 ? `| reads ${row.rs1}${row.rs2 ? `, ${row.rs2}` : ''}` : ''}
                        </div>
                      )}
                    </td>

                    {Array.from({ length: schedule.totalCycles }, (_, cIdx) => {
                      const cell = row.cells[cIdx] || '';
                      const isVisible = cIdx + 1 <= activeCycle;
                      return (
                        <td
                          key={cIdx}
                          className={`p-1.5 text-center ${
                            cIdx + 1 === activeCycle ? 'bg-sky-500/5' : ''
                          }`}
                        >
                          {isVisible && cell ? (
                            <div
                              className={`py-1 px-1.5 rounded border text-[11px] ${getCellBadgeStyle(
                                cell
                              )}`}
                            >
                              {cell}
                            </div>
                          ) : (
                            <span className="text-slate-800">·</span>
                          )}
                        </td>
                      );
                    })}

                    <td className="py-2.5 px-3 text-[11px]">
                      {row.forwardingNote ? (
                        <span
                          className={
                            row.forwardingNote.includes('STALL')
                              ? 'text-rose-400 font-semibold'
                              : 'text-emerald-400 font-semibold'
                          }
                        >
                          {row.forwardingNote}
                        </span>
                      ) : row.isFlushedSpeculative ? (
                        <span className="text-rose-400">
                          Squashed by EX branch resolution (NOP bubble)
                        </span>
                      ) : (
                        <span className="text-slate-500">No hazard</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: DYNAMIC BRANCH PREDICTOR ARENA (1-BIT VS 2-BIT SATURATING)
         ==================================================================== */}
      {activeTab === 'branch_predictor' && (
        <div className="space-y-5">
          {/* Branch Pattern Presets & Clickable T/N Sequence */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-900/70 p-4 rounded-xl border border-slate-800">
            <div className="lg:col-span-6 space-y-2">
              <div className="text-xs font-mono text-slate-400">
                1. SELECT LOOP BRANCH OUTCOME PATTERN PRESET:
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setBranchPattern([
                      'T', 'T', 'T', 'T', 'N',
                      'T', 'T', 'T', 'T', 'N',
                      'T', 'T', 'T', 'T', 'N',
                    ])
                  }
                  className="px-2.5 py-1.5 rounded bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-xs font-medium"
                >
                  Nested 5-Iter Loop (TTTTN × 3)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setBranchPattern([
                      'T', 'N', 'T', 'N', 'T',
                      'N', 'T', 'N', 'T', 'N',
                    ])
                  }
                  className="px-2.5 py-1.5 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-medium"
                >
                  Alternating Checkerboard (TNTNTN...)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setBranchPattern([
                      'T', 'T', 'T', 'T', 'T', 'T', 'N', 'T',
                      'T', 'T', 'T', 'T', 'T', 'T', 'N', 'T',
                    ])
                  }
                  className="px-2.5 py-1.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-medium"
                >
                  Rare Anomaly Inside Loop (TTTTTTNT × 2)
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">
                  2. CLICK ANY OUTCOME TO FLIP T (Taken) ↔ N (Not-Taken):
                </span>
                <select
                  value={penaltyPerMispredict}
                  onChange={(e) => setPenaltyPerMispredict(parseInt(e.target.value, 10))}
                  className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-slate-200 text-xs"
                >
                  <option value={2}>2-Cycle Flush (5-Stage RISC-V)</option>
                  <option value={3}>3-Cycle Flush</option>
                  <option value={15}>15-Cycle Flush (Modern Superscalar CPU)</option>
                </select>
              </div>
              <div className="flex flex-wrap gap-1">
                {branchPattern.map((b, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() =>
                      setBranchPattern((prev) =>
                        prev.map((v, i) => (i === idx ? (v === 'T' ? 'N' : 'T') : v))
                      )
                    }
                    className={`w-7 h-7 rounded font-mono text-xs font-bold border ${
                      b === 'T'
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                        : 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4-State 2-Bit Saturating Counter FSM Visualizer */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
            <div className="text-xs font-mono text-sky-400 font-semibold">
              2-BIT SATURATING COUNTER FINITE STATE MACHINE (Requires 2 Consecutive Wrong Outcomes to Flip Prediction!)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {([0, 1, 2, 3] as TwoBitState[]).map((st) => {
                const isFinal = branchComparison.finalTwoBitState === st;
                const predictsTaken = st >= 2;
                return (
                  <div
                    key={st}
                    className={`p-3 rounded-xl border font-mono text-xs space-y-1 ${
                      isFinal
                        ? 'bg-sky-500/20 border-sky-400 text-slate-100 shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    <div className="font-bold text-slate-100">{TWO_BIT_LABELS[st]}</div>
                    <div
                      className={
                        predictsTaken ? 'text-emerald-400 text-[11px]' : 'text-amber-400 text-[11px]'
                      }
                    >
                      Predicts: {predictsTaken ? 'TAKEN (T)' : 'NOT-TAKEN (N)'}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Side-by-Side Predictor Scoreboard */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <div className="text-slate-400">1. Static Always Not-Taken</div>
              <div className="text-xl font-bold text-rose-400">
                {branchComparison.alwaysNtAcc.toFixed(1)}% Accuracy
              </div>
              <div className="text-slate-300">
                Mispredictions: {branchComparison.alwaysNtMispredicts} (
                {branchComparison.alwaysNtMispredicts * penaltyPerMispredict} Penalty Cycles)
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <div className="text-slate-400">2. Dynamic 1-Bit Predictor (Flips on 1 Miss)</div>
              <div className="text-xl font-bold text-amber-300">
                {branchComparison.oneBitAcc.toFixed(1)}% Accuracy
              </div>
              <div className="text-slate-300">
                Mispredictions: {branchComparison.oneBitMispredicts} (
                {branchComparison.oneBitMispredicts * penaltyPerMispredict} Penalty Cycles)
              </div>
              <div className="text-[11px] text-slate-400">
                Misses TWICE per inner loop exit (on loop exit N and loop re-entry T)!
              </div>
            </div>

            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/40 space-y-1.5">
              <div className="text-emerald-300 font-semibold">
                3. Dynamic 2-Bit Saturating Counter
              </div>
              <div className="text-xl font-bold text-emerald-400">
                {branchComparison.twoBitAcc.toFixed(1)}% Accuracy
              </div>
              <div className="text-slate-200">
                Mispredictions: {branchComparison.twoBitMispredicts} (
                {branchComparison.twoBitMispredicts * penaltyPerMispredict} Penalty Cycles)
              </div>
              <div className="text-[11px] text-emerald-300/90">
                Misses only ONCE per loop exit (ST → WT stays Taken on re-entry)!
              </div>
            </div>
          </div>

          {/* Step-by-Step Trace Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950">
            <table className="w-full text-center font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900 text-slate-400">
                  <th className="py-2 px-3 text-left">Metric</th>
                  {branchComparison.trace.map((t) => (
                    <th key={t.step} className="py-2 px-2">
                      #{t.step}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                <tr>
                  <td className="py-2 px-3 text-left text-slate-300 font-semibold">
                    Actual Outcome
                  </td>
                  {branchComparison.trace.map((t) => (
                    <td key={t.step} className="py-2 px-2 font-bold text-slate-100">
                      {t.actual}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-3 text-left text-amber-300">
                    1-Bit Prediction
                  </td>
                  {branchComparison.trace.map((t) => (
                    <td
                      key={t.step}
                      className={`py-2 px-2 ${
                        t.hit1B ? 'text-emerald-400' : 'text-rose-400 font-bold bg-rose-500/10'
                      }`}
                    >
                      {t.pred1B} {t.hit1B ? '✓' : '✗'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-3 text-left text-emerald-300">
                    2-Bit Prediction
                  </td>
                  {branchComparison.trace.map((t) => (
                    <td
                      key={t.step}
                      className={`py-2 px-2 ${
                        t.hit2B ? 'text-emerald-400' : 'text-rose-400 font-bold bg-rose-500/10'
                      }`}
                    >
                      {t.pred2B} {t.hit2B ? '✓' : '✗'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Hint Drawer */}
      {showHints && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono text-amber-300 font-semibold">
            <Sparkles className="w-4 h-4" />
            <span>CHAPTER 28 PIPELINE HAZARDS, FORWARDING & BRANCH PREDICTION CHEAT SHEET</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-200">
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-amber-300">
                1. The 4 Pipeline Latch Registers
              </div>
              <p className="text-slate-300">
                Clocked inter-stage latches IF/ID, ID/EX, EX/MEM, and MEM/WB isolate the 5 stages.
                The pipelined clock period is determined by the slowest stage: T_pipe = max(t_stage)
                + t_latch.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-sky-300">
                2. ALU Forwarding vs. Load-Use Stall
              </div>
              <p className="text-slate-300">
                ALU-to-ALU RAW hazards have 0 stalls when EX/MEM → EX forwarding is active. A
                Load-Use hazard (lw followed immediately by an ALU use of that register) requires 1
                mandatory stall bubble unless the compiler reorders an independent instruction in
                between.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-emerald-300">
                3. Effective CPI & 2-Bit Predictors
              </div>
              <MathBlock latex="\text{CPI}_{\text{eff}} = 1 + \text{Stalls}_{\text{data}} + f_{\text{branch}} \times r_{\text{miss}} \times P_{\text{flush}}" />
              <p className="text-slate-300">
                A 1-bit predictor mispredicts twice per loop execution (on exit and re-entry); a
                2-bit saturating counter mispredicts only once on exit!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
