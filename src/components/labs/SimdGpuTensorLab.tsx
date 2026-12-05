import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  HelpCircle,
  Cpu,
  Zap,
  Layers,
  Activity,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface SimdGpuTensorLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type WorkloadPreset = 'linear_gain' | 'branchy_threshold';

const PIXEL_LUMA_VALUES = [0.22, 0.78, 0.35, 0.91, 0.14, 0.64, 0.82, 0.41];

const MATRIX_A: number[][] = [
  [1, 2, 1, 3],
  [2, 1, 3, 1],
  [3, 2, 1, 2],
  [1, 3, 2, 1],
];

const MATRIX_B: number[][] = [
  [2, 1, 3, 1],
  [1, 3, 1, 2],
  [3, 1, 2, 1],
  [1, 2, 1, 3],
];

export const SimdGpuTensorLab: React.FC<SimdGpuTensorLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<'simd_warp' | 'systolic_roofline'>('simd_warp');
  const [showHints, setShowHints] = useState<boolean>(false);

  // Tab 1 State: Scalar vs. SIMD vs. SIMT Warp + Amdahl's Law
  const [workload, setWorkload] = useState<WorkloadPreset>('branchy_threshold');
  const [useBranchless, setUseBranchless] = useState<boolean>(false);
  const [warpCycle, setWarpCycle] = useState<number>(1);
  const [isWarpPlaying, setIsWarpPlaying] = useState<boolean>(false);
  const [serialPercent, setSerialPercent] = useState<number>(10); // s in [1..50]%
  const [coreCount, setCoreCount] = useState<number>(64); // N in [1..1024]
  const amdahlCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Tab 2 State: 4x4 Systolic Array Stepper & Roofline Plot
  const [systolicCycle, setSystolicCycle] = useState<number>(6); // 0..10 cycles
  const [isSystolicPlaying, setIsSystolicPlaying] = useState<boolean>(false);
  const [selectedKernel, setSelectedKernel] = useState<'vec_add' | 'conv2d' | 'tiled_gemm'>(
    'tiled_gemm'
  );
  const systolicCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rooflineCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHints(externalHintToggle);
    }
  }, [externalHintToggle]);

  // Amdahl's Law calculation
  const sFrac = serialPercent / 100;
  const amdahlSpeedup = 1 / (sFrac + (1 - sFrac) / coreCount);
  const maxAsymptoticSpeedup = sFrac > 0 ? 1 / sFrac : 1024;

  // Warp execution metrics
  const isDivergent = workload === 'branchy_threshold' && !useBranchless;
  const totalWarpCycles = isDivergent ? 2 : 1;
  const warpUtilization = isDivergent ? 50 : 100;

  // Auto-play for Tab 1 Warp Stepper
  useEffect(() => {
    if (!isWarpPlaying) return;
    const timer = window.setInterval(() => {
      setWarpCycle((prev) => (prev < 8 ? prev + 1 : 1));
    }, 550);
    return () => window.clearInterval(timer);
  }, [isWarpPlaying]);

  // Auto-play for Tab 2 Systolic Array Stepper (cycles 1..10)
  useEffect(() => {
    if (!isSystolicPlaying) return;
    const timer = window.setInterval(() => {
      setSystolicCycle((prev) => {
        if (prev >= 10) {
          setIsSystolicPlaying(false);
          return 10;
        }
        return prev + 1;
      });
    }, 500);
    return () => window.clearInterval(timer);
  }, [isSystolicPlaying]);

  // Compute 4x4 Systolic Array state at `systolicCycle`
  // In a 4x4 weight/output-stationary systolic wavefront:
  // Cell (r, c) receives A[r][k] and B[k][c] at cycle t = r + c + k + 1 (for k = 0..3)
  const systolicState = useMemo(() => {
    const accum: number[][] = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
    const activeK: (number | null)[][] = Array.from({ length: 4 }, () => [
      null,
      null,
      null,
      null,
    ]);
    let totalMacs = 0;

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        for (let k = 0; k < 4; k++) {
          const triggerCycle = r + c + k + 1; // ranges from 1 (r=0,c=0,k=0) to 10 (r=3,c=3,k=3)
          if (systolicCycle >= triggerCycle) {
            accum[r][c] += MATRIX_A[r][k] * MATRIX_B[k][c];
            totalMacs++;
          }
          if (systolicCycle === triggerCycle) {
            activeK[r][c] = k;
          }
        }
      }
    }

    const totalFlops = totalMacs * 2; // 1 multiply + 1 add per MAC
    // A systolic array reads each of the 16 A-elements and 16 B-elements once from SRAM edge = 32 reads total (vs 128 in naive scalar loops)
    const sramReads = Math.min(32, systolicCycle * 4);
    return { accum, activeK, totalMacs, totalFlops, sramReads };
  }, [systolicCycle]);

  // Report state to AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'simd_warp') {
      onStateChange(
        `SimdGpuLab[Tab1]: Workload=${workload}, Branchless=${useBranchless}, WarpUtilization=${warpUtilization}%, WarpPasses=${totalWarpCycles}, Amdahl(s=${serialPercent}%, N=${coreCount} -> Speedup=${amdahlSpeedup.toFixed(2)}x, MaxWall=${maxAsymptoticSpeedup.toFixed(1)}x)`
      );
    } else {
      onStateChange(
        `SimdGpuLab[Tab2]: SystolicCycle=${systolicCycle}/10, ActiveFLOPs=${systolicState.totalFlops}/128, SRAMReads=${systolicState.sramReads}/32, RooflineKernel=${selectedKernel}`
      );
    }
  }, [
    activeTab,
    workload,
    useBranchless,
    warpUtilization,
    totalWarpCycles,
    serialPercent,
    coreCount,
    amdahlSpeedup,
    maxAsymptoticSpeedup,
    systolicCycle,
    systolicState,
    selectedKernel,
    onStateChange,
  ]);

  // Draw Amdahl's Law Canvas on Tab 1
  useEffect(() => {
    if (activeTab !== 'simd_warp') return;
    const canvas = amdahlCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = 720;
    const height = 220;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, width, height);

    const padL = 56;
    const padR = 30;
    const padT = 28;
    const padB = 36;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    // Axes
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    const yMax = Math.max(20, Math.min(100, Math.ceil(maxAsymptoticSpeedup * 1.25)));

    // Asymptotic Wall 1/s dashed line
    const wallY = padT + plotH - (Math.min(maxAsymptoticSpeedup, yMax) / yMax) * plotH;
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, wallY);
    ctx.lineTo(padL + plotW, wallY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#fb7185';
    ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      `Hard Serial Asymptote 1/s = ${maxAsymptoticSpeedup.toFixed(1)}× Max Speedup (s = ${serialPercent}%)`,
      padL + 12,
      Math.max(16, wallY - 6)
    );

    // Plot Amdahl curve S(N) over log2(N) for N in [1..1024]
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let logN = 0; logN <= 10; logN += 0.1) {
      const nVal = Math.pow(2, logN);
      const sp = 1 / (sFrac + (1 - sFrac) / nVal);
      const x = padL + (logN / 10) * plotW;
      const y = padT + plotH - (Math.min(sp, yMax) / yMax) * plotH;
      if (logN === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Current (coreCount, amdahlSpeedup) point
    const currLogN = Math.log2(Math.max(1, coreCount));
    const cx = padL + (currLogN / 10) * plotW;
    const cy = padT + plotH - (Math.min(amdahlSpeedup, yMax) / yMax) * plotH;

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      `N=${coreCount} Cores → S(N)=${amdahlSpeedup.toFixed(2)}×`,
      Math.min(width - 210, Math.max(padL + 6, cx - 60)),
      Math.max(padT + 14, cy - 10)
    );

    // X-axis log labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
    [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024].forEach((nTick, idx) => {
      const tx = padL + (idx / 10) * plotW;
      ctx.fillText(`${nTick}`, tx - 8, padT + plotH + 15);
    });
    ctx.fillText('Parallel Core / ALU Count N (Log2 Scale)', padL + plotW / 2 - 110, height - 5);
  }, [activeTab, serialPercent, coreCount, sFrac, amdahlSpeedup, maxAsymptoticSpeedup]);

  // Draw Tab 2 Canvas 1: 4x4 Systolic Array Wavefront
  useEffect(() => {
    if (activeTab !== 'systolic_roofline') return;
    const canvas = systolicCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = 420;
    const height = 340;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, width, height);

    const gridX = 115;
    const gridY = 82;
    const cellS = 62;

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      `4×4 TENSOR CORE SYSTOLIC ARRAY (Cycle ${systolicCycle}/10)`,
      20,
      22
    );

    // Top labels: Matrix B columns streaming down
    for (let c = 0; c < 4; c++) {
      const x = gridX + c * (cellS + 8);
      ctx.fillStyle = '#a78bfa';
      ctx.font = 'bold 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(`B[:,${c}] ↓`, x + 10, gridY - 26);
      ctx.fillStyle = '#64748b';
      ctx.font = '9px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(
        `[${MATRIX_B.map((row) => row[c]).join(',')}]`,
        x + 4,
        gridY - 12
      );
    }

    // Left labels: Matrix A rows streaming right
    for (let r = 0; r < 4; r++) {
      const y = gridY + r * (cellS + 8);
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(`A[${r},:] →`, 14, y + 24);
      ctx.fillStyle = '#64748b';
      ctx.font = '9px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(`[${MATRIX_A[r].join(',')}]`, 14, y + 38);
    }

    // 4x4 MAC Grid
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const x = gridX + c * (cellS + 8);
        const y = gridY + r * (cellS + 8);
        const kActive = systolicState.activeK[r][c];
        const val = systolicState.accum[r][c];

        if (kActive !== null) {
          ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.2;
        } else if (val > 0) {
          ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 1.4;
        } else {
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 1;
        }

        ctx.fillRect(x, y, cellS, cellS);
        ctx.strokeRect(x, y, cellS, cellS);

        // Cell coordinates
        ctx.fillStyle = '#94a3b8';
        ctx.font = '9px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(`D[${r},${c}]`, x + 6, y + 14);

        // Accumulated FP32 value
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 14px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(`${val}`, x + 18, y + 35);

        // Active MAC product
        if (kActive !== null) {
          const aVal = MATRIX_A[r][kActive];
          const bVal = MATRIX_B[kActive][c];
          ctx.fillStyle = '#fde68a';
          ctx.font = 'bold 9px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.fillText(`+${aVal}×${bVal}`, x + 10, y + 53);
        }
      }
    }
  }, [activeTab, systolicCycle, systolicState]);

  // Draw Tab 2 Canvas 2: Roofline Model (Log-Log Plot)
  useEffect(() => {
    if (activeTab !== 'systolic_roofline') return;
    const canvas = rooflineCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = 420;
    const height = 340;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, width, height);

    const padL = 52;
    const padR = 24;
    const padT = 36;
    const padB = 42;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('GPU ROOFLINE MODEL (Log-Log: AI vs. GFLOP/s)', 20, 22);

    // Axes
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.stroke();

    // Log scale mapping:
    // X: Arithmetic Intensity AI in [0.125 .. 64] FLOP/Byte -> log2(AI) in [-3 .. +6] (span 9)
    // Y: Performance in [16 .. 4096] GFLOP/s -> log2(Perf) in [4 .. 12] (span 8)
    // Peak Memory Bandwidth = 512 GB/s, Peak Compute Roof = 2048 GFLOP/s -> Ridge Point at AI = 2048/512 = 4.0 FLOP/Byte
    const mapX = (ai: number) => {
      const l = Math.log2(ai);
      return padL + ((l - -3) / 9) * plotW;
    };
    const mapY = (gflops: number) => {
      const l = Math.log2(Math.max(16, Math.min(4096, gflops)));
      return padT + plotH - ((l - 4) / 8) * plotH;
    };

    // Shaded Memory-Bound vs Compute-Bound regions
    const ridgeX = mapX(4.0);
    const roofY = mapY(2048);

    ctx.fillStyle = 'rgba(244, 63, 94, 0.08)';
    ctx.fillRect(padL, padT, ridgeX - padL, plotH);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
    ctx.fillRect(ridgeX, padT, padL + plotW - ridgeX, plotH);

    // Ridge vertical line
    ctx.strokeStyle = '#475569';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(ridgeX, roofY);
    ctx.lineTo(ridgeX, padT + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Roofline curve: min(2048, 512 * AI)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(mapX(0.125), mapY(0.125 * 512));
    ctx.lineTo(ridgeX, roofY);
    ctx.lineTo(mapX(64), roofY);
    ctx.stroke();

    // Labels for regions
    ctx.fillStyle = '#fb7185';
    ctx.font = 'bold 10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('MEMORY-BOUND', padL + 10, padT + 20);
    ctx.fillText('(VRAM Bandwidth Wall)', padL + 10, padT + 34);

    ctx.fillStyle = '#34d399';
    ctx.fillText('COMPUTE-BOUND', ridgeX + 12, padT + 20);
    ctx.fillText('(ALU / Tensor Roof)', ridgeX + 12, padT + 34);

    // 3 Kernel Points
    const kernels = [
      {
        id: 'vec_add',
        name: 'Vector Add (AI=0.17)',
        ai: 0.17,
        gflops: 0.17 * 512,
        color: '#f43f5e',
      },
      {
        id: 'conv2d',
        name: '3×3 Conv2D (AI=2.2)',
        ai: 2.2,
        gflops: 2.2 * 512,
        color: '#fbbf24',
      },
      {
        id: 'tiled_gemm',
        name: 'Tiled GEMM / Tensor (AI=16)',
        ai: 16.0,
        gflops: 2048,
        color: '#10b981',
      },
    ] as const;

    kernels.forEach((k) => {
      const kx = mapX(k.ai);
      const ky = mapY(k.gflops);
      const isSel = selectedKernel === k.id;

      ctx.fillStyle = k.color;
      ctx.beginPath();
      ctx.arc(kx, ky, isSel ? 7 : 4.5, 0, Math.PI * 2);
      ctx.fill();

      if (isSel) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.fillStyle = isSel ? '#ffffff' : '#cbd5e1';
      ctx.font = `${isSel ? 'bold ' : ''}10px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.fillText(
        k.name,
        Math.min(width - 155, Math.max(padL + 4, kx - 30)),
        ky + (k.id === 'tiled_gemm' ? 18 : -10)
      );
    });

    // Axis captions
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('Arithmetic Intensity (FLOPs / Byte Transferred)', padL + 45, height - 10);
  }, [activeTab, selectedKernel]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Header & Top Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
            <Zap className="w-4 h-4" />
            <span>INTERACTIVE HARDWARE LAB · CH. 30 SIMD, GPU WARPS & AI TENSOR CORES</span>
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            AVX2 SIMD Lanes, GPU SIMT Warp Divergence, Amdahl’s Law & 4×4 Systolic Tensor Core Lab
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-900 p-1 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('simd_warp')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                activeTab === 'simd_warp'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tab 1: SIMD Lanes, Warp Divergence & Amdahl
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('systolic_roofline')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                activeTab === 'systolic_roofline'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tab 2: 4×4 Tensor Core & GPU Roofline
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowHints((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
              showHints
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{showHints ? 'Hide Formulas & Hints' : 'Hint Overlay'}</span>
          </button>
        </div>
      </div>

      {/* ====================================================================
          TAB 1: SCALAR VS. SIMD (AVX2) & GPU SIMT WARP DIVERGENCE + AMDAHL
         ==================================================================== */}
      {activeTab === 'simd_warp' && (
        <div className="space-y-5">
          {/* Workload Selector & Branchless Predication Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setWorkload('linear_gain');
                  setUseBranchless(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                  workload === 'linear_gain'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-semibold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                1. DaVinci/AE Linear Gain Pass (Uniform 100% Utilization)
              </button>
              <button
                type="button"
                onClick={() => {
                  setWorkload('branchy_threshold');
                  setUseBranchless(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                  workload === 'branchy_threshold'
                    ? 'bg-rose-500/20 border-rose-400 text-rose-300 font-semibold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                2. Branchy Pixel Threshold: if (luma &gt; 0.5) boost() else darken()
              </button>
            </div>

            <div className="flex items-center gap-2">
              {workload === 'branchy_threshold' && (
                <button
                  type="button"
                  onClick={() => setUseBranchless((p) => !p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                    useBranchless
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                      : 'bg-amber-500/20 text-amber-300 border-amber-400/60 hover:bg-amber-500/30'
                  }`}
                >
                  {useBranchless
                    ? '✓ Branchless Blend/Select Active (100% Warp Efficiency!)'
                    : '⚡ Switch to Branchless Blend/Select'}
                </button>
              )}

              <button
                type="button"
                onClick={() => setWarpCycle((prev) => (prev < 8 ? prev + 1 : 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-sky-300 border border-slate-800 text-xs font-mono font-semibold"
              >
                <StepForward className="w-3.5 h-3.5" />
                <span>Step Cycle ({warpCycle}/8)</span>
              </button>
              <button
                type="button"
                onClick={() => setIsWarpPlaying((p) => !p)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-mono font-semibold"
              >
                {isWarpPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isWarpPlaying ? 'Pause' : 'Animate Lanes'}</span>
              </button>
            </div>
          </div>

          {/* 3-Tier Parallelism Comparison Arena */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* 1. Scalar CPU Core */}
            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-slate-200">
                  1. SCALAR SISD (1 Float / Cycle)
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px] font-mono">
                  8 Cycles for 8 Pixels
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Standard scalar loop (`addss` / `mulss`) processes one 32-bit pixel per clock cycle:
              </p>
              <div className="grid grid-cols-8 gap-1.5 pt-1">
                {PIXEL_LUMA_VALUES.map((luma, idx) => {
                  const isCurrent = idx + 1 === warpCycle;
                  const isDone = idx + 1 <= warpCycle;
                  return (
                    <div
                      key={idx}
                      className={`p-2 rounded-lg border text-center font-mono text-[11px] transition-all ${
                        isCurrent
                          ? 'bg-amber-500/30 border-amber-400 text-amber-200 font-bold scale-105'
                          : isDone
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-950 border-slate-800 text-slate-500'
                      }`}
                    >
                      <div>P{idx}</div>
                      <div className="text-[10px] mt-0.5">{luma}</div>
                    </div>
                  );
                })}
              </div>
              <div className="text-[11px] font-mono text-slate-400 pt-1">
                Active element at Cycle #{warpCycle}: <strong className="text-amber-300">Pixel P{warpCycle - 1}</strong>
              </div>
            </div>

            {/* 2. 8-Wide AVX2 SIMD Register (256-Bit YMM) */}
            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-sky-300">
                  2. 8-WIDE AVX2 SIMD (256-Bit YMM)
                </span>
                <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[11px] font-mono font-semibold">
                  1 Cycle (8× Speedup!)
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Single `vfmadd231ps ymm0, ymm1, ymm2` instruction executes all 8 float32 lanes in lockstep:
              </p>
              <div className="grid grid-cols-8 gap-1.5 pt-1">
                {PIXEL_LUMA_VALUES.map((luma, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-lg border bg-sky-500/20 border-sky-400 text-center font-mono text-[11px] text-sky-200 font-semibold"
                  >
                    <div>L{idx}</div>
                    <div className="text-[10px] mt-0.5">{luma}</div>
                  </div>
                ))}
              </div>
              <div className="text-[11px] font-mono text-emerald-400 pt-1">
                ✓ All 256 bits (8 × 32-bit floats) retired in 1 clock cycle!
              </div>
            </div>

            {/* 3. GPU SIMT Warp & Warp Divergence Mask */}
            <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-amber-300">
                  3. GPU SIMT WARP EXECUTION MASK
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold ${
                    isDivergent
                      ? 'bg-rose-500/20 text-rose-300'
                      : 'bg-emerald-500/20 text-emerald-300'
                  }`}
                >
                  {warpUtilization}% Lane Efficiency ({totalWarpCycles} Pass{totalWarpCycles > 1 ? 'es' : ''})
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {isDivergent
                  ? 'WARP DIVERGENCE! Pass 1 masks off luma <= 0.5; Pass 2 masks off luma > 0.5:'
                  : '100% Active Execution Mask: All SIMT threads execute in a single pass!'}
              </p>
              <div className="grid grid-cols-8 gap-1.5 pt-1">
                {PIXEL_LUMA_VALUES.map((luma, idx) => {
                  const isHighBranch = luma > 0.5;
                  const passPhase = warpCycle % 2 === 1 ? 'THEN_PASS' : 'ELSE_PASS';
                  const isActiveLane = !isDivergent
                    ? true
                    : passPhase === 'THEN_PASS'
                    ? isHighBranch
                    : !isHighBranch;
                  return (
                    <div
                      key={idx}
                      className={`p-2 rounded-lg border text-center font-mono text-[11px] transition-all ${
                        isActiveLane
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 font-bold'
                          : 'bg-rose-950/40 border-rose-500/30 text-slate-500 opacity-50'
                      }`}
                    >
                      <div>T{idx}</div>
                      <div className="text-[10px] mt-0.5">{isActiveLane ? 'ON' : 'MASK'}</div>
                    </div>
                  );
                })}
              </div>
              <div className="text-[11px] font-mono text-slate-300 pt-1">
                {isDivergent ? (
                  <span className="text-rose-300">
                    Pass {(warpCycle % 2 === 1 ? 1 : 2)}/2:{' '}
                    {warpCycle % 2 === 1
                      ? 'Executing if-branch (4 lanes stalled)'
                      : 'Executing else-branch (4 lanes stalled)'}
                  </span>
                ) : (
                  <span className="text-emerald-400">
                    ✓ Zero divergence: all 8 SIMT threads active simultaneously!
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Amdahl's Law Speedup Curve & Sliders */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h4 className="text-xs font-mono font-bold text-slate-200">
                  AMDAHL’S LAW SPEEDUP WALL EXPLORER: S(N) = 1 / (s + (1 - s)/N)
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Drag Serial Fraction (s) and Processor Count (N) to see why sequential bottlenecks cap parallel speedup.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="text-sky-300">
                  Current Speedup: <strong>{amdahlSpeedup.toFixed(2)}×</strong>
                </span>
                <span className="text-rose-400">
                  Infinite-Core Wall (1/s): <strong>{maxAsymptoticSpeedup.toFixed(1)}×</strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">SERIAL FRACTION (s)</span>
                  <span className="text-rose-400 font-bold">
                    {serialPercent}% Serial / {100 - serialPercent}% Parallel
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={50}
                  step={1}
                  value={serialPercent}
                  onChange={(e) => setSerialPercent(Number(e.target.value))}
                  className="w-full accent-rose-500"
                />
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">PARALLEL CORES / LANES (N)</span>
                  <span className="text-sky-400 font-bold">{coreCount} Cores</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={1024}
                  step={1}
                  value={coreCount}
                  onChange={(e) => setCoreCount(Number(e.target.value))}
                  className="w-full accent-sky-500"
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden flex justify-center">
              <canvas
                ref={amdahlCanvasRef}
                className="w-full max-w-[720px] h-auto block"
              />
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: 4x4 SYSTOLIC ARRAY TENSOR CORE & GPU ROOFLINE MODEL
         ==================================================================== */}
      {activeTab === 'systolic_roofline' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-slate-400 mr-1">
                Inspect Roofline Kernel:
              </span>
              {(
                [
                  { id: 'vec_add', label: 'Vector Add (AI = 0.17, Memory-Bound)' },
                  { id: 'conv2d', label: '3×3 Conv2D (AI = 2.2, Near Ridge)' },
                  { id: 'tiled_gemm', label: 'Tiled GEMM / Tensor Core (AI = 16, Compute-Bound)' },
                ] as const
              ).map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setSelectedKernel(k.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                    selectedKernel === k.id
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {k.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsSystolicPlaying(false);
                  setSystolicCycle(0);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-mono"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Array</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsSystolicPlaying(false);
                  setSystolicCycle((p) => (p < 10 ? p + 1 : 1));
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-amber-300 border border-slate-800 text-xs font-mono font-semibold"
              >
                <StepForward className="w-3.5 h-3.5" />
                <span>Step Wavefront ({systolicCycle}/10)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (systolicCycle >= 10) setSystolicCycle(0);
                  setIsSystolicPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-mono font-semibold"
              >
                {isSystolicPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Pulse Systolic Array</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Dual Canvas Grid: 4x4 Systolic Array + Log-Log Roofline Model */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex flex-col items-center">
              <canvas
                ref={systolicCanvasRef}
                className="w-full max-w-[420px] h-auto block"
              />
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 flex flex-col items-center">
              <canvas
                ref={rooflineCanvasRef}
                className="w-full max-w-[420px] h-auto block"
              />
            </div>
          </div>

          {/* Live Readout Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">
                SYSTOLIC MAC OPERATIONS
              </div>
              <div className="text-xl font-bold font-mono text-amber-300 mt-0.5">
                {systolicState.totalMacs} / 64 MACs ({systolicState.totalFlops} FLOPs)
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                D = A × B + C in diagonal wavefronts
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">
                SRAM EDGE READS VS. NAIVE
              </div>
              <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5">
                {systolicState.sramReads} Reads (4× Saved!)
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Each A/B value flows across 4 neighbors
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">
                SELECTED KERNEL AI
              </div>
              <div className="text-xl font-bold font-mono text-sky-400 mt-0.5">
                {selectedKernel === 'vec_add'
                  ? '0.17 FLOP/Byte'
                  : selectedKernel === 'conv2d'
                  ? '2.20 FLOP/Byte'
                  : '16.0 FLOP/Byte'}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Ridge Point = 4.0 FLOP/Byte
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">
                BOTTLENECK REGIME
              </div>
              <div
                className={`text-xl font-bold font-mono mt-0.5 ${
                  selectedKernel === 'tiled_gemm' ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {selectedKernel === 'tiled_gemm' ? 'COMPUTE-BOUND' : 'MEMORY-BOUND'}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {selectedKernel === 'tiled_gemm'
                  ? 'Hits 2048 GFLOP/s Tensor Roof'
                  : 'Starved waiting on GDDR/HBM VRAM'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hint Overlay Panel */}
      {showHints && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-amber-200">
          <div>
            <div className="font-mono font-semibold text-amber-300 mb-1">
              1. AMDAHL’S LAW VS. GUSTAFSON’S LAW:
            </div>
            <MathBlock
              latex={`S(N) = \\frac{1}{s + \\frac{1-s}{N}} \\xrightarrow{N\\to\\infty} \\frac{1}{s}`}
            />
            <p className="text-[11px] text-amber-100/90 mt-1">
              Even 10% serial code ($s=0.10$) caps speedup at $10\times$. Moving to 4K/8K frames scales the parallel fraction (Gustafson’s Law).
            </p>
          </div>
          <div>
            <div className="font-mono font-semibold text-amber-300 mb-1">
              2. ARITHMETIC INTENSITY & ROOFLINE:
            </div>
            <MathBlock
              latex={`\\text{AI} = \\frac{\\text{Total FLOPs}}{\\text{DRAM Bytes}}, \\quad P_{\\max} = \\min(P_{\\text{peak}},\\, \\text{BW} \\times \\text{AI})`}
            />
            <p className="text-[11px] text-amber-100/90 mt-1">
              Shared-memory tiling increases AI by B×, shifting matrix multiply from Memory-Bound to Compute-Bound.
            </p>
          </div>
          <div>
            <div className="font-mono font-semibold text-amber-300 mb-1">
              3. GPU MEMORY LATENCY & COALESCING:
            </div>
            <p className="text-[11px] text-amber-100/90">
              • Per-Thread Registers: <strong>~1 cycle</strong>
              <br />• Shared Memory SRAM: <strong>~20 cycles</strong>
              <br />• Global GDDR6/HBM VRAM: <strong>~400+ cycles</strong>
              <br />
              Adjacent threads (`threadIdx.x`) MUST read adjacent floats so the warp hardware coalesces 32 reads into a single 128B DRAM transaction!
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
