import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Layers,
  Cpu,
  Compass,
  Code2,
  Terminal,
  Binary,
  Zap,
  HelpCircle,
  AlertTriangle,
  CheckCircle2,
  Activity,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface CoreForgeCapstoneLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type WorkloadPreset =
  | 'cube_lambert'
  | 'davinci_color_blur'
  | 'fft_spectral_kernel'
  | 'ai_tensor_gemm';

type OptLevel = 'O0' | 'O2' | 'O3_AVX2_GPU';
type MemoryTraversal = 'row_major_tiled' | 'col_major_strided';
type ExecutionTarget = 'scalar_cpu' | 'simd_avx2' | 'gpu_simt_tensor';

function floatToIEEE754Bits(val: number): {
  hex: string;
  sign: string;
  exponent: string;
  mantissa: string;
} {
  const buf = new ArrayBuffer(4);
  const view = new DataView(buf);
  view.setFloat32(0, val, false);
  const uint = view.getUint32(0, false);
  const bin = uint.toString(2).padStart(32, '0');
  const hex = '0x' + uint.toString(16).toUpperCase().padStart(8, '0');
  return {
    hex,
    sign: bin.slice(0, 1),
    exponent: bin.slice(1, 9),
    mantissa: bin.slice(9, 32),
  };
}

