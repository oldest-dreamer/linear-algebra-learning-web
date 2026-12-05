import React, { useState, useEffect, useMemo } from 'react';
import {
  Grid,
  Compass,
  SkipForward,
  SkipBack,
  FastForward,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Layers,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface FourSubspacesLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type PresetKey =
  | 'strang_3x4'
  | 'full_col_3x2'
  | 'camera_2x3'
  | 'rank1_grayscale_3x3';

type SubspaceKey = 'row_space' | 'null_space' | 'col_space' | 'left_null_space';

interface RrefStep {
  title: string;
  description: string;
  matrix: number[][];
  rhs: number[];
  E: number[][]; // m x m elimination record so E * A_orig = current matrix
  activePivot: [number, number] | null;
}

function fmt(val: number): string {
  if (Math.abs(val) < 1e-7) return '0';
  if (Math.abs(val - Math.round(val)) < 1e-6) return String(Math.round(val));
  return val.toFixed(2);
}

function fmtVec(v: number[]): string {
  return `[${v.map(fmt).join(', ')}]ᵀ`;
}

function computeRrefAndSubspaces(initA: number[][], initB: number[]) {
  const m = initA.length;
  const n = initA[0].length;

  const M = initA.map((row) => [...row]);
  const d = [...initB];
  const E: number[][] = Array.from({ length: m }, (_, i) =>
    Array.from({ length: m }, (__, j) => (i === j ? 1 : 0))
  );

  const steps: RrefStep[] = [
    {
      title: `Step 0: Initial ${m}×${n} Matrix A and RHS b (E = I_${m})`,
      description:
        'Start Gauss-Jordan elimination from top-left to reduce A → R (Row Reduced Echelon Form) while recording all row operations inside E (so E·A = R).',
      matrix: M.map((r) => [...r]),
      rhs: [...d],
      E: E.map((r) => [...r]),
      activePivot: null,
    },
  ];

  const pivotCols: number[] = [];
  const pivotRowForCol: Record<number, number> = {};
  let curRow = 0;

  for (let col = 0; col < n && curRow < m; col++) {
    // Find row >= curRow with largest magnitude in col
    let bestRow = curRow;
    for (let r = curRow + 1; r < m; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[bestRow][col])) {
        bestRow = r;
      }
    }

    if (Math.abs(M[bestRow][col]) < 1e-7) {
      // No pivot in this column -> Free Column!
      steps.push({
        title: `Column ${col + 1} Has No Pivot → Free Column (x_${col + 1} is a Free Variable)`,
        description: `All available entries in Column ${col + 1} at or below Row ${curRow + 1} are zero. Column ${col + 1} is a Free Column!`,
        matrix: M.map((r) => [...r]),
        rhs: [...d],
        E: E.map((r) => [...r]),
        activePivot: null,
      });
      continue;
    }

    // Swap if needed
    if (bestRow !== curRow) {
      [M[curRow], M[bestRow]] = [M[bestRow], M[curRow]];
      [d[curRow], d[bestRow]] = [d[bestRow], d[curRow]];
      [E[curRow], E[bestRow]] = [E[bestRow], E[curRow]];

      steps.push({
        title: `Swap Row ${curRow + 1} ↔ Row ${bestRow + 1} to Place Pivot in Column ${col + 1}`,
        description: `Brought non-zero pivot ${fmt(M[curRow][col])} into position (${curRow + 1}, ${col + 1}).`,
        matrix: M.map((r) => [...r]),
        rhs: [...d],
        E: E.map((r) => [...r]),
        activePivot: [curRow, col],
      });
    }

    // Normalize pivot to 1
    const pVal = M[curRow][col];
    if (Math.abs(pVal - 1) > 1e-7) {
      for (let c = 0; c < n; c++) M[curRow][c] /= pVal;
      d[curRow] /= pVal;
      for (let c = 0; c < m; c++) E[curRow][c] /= pVal;
    }

    // Eliminate ALL other rows (both above and below!) to produce RREF R
    for (let r = 0; r < m; r++) {
      if (r === curRow) continue;
      const factor = M[r][col];
      if (Math.abs(factor) < 1e-7) continue;
      for (let c = 0; c < n; c++) {
        M[r][c] -= factor * M[curRow][c];
        if (Math.abs(M[r][c]) < 1e-7) M[r][c] = 0;
      }
      d[r] -= factor * d[curRow];
      if (Math.abs(d[r]) < 1e-7) d[r] = 0;
      for (let c = 0; c < m; c++) {
        E[r][c] -= factor * E[curRow][c];
        if (Math.abs(E[r][c]) < 1e-7) E[r][c] = 0;
      }
    }

    pivotCols.push(col);
    pivotRowForCol[col] = curRow;

    steps.push({
      title: `Pivot #${pivotCols.length} Locked at (${curRow + 1}, ${col + 1}) — Cleared Column ${col + 1} Above & Below`,
      description: `Normalized pivot (${curRow + 1}, ${col + 1}) to 1 and zeroed all other entries in Column ${col + 1}.`,
      matrix: M.map((r) => [...r]),
      rhs: [...d],
      E: E.map((r) => [...r]),
      activePivot: [curRow, col],
    });

    curRow++;
  }

  const rank = pivotCols.length;
  const freeCols: number[] = [];
  for (let c = 0; c < n; c++) {
    if (!pivotCols.includes(c)) freeCols.push(c);
  }

  // 1. Column Space C(A) basis: Pivot columns of ORIGINAL A (NOT R!)
  const colSpaceBasis: number[][] = pivotCols.map((cIdx) =>
    initA.map((row) => row[cIdx])
  );

  // 2. Row Space C(A^T) basis: First r non-zero rows of R
  const rowSpaceBasis: number[][] = M.slice(0, rank).map((row) => [...row]);

  // 3. Null Space N(A) basis: Special solutions (one per free column)
  const nullSpaceBasis: number[][] = freeCols.map((freeCol) => {
    const s = Array(n).fill(0);
    s[freeCol] = 1; // Set this free variable to 1, other free variables to 0
    for (const pCol of pivotCols) {
      const pRow = pivotRowForCol[pCol];
      // Since 1 * x_{pCol} + R[pRow][freeCol] * 1 = 0 => x_{pCol} = -R[pRow][freeCol]
      s[pCol] = -M[pRow][freeCol];
    }
    return s;
  });

  // 4. Left Null Space N(A^T) basis: Last (m - r) rows of E (which produce the zero rows of R = E*A)
  const leftNullSpaceBasis: number[][] = E.slice(rank, m).map((row) => [...row]);

  // Check solvability of A x = b (i.e. R x = d): zero rows r..m-1 must have d[row] == 0
  let solvable = true;
  for (let r = rank; r < m; r++) {
    if (Math.abs(d[r]) > 1e-6) {
      solvable = false;
      break;
    }
  }

  // Particular solution x_p (set all free variables = 0, pivot variables = d[pRow])
  let xParticular: number[] | null = null;
  if (solvable) {
    xParticular = Array(n).fill(0);
    for (const pCol of pivotCols) {
      const pRow = pivotRowForCol[pCol];
      xParticular[pCol] = d[pRow];
    }
  }

  return {
    m,
    n,
    rank,
    steps,
    R: M,
    dVec: d,
    E,
    pivotCols,
    freeCols,
    colSpaceBasis,
    rowSpaceBasis,
    nullSpaceBasis,
    leftNullSpaceBasis,
    solvable,
    xParticular,
  };
}

export const FourSubspacesLab: React.FC<FourSubspacesLabProps> = ({
  onStateChange,
  externalHintToggle = false,
}) => {
  const [activeTab, setActiveTab] = useState<'rref_workbench' | 'strang_diagram'>('rref_workbench');
  const [preset, setPreset] = useState<PresetKey>('strang_3x4');
  const [matA, setMatA] = useState<number[][]>([
    [1, 2, 2, 2],
    [2, 4, 6, 8],
    [3, 6, 8, 10],
  ]);
  const [vecB, setVecB] = useState<number[]>([1, 5, 6]);
  const [stepIdx, setStepIdx] = useState<number>(99);
  const [selectedSubspace, setSelectedSubspace] = useState<SubspaceKey>('null_space');
  const [showHint, setShowHint] = useState<boolean>(externalHintToggle);

  useEffect(() => {
    if (externalHintToggle) setShowHint(true);
  }, [externalHintToggle]);

  const applyPreset = (key: PresetKey) => {
    setPreset(key);
    if (key === 'strang_3x4') {
      setMatA([
        [1, 2, 2, 2],
        [2, 4, 6, 8],
        [3, 6, 8, 10],
      ]);
      setVecB([1, 5, 6]);
    } else if (key === 'full_col_3x2') {
      setMatA([
        [1, 2],
        [3, 4],
        [5, 6],
      ]);
      setVecB([3, 7, 11]);
    } else if (key === 'camera_2x3') {
      setMatA([
        [1, 0, -2],
        [0, 1, -3],
      ]);
      setVecB([4, 5]);
    } else if (key === 'rank1_grayscale_3x3') {
      setMatA([
        [1, 2, 1],
        [1, 2, 1],
        [1, 2, 1],
      ]);
      setVecB([4, 4, 4]);
    }
    setStepIdx(99);
  };

  const result = useMemo(() => computeRrefAndSubspaces(matA, vecB), [matA, vecB]);
  const clampedStepIdx = Math.min(stepIdx, result.steps.length - 1);
  const currentStep = result.steps[clampedStepIdx] || result.steps[0];

  useEffect(() => {
    if (!onStateChange) return;
    onStateChange(
      `FourSubspacesLab [Preset=${preset} (${result.m}×${result.n}) | Rank r=${result.rank}] -> dim C(A)=${result.rank}, dim N(A)=${
        result.n - result.rank
      }, dim C(A^T)=${result.rank}, dim N(A^T)=${result.m - result.rank} | Solvable=${
        result.solvable ? 'YES' : 'NO'
      }`
    );
  }, [preset, result, onStateChange]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Header & Top Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
            <Layers className="w-4 h-4" />
            <span>MIT 18.06 CORE THEOREM & RREF (A → R) WORKBENCH</span>
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            Row Reduced Echelon Form (R), Complete Solution (x_p + x_n) &amp; The Four Fundamental Subspaces
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('rref_workbench')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all ${
              activeTab === 'rref_workbench'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Tab 1: RREF (R), Special Solutions & Subspaces</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('strang_diagram')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all ${
              activeTab === 'strang_diagram'
                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Tab 2: Strang’s Big Picture Orthogonality Map</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHint((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
              showHint
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{showHint ? 'Hide Subspace Warnings' : 'Hint: C(A) Trap & -F Sign Flip'}</span>
          </button>
        </div>
      </div>

      {/* Preset Selector Bar (Shared Across Both Tabs) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {[
          {
            id: 'strang_3x4',
            title: '1. Classic MIT 18.06 3×4 (Rank 2)',
            sub: '2 Pivots, 2 Free Vars, 1 Zero Row',
          },
          {
            id: 'full_col_3x2',
            title: '2. Full Column Rank 3×2 (r = n = 2)',
            sub: 'N(A) = {0} (Unique or 0 Solutions)',
          },
          {
            id: 'camera_2x3',
            title: '3. 3D→2D Camera Projection 2×3',
            sub: '1D Null Space Ray Collapses to Pixel',
          },
          {
            id: 'rank1_grayscale_3x3',
            title: '4. Rank-1 Grayscale Collapse 3×3',
            sub: '1D Column Space, 2D Null Space',
          },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => applyPreset(item.id as PresetKey)}
            className={`text-left p-2.5 rounded-xl border transition-all ${
              preset === item.id
                ? 'bg-sky-500/15 border-sky-400 text-slate-100'
                : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:bg-slate-900'
            }`}
          >
            <div className="text-xs font-bold">{item.title}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">{item.sub}</div>
          </button>
        ))}
      </div>

      {/* Rank-Nullity Live Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 font-mono text-xs">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
          <div className="text-[10px] text-slate-400">MATRIX SHAPE (m × n)</div>
          <div className="text-base font-bold text-slate-100 mt-0.5">
            {result.m} × {result.n}
          </div>
          <div className="text-[10px] text-sky-400">Maps ℝ^{result.n} → ℝ^{result.m}</div>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5">
          <div className="text-[10px] text-emerald-300">RANK r (# PIVOTS)</div>
          <div className="text-base font-bold text-emerald-300 mt-0.5">r = {result.rank}</div>
          <div className="text-[10px] text-emerald-200/80">
            dim C(A) = dim C(Aᵀ) = {result.rank}
          </div>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5">
          <div className="text-[10px] text-amber-300">NULLITY n - r (# FREE)</div>
          <div className="text-base font-bold text-amber-300 mt-0.5">
            n - r = {result.n - result.rank}
          </div>
          <div className="text-[10px] text-amber-200/80">
            dim N(A) = {result.n - result.rank} special solns
          </div>
        </div>

        <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-2.5">
          <div className="text-[10px] text-violet-300">LEFT NULLITY m - r</div>
          <div className="text-base font-bold text-violet-300 mt-0.5">
            m - r = {result.m - result.rank}
          </div>
          <div className="text-[10px] text-violet-200/80">
            dim N(Aᵀ) = {result.m - result.rank} zero rows
          </div>
        </div>

        <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 p-2.5">
          <div className="text-[10px] text-sky-300">RANK-NULLITY LAW</div>
          <div className="text-base font-bold text-sky-200 mt-0.5">
            {result.rank} + {result.n - result.rank} = {result.n}
          </div>
          <div className="text-[10px] text-sky-300">r + dim N(A) = n ✓</div>
        </div>
      </div>

      {/* ====================================================================
          TAB 1: STEP-BY-STEP RREF (R), SPECIAL SOLUTIONS & 4 SUBSPACES
         ==================================================================== */}
      {activeTab === 'rref_workbench' && (
        <div className="space-y-4">
          {/* Stepper Bar */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 max-w-2xl">
              <div className="text-xs font-mono font-bold text-sky-400">
                {currentStep.title} (Step {clampedStepIdx} / {result.steps.length - 1})
              </div>
              <p className="text-xs text-slate-300">{currentStep.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setStepIdx((p) => Math.max(0, Math.min(p, result.steps.length - 1) - 1))}
                disabled={clampedStepIdx === 0}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold disabled:opacity-40"
              >
                <SkipBack className="w-3.5 h-3.5" />
                <span>Step Back</span>
              </button>

              <button
                type="button"
                onClick={() => setStepIdx((p) => Math.min(result.steps.length - 1, p + 1))}
                disabled={clampedStepIdx >= result.steps.length - 1}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold disabled:opacity-40"
              >
                <span>Step Forward</span>
                <SkipForward className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setStepIdx(result.steps.length - 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/30"
              >
                <FastForward className="w-3.5 h-3.5" />
                <span>Jump to Final RREF (R)</span>
              </button>

              <button
                type="button"
                onClick={() => setStepIdx(0)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                title="Reset to Step 0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Side-by-Side Editable Original [A | b] vs. Live Reduced [R | d] */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left: Editable Original Matrix [A | b] with Pivot/Free Column Badges */}
            <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-slate-200">
                  ORIGINAL AUGMENTED SYSTEM [A | b] (Editable):
                </span>
                <div className="flex items-center gap-2 text-[10px] font-mono">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    Pivot Col (C(A) Basis!)
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    Free Col
                  </span>
                </div>
              </div>

              {/* Column Headers */}
              <div
                className="grid gap-1.5 font-mono text-[10px] text-center"
                style={{ gridTemplateColumns: `repeat(${result.n + 1}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: result.n }, (_, c) => {
                  const isPivotCol = result.pivotCols.includes(c);
                  return (
                    <div
                      key={c}
                      className={`py-1 rounded border font-bold ${
                        isPivotCol
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                          : 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                      }`}
                    >
                      x_{c + 1} ({isPivotCol ? 'PIVOT' : 'FREE'})
                    </div>
                  );
                })}
                <div className="py-1 rounded border border-sky-500/50 bg-sky-500/20 text-sky-300 font-bold">
                  RHS b
                </div>
              </div>

              {/* Editable Cells */}
              <div className="space-y-1.5 font-mono text-xs">
                {matA.map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className="grid gap-1.5"
                    style={{ gridTemplateColumns: `repeat(${result.n + 1}, minmax(0, 1fr))` }}
                  >
                    {row.map((val, cIdx) => {
                      const isPivotCol = result.pivotCols.includes(cIdx);
                      return (
                        <input
                          key={`${rIdx}-${cIdx}`}
                          type="number"
                          step="1"
                          value={val}
                          onChange={(e) => {
                            const v = parseFloat(e.target.value) || 0;
                            const next = matA.map((r) => [...r]);
                            next[rIdx][cIdx] = v;
                            setMatA(next);
                          }}
                          className={`py-1.5 px-1 rounded border text-center font-bold ${
                            isPivotCol
                              ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                              : 'bg-amber-950/25 border-amber-500/40 text-amber-200'
                          }`}
                        />
                      );
                    })}
                    <input
                      type="number"
                      step="1"
                      value={vecB[rIdx]}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value) || 0;
                        const next = [...vecB];
                        next[rIdx] = v;
                        setVecB(next);
                      }}
                      className="py-1.5 px-1 rounded border border-sky-500/50 bg-sky-950/40 text-sky-200 text-center font-bold"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Reduced Matrix [R | d] at Current Step */}
            <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-slate-200">
                  REDUCED SYSTEM [R | d] = E · [A | b]:
                </span>
                <span className="text-[11px] font-mono text-emerald-400">
                  Pivot cols have unit vectors e_k; Free cols hold F!
                </span>
              </div>

              <div
                className="grid gap-1.5 font-mono text-[10px] text-center"
                style={{ gridTemplateColumns: `repeat(${result.n + 1}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: result.n }, (_, c) => {
                  const isPivotCol = result.pivotCols.includes(c);
                  return (
                    <div
                      key={c}
                      className={`py-1 rounded border font-bold ${
                        isPivotCol
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                          : 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                      }`}
                    >
                      Col {c + 1} ({isPivotCol ? 'I' : 'F'})
                    </div>
                  );
                })}
                <div className="py-1 rounded border border-sky-500/50 bg-sky-500/20 text-sky-300 font-bold">
                  d = E·b
                </div>
              </div>

              <div className="space-y-1.5 font-mono text-xs">
                {currentStep.matrix.map((row, rIdx) => {
                  const isZeroRow = rIdx >= result.rank && clampedStepIdx === result.steps.length - 1;
                  return (
                    <div
                      key={rIdx}
                      className="grid gap-1.5"
                      style={{ gridTemplateColumns: `repeat(${result.n + 1}, minmax(0, 1fr))` }}
                    >
                      {row.map((val, cIdx) => {
                        const isPivotCol = result.pivotCols.includes(cIdx);
                        const isPivotCell =
                          currentStep.activePivot &&
                          currentStep.activePivot[0] === rIdx &&
                          currentStep.activePivot[1] === cIdx;
                        return (
                          <div
                            key={`${rIdx}-${cIdx}`}
                            className={`py-1.5 px-1 rounded border text-center font-bold ${
                              isPivotCell
                                ? 'bg-emerald-500 text-slate-950 border-emerald-300'
                                : isZeroRow
                                ? 'bg-slate-950/60 border-slate-800 text-slate-500'
                                : isPivotCol
                                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                                : 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                            }`}
                          >
                            {fmt(val)}
                          </div>
                        );
                      })}
                      <div
                        className={`py-1.5 px-1 rounded border text-center font-bold ${
                          isZeroRow && Math.abs(currentStep.rhs[rIdx]) > 1e-6
                            ? 'bg-rose-500/30 border-rose-400 text-rose-200'
                            : 'bg-sky-500/15 border-sky-500/40 text-sky-200'
                        }`}
                      >
                        {fmt(currentStep.rhs[rIdx])}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Complete Solution Panel: x = x_p + x_n */}
          <div
            className={`rounded-xl border p-4 space-y-2 ${
              result.solvable
                ? 'border-emerald-500/40 bg-emerald-500/10'
                : 'border-rose-500/40 bg-rose-500/10'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold">
                {result.solvable ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-300">
                      SYSTEM IS SOLVABLE (b ∈ C(A)) ·{' '}
                      {result.freeCols.length === 0
                        ? 'UNIQUE SOLUTION (0 Free Variables)'
                        : `INFINITELY MANY SOLUTIONS (${result.freeCols.length} Free Variable${
                            result.freeCols.length > 1 ? 's' : ''
                          })`}
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    <span className="text-rose-300">
                      NO SOLUTION (b ∉ C(A)) — A zero row of R has a non-zero RHS entry d_i ≠ 0!
                    </span>
                  </>
                )}
              </div>
            </div>

            {result.solvable && result.xParticular && (
              <div className="text-xs font-mono text-slate-200 space-y-1">
                <div>
                  <strong className="text-sky-300">Complete Solution (x = x_p + x_n):</strong>{' '}
                  x = {fmtVec(result.xParticular)}
                  {result.nullSpaceBasis.map(
                    (sVec, idx) =>
                      ` + x_${result.freeCols[idx] + 1} · ${fmtVec(sVec)}`
                  )}
                </div>
                <div className="text-[11px] text-slate-400">
                  Particular solution x_p sets all free variables to 0; each Special Solution s_k sets
                  one free variable to 1 and flips the sign of its F-column entries (-F).
                </div>
              </div>
            )}
          </div>

          {/* Four Fundamental Subspaces Basis Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* 1. Column Space C(A) */}
            <div className="rounded-xl border border-emerald-500/30 bg-slate-900/80 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-emerald-400">
                  1. Column Space C(A) ⊆ ℝ^{result.m}
                </span>
                <span className="text-[11px] font-mono text-emerald-300">dim = {result.rank}</span>
              </div>
              <div className="text-[11px] text-slate-400">
                Basis = Pivot columns ({result.pivotCols.map((c) => c + 1).join(', ')}) of{' '}
                <strong className="text-emerald-300">ORIGINAL A</strong>:
              </div>
              <div className="space-y-1 font-mono text-xs text-emerald-200">
                {result.colSpaceBasis.map((v, i) => (
                  <div key={i} className="p-1.5 rounded bg-slate-950 border border-slate-800">
                    a_{result.pivotCols[i] + 1} = {fmtVec(v)}
                  </div>
                ))}
              </div>
            </div>

            {/* 2. Null Space N(A) */}
            <div className="rounded-xl border border-amber-500/30 bg-slate-900/80 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-amber-400">
                  2. Null Space N(A) ⊆ ℝ^{result.n}
                </span>
                <span className="text-[11px] font-mono text-amber-300">
                  dim = {result.n - result.rank}
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Basis = Special solutions to A·x = 0 from R:
              </div>
              <div className="space-y-1 font-mono text-xs text-amber-200">
                {result.nullSpaceBasis.length > 0 ? (
                  result.nullSpaceBasis.map((v, i) => (
                    <div key={i} className="p-1.5 rounded bg-slate-950 border border-slate-800">
                      s_{i + 1} = {fmtVec(v)}
                    </div>
                  ))
                ) : (
                  <div className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
                    Only trivial zero vector &#123;0&#125; (dim = 0)
                  </div>
                )}
              </div>
            </div>

            {/* 3. Row Space C(A^T) */}
            <div className="rounded-xl border border-sky-500/30 bg-slate-900/80 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-sky-400">
                  3. Row Space C(Aᵀ) ⊆ ℝ^{result.n}
                </span>
                <span className="text-[11px] font-mono text-sky-300">dim = {result.rank}</span>
              </div>
              <div className="text-[11px] text-slate-400">
                Basis = First {result.rank} nonzero rows of R:
              </div>
              <div className="space-y-1 font-mono text-xs text-sky-200">
                {result.rowSpaceBasis.map((v, i) => (
                  <div key={i} className="p-1.5 rounded bg-slate-950 border border-slate-800">
                    r_{i + 1} = {fmtVec(v)}
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Left Null Space N(A^T) */}
            <div className="rounded-xl border border-violet-500/30 bg-slate-900/80 p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-violet-400">
                  4. Left Null Space N(Aᵀ) ⊆ ℝ^{result.m}
                </span>
                <span className="text-[11px] font-mono text-violet-300">
                  dim = {result.m - result.rank}
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Basis = Bottom {result.m - result.rank} row(s) of E where E·A = R has zero row:
              </div>
              <div className="space-y-1 font-mono text-xs text-violet-200">
                {result.leftNullSpaceBasis.length > 0 ? (
                  result.leftNullSpaceBasis.map((v, i) => (
                    <div key={i} className="p-1.5 rounded bg-slate-950 border border-slate-800">
                      y_{i + 1} = {fmtVec(v)}
                    </div>
                  ))
                ) : (
                  <div className="p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-400">
                    Only trivial zero vector &#123;0&#125; (dim = 0)
                  </div>
                )}
              </div>
            </div>
          </div>

          {showHint && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-2">
              <div className="text-xs font-mono font-bold text-amber-300">
                CRITICAL MIT 18.06 SUBSPACE RULES & TRAPS:
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-200">
                <div className="p-2.5 rounded bg-slate-950/70 border border-amber-500/30">
                  <strong className="text-amber-300">Trap #1 — Column Space Basis:</strong> Row
                  operations change the column space! Always take the pivot columns from{' '}
                  <strong>ORIGINAL matrix A</strong> (never from R) for the basis of $C(A)$.
                </div>
                <div className="p-2.5 rounded bg-slate-950/70 border border-amber-500/30">
                  <strong className="text-amber-300">Trap #2 — The -F Sign Flip in N(A):</strong>{' '}
                  When R = [I, F; 0, 0], solving R·x = 0 gives x_pivot = −F · x_free (Null Space Matrix N = [−F; I]).
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          TAB 2: GILBERT STRANG'S "BIG PICTURE" ORTHOGONALITY MAP
         ==================================================================== */}
      {activeTab === 'strang_diagram' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Interactive SVG Big Picture Diagram */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-200">
                GILBERT STRANG’S "BIG PICTURE" OF LINEAR ALGEBRA (CLICK ANY SUBSPACE!)
              </span>
              <span className="text-xs font-mono text-emerald-400">
                C(Aᵀ) ⊥ N(A) in ℝ^{result.n} · C(A) ⊥ N(Aᵀ) in ℝ^{result.m}
              </span>
            </div>

            <svg
              viewBox="0 0 640 340"
              className="w-full h-auto rounded-xl border border-slate-800 bg-slate-950"
            >
              {/* Left Ambient Label: R^n */}
              <text x="160" y="28" textAnchor="middle" fill="#94a3b8" fontSize="13" fontFamily="monospace" fontWeight="bold">
                INPUT DOMAIN ℝ^{result.n} (dim = {result.n})
              </text>

              {/* Right Ambient Label: R^m */}
              <text x="480" y="28" textAnchor="middle" fill="#94a3b8" fontSize="13" fontFamily="monospace" fontWeight="bold">
                OUTPUT CODOMAIN ℝ^{result.m} (dim = {result.m})
              </text>

              {/* 1. Row Space C(A^T) Diamond (Top-Left) */}
              <g
                onClick={() => setSelectedSubspace('row_space')}
                className="cursor-pointer transition-opacity hover:opacity-100"
              >
                <polygon
                  points="60,115 160,55 245,125 145,185"
                  fill={selectedSubspace === 'row_space' ? 'rgba(56, 189, 248, 0.3)' : 'rgba(56, 189, 248, 0.14)'}
                  stroke="#38bdf8"
                  strokeWidth={selectedSubspace === 'row_space' ? '3' : '1.8'}
                />
                <text x="152" y="112" textAnchor="middle" fill="#e0f2fe" fontSize="12" fontFamily="monospace" fontWeight="bold">
                  Row Space C(Aᵀ)
                </text>
                <text x="152" y="130" textAnchor="middle" fill="#38bdf8" fontSize="11" fontFamily="monospace">
                  dim r = {result.rank}
                </text>
                <text x="152" y="148" textAnchor="middle" fill="#bae6fd" fontSize="10" fontFamily="monospace">
                  (x_r mapped 1-to-1 to C(A))
                </text>
              </g>

              {/* 2. Null Space N(A) Diamond (Bottom-Left, meeting at 90 degrees at origin (145,185)) */}
              <g
                onClick={() => setSelectedSubspace('null_space')}
                className="cursor-pointer transition-opacity hover:opacity-100"
              >
                <polygon
                  points="145,185 230,245 140,310 55,250"
                  fill={selectedSubspace === 'null_space' ? 'rgba(251, 191, 36, 0.3)' : 'rgba(251, 191, 36, 0.14)'}
                  stroke="#fbbf24"
                  strokeWidth={selectedSubspace === 'null_space' ? '3' : '1.8'}
                />
                <text x="142" y="242" textAnchor="middle" fill="#fef3c7" fontSize="12" fontFamily="monospace" fontWeight="bold">
                  Null Space N(A)
                </text>
                <text x="142" y="260" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
                  dim n - r = {result.n - result.rank}
                </text>
                <text x="142" y="278" textAnchor="middle" fill="#fde68a" fontSize="10" fontFamily="monospace">
                  (Crushed to 0 by A!)
                </text>
              </g>

              {/* 90-degree orthogonality symbol in R^n at (145, 185) */}
              <circle cx="145" cy="185" r="4" fill="#ffffff" />
              <text x="125" y="190" fill="#ffffff" fontSize="11" fontFamily="monospace" fontWeight="bold">
                90° ⊥
              </text>

              {/* 3. Column Space C(A) Diamond (Top-Right) */}
              <g
                onClick={() => setSelectedSubspace('col_space')}
                className="cursor-pointer transition-opacity hover:opacity-100"
              >
                <polygon
                  points="395,125 480,55 580,115 495,185"
                  fill={selectedSubspace === 'col_space' ? 'rgba(52, 211, 153, 0.3)' : 'rgba(52, 211, 153, 0.14)'}
                  stroke="#34d399"
                  strokeWidth={selectedSubspace === 'col_space' ? '3' : '1.8'}
                />
                <text x="488" y="112" textAnchor="middle" fill="#d1fae5" fontSize="12" fontFamily="monospace" fontWeight="bold">
                  Column Space C(A)
                </text>
                <text x="488" y="130" textAnchor="middle" fill="#34d399" fontSize="11" fontFamily="monospace">
                  dim r = {result.rank}
                </text>
                <text x="488" y="148" textAnchor="middle" fill="#a7f3d0" fontSize="10" fontFamily="monospace">
                  (All reachable b = A·x)
                </text>
              </g>

              {/* 4. Left Null Space N(A^T) Diamond (Bottom-Right) */}
              <g
                onClick={() => setSelectedSubspace('left_null_space')}
                className="cursor-pointer transition-opacity hover:opacity-100"
              >
                <polygon
                  points="495,185 585,250 500,310 410,245"
                  fill={selectedSubspace === 'left_null_space' ? 'rgba(167, 139, 250, 0.3)' : 'rgba(167, 139, 250, 0.14)'}
                  stroke="#a78bfa"
                  strokeWidth={selectedSubspace === 'left_null_space' ? '3' : '1.8'}
                />
                <text x="498" y="242" textAnchor="middle" fill="#ede9fe" fontSize="12" fontFamily="monospace" fontWeight="bold">
                  Left Null Space N(Aᵀ)
                </text>
                <text x="498" y="260" textAnchor="middle" fill="#a78bfa" fontSize="11" fontFamily="monospace">
                  dim m - r = {result.m - result.rank}
                </text>
                <text x="498" y="278" textAnchor="middle" fill="#ddd6fe" fontSize="10" fontFamily="monospace">
                  (Aᵀ·y = 0)
                </text>
              </g>

              {/* 90-degree orthogonality symbol in R^m at (495, 185) */}
              <circle cx="495" cy="185" r="4" fill="#ffffff" />
              <text x="510" y="190" fill="#ffffff" fontSize="11" fontFamily="monospace" fontWeight="bold">
                ⊥ 90°
              </text>

              {/* Action Arrows of Matrix A */}
              <path
                d="M 235 95 Q 320 55 405 95"
                fill="none"
                stroke="#34d399"
                strokeWidth="2.5"
                strokeDasharray="4 2"
              />
              <text x="320" y="65" textAnchor="middle" fill="#34d399" fontSize="11" fontFamily="monospace" fontWeight="bold">
                A is 1-to-1 Invertible: A·x_r = b
              </text>

              <path
                d="M 225 255 Q 350 225 490 190"
                fill="none"
                stroke="#fbbf24"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              <text x="335" y="242" textAnchor="middle" fill="#fbbf24" fontSize="11" fontFamily="monospace">
                A·x_n = 0 (Crushed to Origin!)
              </text>
            </svg>
          </div>

          {/* Right Panel: Selected Subspace Deep Inspection & Live Orthogonality Dot-Product Proof */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-4">
            <div className="text-xs font-mono font-bold text-sky-400">
              INSPECTING SUBSPACE & ORTHOGONAL COMPLEMENT PROOF:
            </div>

            <div className="grid grid-cols-2 gap-1.5 font-mono text-xs">
              {(
                [
                  { id: 'row_space', label: `Row Space C(Aᵀ) (r=${result.rank})` },
                  { id: 'null_space', label: `Null Space N(A) (${result.n - result.rank})` },
                  { id: 'col_space', label: `Col Space C(A) (r=${result.rank})` },
                  { id: 'left_null_space', label: `Left Null N(Aᵀ) (${result.m - result.rank})` },
                ] as { id: SubspaceKey; label: string }[]
              ).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedSubspace(b.id)}
                  className={`p-2 rounded-lg border text-left font-bold transition-all ${
                    selectedSubspace === b.id
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-2 text-xs">
              <div className="font-mono font-bold text-emerald-300">
                LIVE ORTHOGONALITY VERIFICATION (DOT PRODUCTS == 0):
              </div>
              <p className="text-slate-300 leading-relaxed">
                Why is every vector in the <strong>Null Space N(A)</strong> perpendicular to every
                row in the <strong>Row Space C(Aᵀ)</strong>? Because the equation A·x = 0
                literally says that the dot product of each row of A with x equals 0!
              </p>

              <div className="space-y-1 font-mono text-[11px] text-sky-200 pt-1">
                {result.nullSpaceBasis.length > 0 && result.rowSpaceBasis.length > 0 ? (
                  result.rowSpaceBasis.map((rVec, rIdx) =>
                    result.nullSpaceBasis.map((sVec, sIdx) => {
                      const dot = rVec.reduce((acc, val, k) => acc + val * sVec[k], 0);
                      return (
                        <div
                          key={`${rIdx}-${sIdx}`}
                          className="p-1.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between"
                        >
                          <span>
                            r_{rIdx + 1} · s_{sIdx + 1} = {fmtVec(rVec)} · {fmtVec(sVec)}
                          </span>
                          <span className="text-emerald-400 font-bold">= {fmt(dot)} ✓ (⊥)</span>
                        </div>
                      );
                    })
                  )
                ) : (
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 text-emerald-300">
                    N(A) = &#123;0&#125;, which is trivially orthogonal to every vector in C(Aᵀ) = ℝ^{result.n} ✓
                  </div>
                )}
              </div>
            </div>

            <MathBlock
              latex={`\\dim C(A^T) + \\dim N(A) = ${result.rank} + ${
                result.n - result.rank
              } = ${result.n}, \\qquad C(A^T) \\perp N(A) \\text{ in } \\mathbb{R}^{${result.n}}`}
            />
          </div>
        </div>
      )}
    </div>
  );
};