export const CoreForgeCapstoneLab: React.FC<CoreForgeCapstoneLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [workload, setWorkload] = useState<WorkloadPreset>('cube_lambert');
  const [paramSlider, setParamSlider] = useState<number>(45); // Angle / Blur Radius / Cutoff / Matrix Dim
  const [branchlessClamp, setBranchlessClamp] = useState<boolean>(true);
  const [optLevel, setOptLevel] = useState<OptLevel>('O3_AVX2_GPU');
  const [memoryOrder, setMemoryOrder] = useState<MemoryTraversal>('row_major_tiled');
  const [execTarget, setExecTarget] = useState<ExecutionTarget>('simd_avx2');
  const [showHints, setShowHints] = useState<boolean>(false);
  const [animTime, setAnimTime] = useState<number>(0);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHints(externalHintToggle);
    }
  }, [externalHintToggle]);

  // 60 FPS Preview Canvas animation loop
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setAnimTime((t) => (t + dt) % 1000);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Compute live 6-layer cross-stack telemetry
  const stackMetrics = useMemo(() => {
    // Base cache & TLB hit rates from memory traversal
    const l1HitRate = memoryOrder === 'row_major_tiled' ? 98.6 : 14.2;
    const tlbHitRate = memoryOrder === 'row_major_tiled' ? 99.8 : 42.5;

    // Warp / branch efficiency from branchless vs branchy
    const branchEfficiency = branchlessClamp ? 100.0 : 53.4;

    // CPI calculation
    let baseCpi = optLevel === 'O0' ? 2.4 : optLevel === 'O2' ? 1.15 : 0.65;
    if (memoryOrder === 'col_major_strided') {
      baseCpi += 4.8; // L1 + TLB miss stall penalty
    }
    if (!branchlessClamp) {
      baseCpi += 0.95; // Branch misprediction pipeline flush / SIMT divergence
    }

    // Parallel lanes throughput multiplier
    const laneFactor =
      execTarget === 'scalar_cpu' ? 1 : execTarget === 'simd_avx2' ? 8 : 64;

    const frameTimeMs = Number(
      Math.max(0.8, (baseCpi * 24.0) / Math.pow(laneFactor, 0.55)).toFixed(2)
    );
    const effectiveFps = Math.min(240, Math.round(1000 / frameTimeMs));

    // Sample live scalar output value entering Layer 6 IEEE-754 ALU
    const theta = (paramSlider * Math.PI) / 180;
    const sampleFloat =
      workload === 'cube_lambert'
        ? Math.max(0, Math.cos(theta) * 0.85 + 0.15)
        : workload === 'davinci_color_blur'
        ? 0.2126 * (paramSlider / 90) + 0.7152 * 0.65
        : workload === 'fft_spectral_kernel'
        ? Math.cos(theta) * Math.exp(-0.01 * paramSlider)
        : 1.25 * Math.sin(theta) + 0.5;

    const ieee = floatToIEEE754Bits(sampleFloat);

    return {
      l1HitRate,
      tlbHitRate,
      branchEfficiency,
      cpi: baseCpi.toFixed(2),
      laneFactor,
      frameTimeMs,
      effectiveFps,
      sampleFloat,
      ieee,
    };
  }, [workload, paramSlider, branchlessClamp, optLevel, memoryOrder, execTarget]);

  useEffect(() => {
    onStateChange?.(
      `CoreForgeCapstoneLab workload=${workload} opt=${optLevel} mem=${memoryOrder} target=${execTarget} branchless=${branchlessClamp} fps=${stackMetrics.effectiveFps}`
    );
  }, [workload, optLevel, memoryOrder, execTarget, branchlessClamp, stackMetrics.effectiveFps, onStateChange]);

  // Render Live 60 FPS Miniature VFX / 3D / DSP / Tensor Render Preview Canvas
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.fillStyle = '#050811';
    ctx.fillRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H / 2;
    const angle = (paramSlider * Math.PI) / 180 + animTime * 0.7;

    if (workload === 'cube_lambert') {
      // 3D Rotating Perspective Cube + Lambertian Dot-Product Lighting
      const vertices = [
        [-1, -1, -1],
        [1, -1, -1],
        [1, 1, -1],
        [-1, 1, -1],
        [-1, -1, 1],
        [1, -1, 1],
        [1, 1, 1],
        [-1, 1, 1],
      ];
      const cosY = Math.cos(angle);
      const sinY = Math.sin(angle);
      const cosX = Math.cos(0.45);
      const sinX = Math.sin(0.45);

      const projected = vertices.map(([x, y, z]) => {
        const rx = x * cosY - z * sinY;
        const rz = x * sinY + z * cosY;
        const ry = y * cosX - rz * sinX;
        const rz2 = y * sinX + rz * cosX + 3.6;
        const invW = 145 / rz2;
        return { x: cx + rx * invW, y: cy - ry * invW, z: rz2 };
      });

      const faces = [
        { idx: [0, 1, 2, 3], normal: [0, 0, -1] },
        { idx: [4, 5, 6, 7], normal: [0, 0, 1] },
        { idx: [0, 1, 5, 4], normal: [0, -1, 0] },
        { idx: [2, 3, 7, 6], normal: [0, 1, 0] },
        { idx: [0, 3, 7, 4], normal: [-1, 0, 0] },
        { idx: [1, 2, 6, 5], normal: [1, 0, 0] },
      ];

      faces.forEach((f) => {
        const [nx, ny, nz] = f.normal;
        const rnx = nx * cosY - nz * sinY;
        const rnz = nx * sinY + nz * cosY;
        const lambert = Math.max(0.15, rnx * 0.55 + ny * 0.5 + rnz * -0.65);
        const rCol = Math.round(34 * lambert);
        const gCol = Math.round(211 * lambert);
        const bCol = Math.round(238 * lambert);

        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, 0.28)`;
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        f.idx.forEach((vi, i) => {
          const p = projected[vi];
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    } else if (workload === 'davinci_color_blur') {
      // DaVinci 3x3 Color Matrix + Separable Blur Tile Visualization
      const cols = 12;
      const rows = 7;
      const cellW = (W - 40) / cols;
      const cellH = (H - 40) / rows;
      const activeTile = Math.floor((animTime * 8) % (cols * rows));

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const linearIdx =
            memoryOrder === 'row_major_tiled' ? r * cols + c : c * rows + r;
          const isCurrent = linearIdx === activeTile;
          const hueShift = (c / cols) * 180 + paramSlider;
          ctx.fillStyle = isCurrent
            ? '#fbbf24'
            : `hsl(${hueShift}, 75%, ${35 + (r / rows) * 25}%)`;
          ctx.fillRect(
            20 + c * cellW + 1.5,
            20 + r * cellH + 1.5,
            cellW - 3,
            cellH - 3
          );
        }
      }
    } else if (workload === 'fft_spectral_kernel') {
      // Real-Time Audio/Image FFT Filter Kernel Spectrum
      const bars = 28;
      const barW = (W - 40) / bars;
      for (let k = 0; k < bars; k++) {
        const pass = k <= Math.max(3, Math.round((paramSlider / 90) * bars));
        const mag =
          Math.abs(Math.sin(k * 0.35 - animTime * 2)) *
          Math.exp(-k * 0.04) *
          (H - 55);
        ctx.fillStyle = pass ? '#10b981' : 'rgba(244, 63, 94, 0.3)';
        ctx.fillRect(20 + k * barW + 2, H - 20 - mag, barW - 4, mag);
      }
    } else {
      // AI Matrix-Multiply Tensor Systolic Array (C = ReLU(A * B + bias))
      const dim = 6;
      const cell = 24;
      const startX = cx - (dim * cell) / 2;
      const startY = cy - (dim * cell) / 2;
      const waveIdx = Math.floor(animTime * 6) % (dim * 2);

      for (let r = 0; r < dim; r++) {
        for (let c = 0; c < dim; c++) {
          const active = r + c === waveIdx;
          ctx.fillStyle = active
            ? '#c084fc'
            : 'rgba(168, 85, 247, 0.18)';
          ctx.strokeStyle = active ? '#f0abfc' : '#475569';
          ctx.lineWidth = active ? 2 : 1;
          ctx.fillRect(startX + c * cell, startY + r * cell, cell - 3, cell - 3);
          ctx.strokeRect(startX + c * cell, startY + r * cell, cell - 3, cell - 3);
        }
      }
    }

    // Overlay live FPS & Memory Order badge on canvas
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(10, 10, 215, 24);
    ctx.fillStyle =
      stackMetrics.effectiveFps >= 60 ? '#34d399' : '#fb7185';
    ctx.font = 'bold 11px ui-monospace, monospace';
    ctx.fillText(
      `${stackMetrics.effectiveFps} FPS (${stackMetrics.frameTimeMs} ms) · CPI ${stackMetrics.cpi}`,
      16,
      26
    );
  }, [workload, paramSlider, animTime, memoryOrder, stackMetrics]);

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Header Bar */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100">
              Pixel-to-Transistor Unified 6-Layer Full-Stack Inspector (Ch. 36 Grand Capstone)
            </h3>
            <p className="text-xs text-slate-400">
              Trace a Single 60 FPS Frame Simultaneously Across Visual Math → Linear Algebra → C++20/SSA → Assembly → Cache/OS/GPU → CMOS Silicon Bits
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowHints((s) => !s)}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
            showHints
              ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
              : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-600'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          {showHints ? 'Hide Cross-Layer Causal Callouts' : 'Cross-Layer Hint Toggle'}
        </button>
      </div>

      {/* Cross-Layer Causal Hint Callout Banner */}
      {showHints && (
        <div className="bg-amber-950/30 border-b border-amber-500/30 px-6 py-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <div className="text-amber-300 font-semibold mb-1">
              Causal Chain 1: Stride Trap (Layer 3 → Layer 5)
            </div>
            <p className="text-slate-300 leading-relaxed">
              Switching Memory Traversal to <strong>Column-Major Strided</strong> leaves Layer 1 &amp; Layer 2 math equations 100% unchanged, yet L1 Cache Hit Rate collapses from 98.6% to 14.2%, TLB misses spike, and Frame Time jumps 6–8×!
            </p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <div className="text-cyan-300 font-semibold mb-1">
              Causal Chain 2: Branchless CMOV/MINMAX (Layer 3 → Layer 4 → Layer 5)
            </div>
            <p className="text-slate-300 leading-relaxed">
              Toggling <strong>Branchless Clamping ON</strong> replaces conditional branch jumps (<code className="font-mono">jle/jge</code>) with <code className="font-mono">vminps/vmaxps</code>, eliminating 15-cycle branch mispredict flushes and keeping GPU SIMT Warp Efficiency at 100%.
            </p>
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <div className="text-purple-300 font-semibold mb-1">
              Causal Chain 3: Roofline + SIMD/SIMT Scaling (Layer 2 → Layer 6)
            </div>
            <p className="text-slate-300 leading-relaxed">
              Separable SVD / Cooley-Tukey FFT cuts Layer 2 FLOP complexity at the algorithmic root, while AVX2 (8 lanes) and GPU Tensor Cores (64+ FMA lanes) pack multiple IEEE-754 operations into every clock edge.
            </p>
          </div>
        </div>
      )}

      <div className="p-6 space-y-6">
        {/* Top Row: Live 60 FPS Workload Preview Canvas + Cross-Domain Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Live 60 FPS Render Preview Canvas */}
          <div className="lg:col-span-5 bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                LIVE 60 FPS WORKLOAD VIEWPORT
              </span>
              <span className="text-xs font-mono text-slate-400">
                Sample Float: {stackMetrics.sampleFloat.toFixed(4)}
              </span>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex items-center justify-center">
              <canvas
                ref={previewCanvasRef}
                width={380}
                height={200}
                className="w-full h-auto"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'cube_lambert', label: '1. 3D MVP Cube + Lambert' },
                  { id: 'davinci_color_blur', label: '2. DaVinci 3×3 Color + Blur' },
                  { id: 'fft_spectral_kernel', label: '3. Real-Time FFT Filter' },
                  { id: 'ai_tensor_gemm', label: '4. AI Tensor Matrix GEMM' },
                ] as { id: WorkloadPreset; label: string }[]
              ).map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setWorkload(w.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border text-left transition-all ${
                    workload === w.id
                      ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {w.label}
                </button>
              ))}
            </div>
          </div>

          {/* Right: Math/Visual Controls + Systems/Hardware Controls */}
          <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Track B Math & Visual Controls */}
              <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 space-y-3">
                <div className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>TRACK B: VISUAL MATH &amp; ALGORITHM CONTROLS</span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-300">
                      Angle / Radius / Cutoff Parameter:
                    </span>
                    <span className="font-mono font-bold text-amber-300">{paramSlider}°</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="85"
                    step="1"
                    value={paramSlider}
                    onChange={(e) => setParamSlider(parseInt(e.target.value, 10))}
                    className="w-full accent-amber-400"
                  />
                </div>

                <div className="space-y-1.5 text-xs">
                  <span className="text-slate-400 block">Pixel / Shader Clamp Strategy:</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setBranchlessClamp(true)}
                      className={`px-2.5 py-1.5 rounded-lg font-semibold border ${
                        branchlessClamp
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      Branchless (CMOV/MIN)
                    </button>
                    <button
                      type="button"
                      onClick={() => setBranchlessClamp(false)}
                      className={`px-2.5 py-1.5 rounded-lg font-semibold border ${
                        !branchlessClamp
                          ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      Branchy (if/else jump)
                    </button>
                  </div>
                </div>
              </div>

              {/* Track A Systems & Hardware Controls */}
              <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 space-y-3">
                <div className="text-xs font-mono font-bold text-sky-400 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>TRACK A: COMPILER, CACHE &amp; SILICON CONTROLS</span>
                </div>

                <div className="space-y-1 text-xs">
                  <span className="text-slate-400 block">Compiler Optimization Flag:</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'O0', label: '-O0 Debug' },
                        { id: 'O2', label: '-O2 SSA' },
                        { id: 'O3_AVX2_GPU', label: '-O3 Vector' },
                      ] as { id: OptLevel; label: string }[]
                    ).map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => setOptLevel(o.id)}
                        className={`px-2 py-1 rounded-lg font-mono font-semibold border ${
                          optLevel === o.id
                            ? 'bg-sky-500/20 border-sky-500/50 text-sky-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <span className="text-slate-400 block">Memory Traversal Order:</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setMemoryOrder('row_major_tiled')}
                      className={`px-2 py-1 rounded-lg font-semibold border ${
                        memoryOrder === 'row_major_tiled'
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      Row-Major Tiled
                    </button>
                    <button
                      type="button"
                      onClick={() => setMemoryOrder('col_major_strided')}
                      className={`px-2 py-1 rounded-lg font-semibold border ${
                        memoryOrder === 'col_major_strided'
                          ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      Col-Major Strided
                    </button>
                  </div>
                </div>

                <div className="space-y-1 text-xs">
                  <span className="text-slate-400 block">Hardware Execution Target:</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'scalar_cpu', label: 'Scalar CPU' },
                        { id: 'simd_avx2', label: 'AVX2 (8-Lane)' },
                        { id: 'gpu_simt_tensor', label: 'GPU Tensor' },
                      ] as { id: ExecutionTarget; label: string }[]
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setExecTarget(t.id)}
                        className={`px-2 py-1 rounded-lg font-semibold border ${
                          execTarget === t.id
                            ? 'bg-purple-500/20 border-purple-500/50 text-purple-200'
                            : 'bg-slate-900 border-slate-800 text-slate-400'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Summary Diagnostic Strip */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                {memoryOrder === 'col_major_strided' || !branchlessClamp ? (
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                )}
                <span className="text-slate-200 font-semibold">
                  Active Bottleneck Diagnosis:{' '}
                  {memoryOrder === 'col_major_strided'
                    ? 'MEMORY-BOUND (Cache Line + 4KB Page Stride Thrashing)'
                    : !branchlessClamp
                    ? 'CONTROL-BOUND (Branch Misprediction & GPU SIMT Warp Divergence)'
                    : 'COMPUTE-OPTIMAL (Unit-Stride Cache Coalesced + Branchless Vector FMA)'}
                </span>
              </div>
              <span className="font-mono text-emerald-300 font-bold">
                Parallel Lanes: {stackMetrics.laneFactor}× FMA/clk
              </span>
            </div>
          </div>
        </div>

        {/* Synchronized 6-Layer Vertical Stack Inspector */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Layer 1: Visual Math & Physics */}
          <div className="bg-slate-900/75 border border-amber-500/30 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono text-amber-300">
              <span className="font-bold flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" /> LAYER 1 · VISUAL MATH &amp; PHYSICS
              </span>
              <span>Ch. 5–9, 25–27, 33</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
              {workload === 'cube_lambert' && (
                <MathBlock latex="\vec{p}_{\text{NDC}} = \frac{1}{w_c} M_{\text{MVP}}\vec{p}_m, \quad I = \max(0, \hat{n}\cdot\hat{l})" />
              )}
              {workload === 'davinci_color_blur' && (
                <MathBlock latex="\begin{bmatrix} R' \\ G' \\ B' \end{bmatrix} = M_{3\times 3}\begin{bmatrix} R \\ G \\ B \end{bmatrix}, \quad G_{2D} = \vec{g}_x \vec{g}_y^T" />
              )}
              {workload === 'fft_spectral_kernel' && (
                <MathBlock latex="Y[k] = H[k]\cdot X[k], \quad y[n] = \mathcal{F}^{-1}(Y[k])" />
              )}
              {workload === 'ai_tensor_gemm' && (
                <MathBlock latex="Y = \text{ReLU}(W_{M\times K} X_{K\times N} + \vec{b})" />
              )}
            </div>
            <p className="text-xs text-slate-300 font-mono">
              Active Parameter θ = {paramSlider}° → Output Scalar ={' '}
              <span className="text-amber-300 font-bold">
                {stackMetrics.sampleFloat.toFixed(4)}
              </span>
            </p>
          </div>

          {/* Layer 2: Linear Algebra & Calculus Complexity */}
          <div className="bg-slate-900/75 border border-purple-500/30 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono text-purple-300">
              <span className="font-bold flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" /> LAYER 2 · LINEAR ALGEBRA &amp; COMPLEXITY
              </span>
              <span>Ch. 18–24, 34–35</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono space-y-1.5 text-slate-200">
              <div>
                Decomposition:{' '}
                <span className="text-purple-300">
                  {workload === 'davinci_color_blur'
                    ? 'Rank-1 SVD Separable O(2k) vs O(k²)'
                    : workload === 'fft_spectral_kernel'
                    ? 'Cooley-Tukey Radix-2 O(N log₂ N)'
                    : '4×4 Homogeneous Orthonormal Basis'}
                </span>
              </div>
              <div>
                Arithmetic Intensity:{' '}
                <span className="text-cyan-300">
                  {execTarget === 'gpu_simt_tensor' ? '32.0 FLOPs/Byte (Compute-Bound)' : '4.5 FLOPs/Byte'}
                </span>
              </div>
              <div>
                Subspace Rank: <span className="text-emerald-300">Full Rank (det ≠ 0)</span>
              </div>
            </div>
          </div>

          {/* Layer 3: C++20 & Compiler SSA IR */}
          <div className="bg-slate-900/75 border border-cyan-500/30 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono text-cyan-300">
              <span className="font-bold flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5" /> LAYER 3 · C++20 &amp; COMPILER SSA IR
              </span>
              <span>Ch. 17, 32</span>
            </div>
            <pre className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-[11px] font-mono text-slate-200 overflow-x-auto">
              {memoryOrder === 'row_major_tiled'
                ? `for (int r = 0; r < H; ++r)\n  for (int c = 0; c < W; ++c) // Unit stride +1`
                : `for (int c = 0; c < W; ++c)\n  for (int r = 0; r < H; ++r) // Stride +4096B!`}
              {'\n'}
              {branchlessClamp
                ? `  out[i] = std::clamp(acc, 0.0f, 1.0f); // SSA select`
                : `  if (acc < 0) out[i]=0; else out[i]=acc; // phi branch`}
            </pre>
            <div className="text-[11px] font-mono text-slate-400">
              Active Passes ({optLevel}):{' '}
              <span className="text-cyan-300">
                {optLevel === 'O0'
                  ? 'None (Stack Spill Alloca)'
                  : optLevel === 'O2'
                  ? 'Mem2Reg SSA + Dead-Code Elim + LICM'
                  : 'SSA + Loop Unroll + AVX2 Auto-Vectorizer'}
              </span>
            </div>
          </div>

          {/* Layer 4: ISA Assembly & Machine Code */}
          <div className="bg-slate-900/75 border border-sky-500/30 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono text-sky-300">
              <span className="font-bold flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5" /> LAYER 4 · ISA ASSEMBLY &amp; MACHINE CODE
              </span>
              <span>Ch. 13–16, 30</span>
            </div>
            <pre className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-[11px] font-mono text-sky-200 overflow-x-auto">
              {execTarget === 'scalar_cpu'
                ? `C4E17A10  vmovss xmm0, [rdi + rcx*4]\nC4E279A8  vfmadd213ss xmm0, xmm1, xmm2\n${
                    branchlessClamp
                      ? 'C4E17A5F  vmaxss xmm0, xmm0, xmm3'
                      : '0F861400  jbe .L_clamp_zero_branch'
                  }`
                : `C4E17C10  vmovups ymm0, [rdi + rcx*4] ; 8 floats\nC4E27DA8  vfmadd231ps ymm2, ymm0, ymm1\n${
                    branchlessClamp
                      ? 'C4E17C5F  vmaxps ymm2, ymm2, ymmZero'
                      : 'C5FC50C2  vmovmskps eax, ymm2 ; divergence'
                  }`}
            </pre>
            <div className="text-[11px] font-mono text-slate-400">
              Target ISA:{' '}
              <span className="text-sky-300">
                {execTarget === 'scalar_cpu'
                  ? 'x86-64 / RISC-V Scalar FPU'
                  : execTarget === 'simd_avx2'
                  ? '256-Bit AVX2 YMM (8× FP32 FMA)'
                  : 'GPU 32-Thread SIMT Warp + Tensor MMA'}
              </span>
            </div>
          </div>

          {/* Layer 5: Architecture, Cache, OS & GPU */}
          <div className="bg-slate-900/75 border border-emerald-500/30 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono text-emerald-300">
              <span className="font-bold flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" /> LAYER 5 · PIPELINE, CACHE, OS &amp; GPU
              </span>
              <span>Ch. 12, 28–31</span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-2">
                <div className="text-[10px] text-slate-400">L1 Cache Hit Rate</div>
                <div
                  className={`font-bold ${
                    stackMetrics.l1HitRate > 90 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {stackMetrics.l1HitRate.toFixed(1)}%
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-2">
                <div className="text-[10px] text-slate-400">MMU TLB Hit Rate</div>
                <div
                  className={`font-bold ${
                    stackMetrics.tlbHitRate > 90 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {stackMetrics.tlbHitRate.toFixed(1)}%
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-2">
                <div className="text-[10px] text-slate-400">Pipeline CPI</div>
                <div className="font-bold text-cyan-300">{stackMetrics.cpi} cyc/inst</div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-lg p-2">
                <div className="text-[10px] text-slate-400">Warp / Branch Eff.</div>
                <div
                  className={`font-bold ${
                    stackMetrics.branchEfficiency > 90 ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {stackMetrics.branchEfficiency.toFixed(1)}%
                </div>
              </div>
            </div>
          </div>

          {/* Layer 6: Silicon CMOS Gates & IEEE-754 Bits */}
          <div className="bg-slate-900/75 border border-rose-500/30 rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono text-rose-300">
              <span className="font-bold flex items-center gap-1.5">
                <Binary className="w-3.5 h-3.5" /> LAYER 6 · SILICON GATES &amp; IEEE-754 BITS
              </span>
              <span>Ch. 1–2, 9–11</span>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 font-mono text-[11px] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">32-Bit Word:</span>
                <span className="text-amber-300 font-bold">{stackMetrics.ieee.hex}</span>
              </div>
              <div className="flex items-center gap-1 text-[10px] overflow-x-auto">
                <span
                  className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40"
                  title="Sign Bit (1)"
                >
                  S:{stackMetrics.ieee.sign}
                </span>
                <span
                  className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                  title="Biased Exponent (8)"
                >
                  E:{stackMetrics.ieee.exponent}
                </span>
                <span
                  className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 truncate"
                  title="23-Bit Mantissa"
                >
                  M:{stackMetrics.ieee.mantissa.slice(0, 12)}…
                </span>
              </div>
              <div className="text-[10px] text-slate-400 flex items-center justify-between pt-0.5">
                <span>CMOS FMA Carry-Lookahead Adder</span>
                <span className="text-emerald-400 flex items-center gap-1">
                  <Zap className="w-3 h-3" /> CLK ↑ T_setup OK
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
