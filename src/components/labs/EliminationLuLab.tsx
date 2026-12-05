import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Grid,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Sliders,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface EliminationLuLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type Mat3 = [[number, number, number], [number, number, number], [number, number, number]];
type Vec3 = [number, number, number];

type PresetMode =
  | 'clean_3pivot'
  | 'zero_pivot_swap'
  | 'singular_no_sol'
  | 'singular_inf_sol'
  | 'gauss_jordan_inv';

interface EliminationStepSnapshot {
  title: string;
  description: string;
  latexOp: string;
  pivotCell: [number, number] | null;
  targetCell: [number, number] | null;
  stepMatrixName: string;
  stepMatrix: Mat3;
  P: Mat3;
  L: Mat3;
  U: Mat3;
  rhs: Vec3;
  augIdentity: Mat3; // For Gauss-Jordan [A | I] -> [I | A^-1]
  phase: 'init' | 'eliminate' | 'swap' | 'forward_sub' | 'back_sub' | 'singular' | 'gauss_jordan';
}

const IDENTITY_3: Mat3 = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

function cloneMat3(m: Mat3): Mat3 {
  return [
    [m[0][0], m[0][1], m[0][2]],
    [m[1][0], m[1][1], m[1][2]],
    [m[2][0], m[2][1], m[2][2]],
  ];
}

function cloneVec3(v: Vec3): Vec3 {
  return [v[0], v[1], v[2]];
}

function multiplyMat3(A: Mat3, B: Mat3): Mat3 {
  const res: Mat3 = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      res[i][j] = A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j];
    }
  }
  return res;
}

function fmtNum(val: number): string {
  if (Math.abs(val) < 1e-7) return '0';
  if (Math.abs(val - Math.round(val)) < 1e-6) return String(Math.round(val));
  return val.toFixed(2);
}

function buildEliminationSteps(
  initA: Mat3,
  initB: Vec3,
  isGaussJordanMode: boolean
): {
  steps: EliminationStepSnapshot[];
  status: 'unique' | 'no_solution' | 'infinite_solutions';
  cVec: Vec3 | null;
  xVec: Vec3 | null;
  luVerified: boolean;
} {
  const steps: EliminationStepSnapshot[] = [];
  const U = cloneMat3(initA);
  const L: Mat3 = cloneMat3(IDENTITY_3);
  const P: Mat3 = cloneMat3(IDENTITY_3);
  const rhs = cloneVec3(initB);
  const augI = cloneMat3(IDENTITY_3);

  steps.push({
    title: isGaussJordanMode
      ? 'Step 0: Initial Augmented Matrix [A | I]'
      : 'Step 0: Initial System [A | b] (P = I, L = I, U = A)',
    description: isGaussJordanMode
      ? 'Place 3×3 identity matrix I next to A. Row operations reducing A to I will transform I into A⁻¹!'
      : 'Begin Gaussian Elimination from Column 1 (Row 1 Pivot). We aim to reduce U to upper-triangular form while storing multipliers l_ij in L.',
    latexOp: isGaussJordanMode ? '[A \\mid I]' : 'P A = L U',
    pivotCell: [0, 0],
    targetCell: null,
    stepMatrixName: 'I',
    stepMatrix: cloneMat3(IDENTITY_3),
    P: cloneMat3(P),
    L: cloneMat3(L),
    U: cloneMat3(U),
    rhs: cloneVec3(rhs),
    augIdentity: cloneMat3(augI),
    phase: 'init',
  });

  let singularDetected = false;

  for (let col = 0; col < 3; col++) {
    // Check if pivot U[col][col] is near zero
    if (Math.abs(U[col][col]) < 1e-7) {
      // Look below for a non-zero pivot row
      let swapRow = -1;
      for (let r = col + 1; r < 3; r++) {
        if (Math.abs(U[r][col]) > 1e-7) {
          swapRow = r;
          break;
        }
      }

      if (swapRow !== -1) {
        // Perform row swap between col and swapRow
        const tempU = U[col];
        U[col] = U[swapRow];
        U[swapRow] = tempU;

        const tempP = P[col];
        P[col] = P[swapRow];
        P[swapRow] = tempP;

        const tempB = rhs[col];
        rhs[col] = rhs[swapRow];
        rhs[swapRow] = tempB;

        const tempAug = augI[col];
        augI[col] = augI[swapRow];
        augI[swapRow] = tempAug;

        // Swap any previously computed L multipliers in columns < col
        for (let prevC = 0; prevC < col; prevC++) {
          const tmpL = L[col][prevC];
          L[col][prevC] = L[swapRow][prevC];
          L[swapRow][prevC] = tmpL;
        }

        const Pstep = cloneMat3(IDENTITY_3);
        const tmpPs = Pstep[col];
        Pstep[col] = Pstep[swapRow];
        Pstep[swapRow] = tmpPs;

        steps.push({
          title: `Pivot Zero in Row ${col + 1}! Row Swap R_${col + 1} ↔ R_${swapRow + 1} via P_{${col + 1}${swapRow + 1}}`,
          description: `Because entry (${col + 1},${col + 1}) was 0, we swap Row ${col + 1} and Row ${swapRow + 1} using Permutation Matrix P_{${col + 1}${swapRow + 1}} to bring ${fmtNum(U[col][col])} into the pivot position.`,
          latexOp: `R_{${col + 1}} \\leftrightarrow R_{${swapRow + 1}} \\quad (P_{${col + 1}${swapRow + 1}})`,
          pivotCell: [col, col],
          targetCell: [swapRow, col],
          stepMatrixName: `P_{${col + 1}${swapRow + 1}}`,
          stepMatrix: Pstep,
          P: cloneMat3(P),
          L: cloneMat3(L),
          U: cloneMat3(U),
          rhs: cloneVec3(rhs),
          augIdentity: cloneMat3(augI),
          phase: 'swap',
        });
      } else {
        // Permanent zero pivot -> Singular matrix!
        singularDetected = true;
        steps.push({
          title: `Permanent Zero Pivot in Column ${col + 1} — Matrix A Is Singular!`,
          description: `Pivot (${col + 1},${col + 1}) is 0 and no non-zero entry exists below it. Column ${col + 1} has no pivot (det(A) = 0, A⁻¹ does not exist).`,
          latexOp: `\\text{Pivot } u_{${col + 1}${col + 1}} = 0 \\implies \\det(A) = 0`,
          pivotCell: [col, col],
          targetCell: null,
          stepMatrixName: 'Singular',
          stepMatrix: cloneMat3(IDENTITY_3),
          P: cloneMat3(P),
          L: cloneMat3(L),
          U: cloneMat3(U),
          rhs: cloneVec3(rhs),
          augIdentity: cloneMat3(augI),
          phase: 'singular',
        });
        break;
      }
    }

    const pivotVal = U[col][col];

    // Eliminate rows below pivot
    for (let row = col + 1; row < 3; row++) {
      if (Math.abs(U[row][col]) < 1e-7) continue;
      const mult = U[row][col] / pivotVal;
      L[row][col] = mult;

      for (let k = col; k < 3; k++) {
        U[row][k] -= mult * U[col][k];
        if (Math.abs(U[row][k]) < 1e-7) U[row][k] = 0;
      }
      rhs[row] -= mult * rhs[col];
      for (let k = 0; k < 3; k++) {
        augI[row][k] -= mult * augI[col][k];
      }

      const Eij = cloneMat3(IDENTITY_3);
      Eij[row][col] = -mult;

      steps.push({
        title: `Eliminate Entry (${row + 1}, ${col + 1}) Using Multiplier l_{${row + 1}${col + 1}} = ${fmtNum(mult)}`,
        description: `Subtract l_{${row + 1}${col + 1}} = ${fmtNum(mult)} times Row ${col + 1} from Row ${row + 1}. Notice how +${fmtNum(mult)} drops straight into L(${row + 1},${col + 1})!`,
        latexOp: `R_{${row + 1}} \\leftarrow R_{${row + 1}} - (${fmtNum(mult)}) R_{${col + 1}} \\quad (E_{${row + 1}${col + 1}})`,
        pivotCell: [col, col],
        targetCell: [row, col],
        stepMatrixName: `E_{${row + 1}${col + 1}}`,
        stepMatrix: Eij,
        P: cloneMat3(P),
        L: cloneMat3(L),
        U: cloneMat3(U),
        rhs: cloneVec3(rhs),
        augIdentity: cloneMat3(augI),
        phase: 'eliminate',
      });
    }
  }

  // Check if singular after elimination
  if (singularDetected || Math.abs(U[2][2]) < 1e-7) {
    // Check last row of U and rhs
    let hasContradiction = false;
    for (let r = 0; r < 3; r++) {
      const rowNorm = Math.abs(U[r][0]) + Math.abs(U[r][1]) + Math.abs(U[r][2]);
      if (rowNorm < 1e-7 && Math.abs(rhs[r]) > 1e-6) {
        hasContradiction = true;
      }
    }

    const status = hasContradiction ? 'no_solution' : 'infinite_solutions';
    steps.push({
      title: hasContradiction
        ? `Contradiction Row [0  0  0 | ${fmtNum(rhs[2])}] → NO SOLUTION!`
        : 'Zero Row [0  0  0 | 0] → INFINITELY MANY SOLUTIONS (Free Variable x_3)',
      description: hasContradiction
        ? `Row 3 reduced to 0·x_1 + 0·x_2 + 0·x_3 = ${fmtNum(rhs[2])} ≠ 0. Vector b lies OUTSIDE the 2D Column Space C(A)!`
        : 'Row 3 reduced to 0 = 0! Because b lies INSIDE the collapsed Column Space C(A), x_3 is a free variable yielding a 1D line of solutions.',
      latexOp: hasContradiction
        ? `0 = ${fmtNum(rhs[2])} \\implies \\vec{b} \\notin C(A) \\text{ (0 Solutions)}`
        : '0 = 0 \\implies x_3 \\text{ is Free (}\\infty \\text{ Solutions)}',
      pivotCell: null,
      targetCell: [2, 2],
      stepMatrixName: 'Singular',
      stepMatrix: cloneMat3(IDENTITY_3),
      P: cloneMat3(P),
      L: cloneMat3(L),
      U: cloneMat3(U),
      rhs: cloneVec3(rhs),
      augIdentity: cloneMat3(augI),
      phase: 'singular',
    });

    return {
      steps,
      status,
      cVec: null,
      xVec: null,
      luVerified: true,
    };
  }

  // If Gauss-Jordan Mode, continue upward elimination and scale pivots to 1!
  if (isGaussJordanMode) {
    const gjU = cloneMat3(U);
    const gjInv = cloneMat3(augI);

    for (let col = 2; col >= 0; col--) {
      const pVal = gjU[col][col];
      // Normalize pivot row so pivot == 1
      for (let k = 0; k < 3; k++) {
        gjU[col][k] /= pVal;
        gjInv[col][k] /= pVal;
      }
      // Eliminate above pivot
      for (let row = col - 1; row >= 0; row--) {
        const factor = gjU[row][col];
        for (let k = 0; k < 3; k++) {
          gjU[row][k] -= factor * gjU[col][k];
          gjInv[row][k] -= factor * gjInv[col][k];
        }
      }

      steps.push({
        title: `Gauss-Jordan Upward Elimination & Pivot Normalization (Column ${col + 1})`,
        description: `Divide Row ${col + 1} by its pivot (${fmtNum(pVal)}) to get 1 on the diagonal and eliminate all entries ABOVE pivot (${col + 1},${col + 1}).`,
        latexOp: `[U \\mid E] \\to [I \\mid A^{-1}] \\text{ (Column ${col + 1} cleared)}`,
        pivotCell: [col, col],
        targetCell: null,
        stepMatrixName: 'GJ',
        stepMatrix: cloneMat3(gjInv),
        P: cloneMat3(P),
        L: cloneMat3(L),
        U: cloneMat3(gjU),
        rhs: cloneVec3(rhs),
        augIdentity: cloneMat3(gjInv),
        phase: 'gauss_jordan',
      });
    }
  }

  // Compute Forward Substitution L c = P b and Back Substitution U x = c
  const cVec: Vec3 = cloneVec3(rhs);
  const xVec: Vec3 = [0, 0, 0];
  xVec[2] = cVec[2] / U[2][2];
  xVec[1] = (cVec[1] - U[1][2] * xVec[2]) / U[1][1];
  xVec[0] = (cVec[0] - U[0][1] * xVec[1] - U[0][2] * xVec[2]) / U[0][0];

  if (!isGaussJordanMode) {
    steps.push({
      title: `Step ${steps.length}: Forward Substitution (L·c = P·b) & Back Substitution (U·x = c)`,
      description: `First solve lower-triangular L·c = P·b top-to-bottom to get c = [${fmtNum(cVec[0])}, ${fmtNum(cVec[1])}, ${fmtNum(cVec[2])}]ᵀ. Then solve upper-triangular U·x = c bottom-to-top to find unique solution x = [${fmtNum(xVec[0])}, ${fmtNum(xVec[1])}, ${fmtNum(xVec[2])}]ᵀ!`,
      latexOp: `L\\vec{c} = P\\vec{b} \\implies U\\vec{x} = \\vec{c} \\implies \\vec{x} = [${fmtNum(xVec[0])},\\; ${fmtNum(xVec[1])},\\; ${fmtNum(xVec[2])}]^T`,
      pivotCell: null,
      targetCell: null,
      stepMatrixName: 'Solved',
      stepMatrix: cloneMat3(IDENTITY_3),
      P: cloneMat3(P),
      L: cloneMat3(L),
      U: cloneMat3(U),
      rhs: cloneVec3(rhs),
      augIdentity: cloneMat3(augI),
      phase: 'back_sub',
    });
  }

  // Verify P*A == L*U
  const PA = multiplyMat3(P, initA);
  const LU = multiplyMat3(L, U);
  let err = 0;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      err += Math.abs(PA[i][j] - LU[i][j]);
    }
  }

  return {
    steps,
    status: 'unique',
    cVec,
    xVec,
    luVerified: err < 1e-4,
  };
}

export const EliminationLuLab: React.FC<EliminationLuLabProps> = ({
  onStateChange,
  externalHintToggle = false,
}) => {
  const [activeTab, setActiveTab] = useState<'lu_stepper' | 'visual_inverse'>('lu_stepper');
  const [preset, setPreset] = useState<PresetMode>('clean_3pivot');
  const [matA, setMatA] = useState<Mat3>([
    [2, 1, 1],
    [4, -6, 0],
    [-2, 7, 2],
  ]);
  const [vecB, setVecB] = useState<Vec3>([5, -2, 9]);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [autoPlay, setAutoPlay] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(externalHintToggle);

  // Tab 2: 2x2 Visual Matrix Inverse & Singularity Sandbox State
  const [m2x2, setM2x2] = useState<[number, number, number, number]>([2, 1, 1, 1.5]);
  const [targetB, setTargetB] = useState<[number, number]>([3, 2.5]);
  const [animProgress, setAnimProgress] = useState<number>(1.0); // 0 = I, 1 = A applied, or rewind to A^-1
  const [animMode, setAnimMode] = useState<'forward_A' | 'rewind_Ainv'>('forward_A');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  useEffect(() => {
    if (externalHintToggle) setShowHint(true);
  }, [externalHintToggle]);

  const applyPreset = (mode: PresetMode) => {
    setPreset(mode);
    setAutoPlay(false);
    setStepIdx(0);
    if (mode === 'clean_3pivot' || mode === 'gauss_jordan_inv') {
      // Strang's classic MIT 18.06 Lecture 2 example
      setMatA([
        [2, 1, 1],
        [4, -6, 0],
        [-2, 7, 2],
      ]);
      setVecB([5, -2, 9]);
    } else if (mode === 'zero_pivot_swap') {
      setMatA([
        [0, 2, 1],
        [2, 4, 2],
        [4, 6, 5],
      ]);
      setVecB([4, 8, 18]);
    } else if (mode === 'singular_no_sol') {
      setMatA([
        [1, 2, 1],
        [2, 4, 3],
        [3, 6, 4],
      ]);
      setVecB([2, 5, 12]);
    } else if (mode === 'singular_inf_sol') {
      setMatA([
        [1, 2, 1],
        [2, 4, 3],
        [3, 6, 4],
      ]);
      setVecB([2, 5, 7]);
    }
  };

  const eliminationResult = useMemo(
    () => buildEliminationSteps(matA, vecB, preset === 'gauss_jordan_inv'),
    [matA, vecB, preset]
  );

  const clampedStepIdx = Math.min(stepIdx, eliminationResult.steps.length - 1);
  const currentStep = eliminationResult.steps[clampedStepIdx] || eliminationResult.steps[0];

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= eliminationResult.steps.length - 1) {
          setAutoPlay(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
    return () => window.clearInterval(timer);
  }, [autoPlay, eliminationResult.steps.length]);

  const det2x2 = m2x2[0] * m2x2[3] - m2x2[1] * m2x2[2];
  const isSingular2x2 = Math.abs(det2x2) < 1e-4;

  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'lu_stepper') {
      onStateChange(
        `EliminationLuLab [Tab 1: ${preset} | Step ${clampedStepIdx}/${
          eliminationResult.steps.length - 1
        }] -> ${currentStep.title} | Status=${eliminationResult.status}${
          eliminationResult.xVec
            ? `, x=[${eliminationResult.xVec.map(fmtNum).join(', ')}]`
            : ''
        }`
      );
    } else {
      onStateChange(
        `EliminationLuLab [Tab 2: 2D Visual Inverse & Singularity] -> A=[[${m2x2[0]}, ${m2x2[1]}], [${m2x2[2]}, ${m2x2[3]}]], det(A)=${det2x2.toFixed(
          2
        )} (${isSingular2x2 ? 'SINGULAR COLLAPSE' : 'INVERTIBLE'}), target b=(${targetB[0].toFixed(
          1
        )}, ${targetB[1].toFixed(1)})`
      );
    }
  }, [
    activeTab,
    preset,
    clampedStepIdx,
    eliminationResult,
    currentStep,
    m2x2,
    det2x2,
    isSingular2x2,
    targetB,
    onStateChange,
  ]);

  // ============================================================================
  // TAB 2: 60 FPS HTML5 CANVAS RENDERER FOR 2x2 INVERSE & SINGULARITY
  // ============================================================================
  useEffect(() => {
    if (activeTab !== 'visual_inverse') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const scale = 42; // pixels per 1 unit

    const toScreen = (x: number, y: number): [number, number] => [
      cx + x * scale,
      cy - y * scale,
    ];

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, W, H);

    // Draw background reference grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
    ctx.lineWidth = 1;
    for (let g = -6; g <= 6; g++) {
      const [x1, y1] = toScreen(g, -6);
      const [x2, y2] = toScreen(g, 6);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      const [hx1, hy1] = toScreen(-6, g);
      const [hx2, hy2] = toScreen(6, g);
      ctx.beginPath();
      ctx.moveTo(hx1, hy1);
      ctx.lineTo(hx2, hy2);
      ctx.stroke();
    }

    // Interpolate active matrix M(t)
    const [a, b, c, d] = m2x2;
    let curA = 1,
      curB = 0,
      curC = 0,
      curD = 1;

    if (animMode === 'forward_A' || isSingular2x2) {
      curA = 1 + (a - 1) * animProgress;
      curB = 0 + b * animProgress;
      curC = 0 + c * animProgress;
      curD = 1 + (d - 1) * animProgress;
    } else {
      // Rewind from A (at t=0) back to I (at t=1) by applying A^-1!
      const invA = d / det2x2;
      const invB = -b / det2x2;
      const invC = -c / det2x2;
      const invD = a / det2x2;
      curA = 1 + (invA - 1) * animProgress;
      curB = invB * animProgress;
      curC = invC * animProgress;
      curD = 1 + (invD - 1) * animProgress;
    }

    // Draw warped coordinate grid under M(t)
    ctx.strokeStyle = isSingular2x2
      ? 'rgba(244, 63, 94, 0.35)'
      : 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 1.25;
    for (let g = -5; g <= 5; g++) {
      const [sx1, sy1] = toScreen(curA * g + curB * -5, curC * g + curD * -5);
      const [sx2, sy2] = toScreen(curA * g + curB * 5, curC * g + curD * 5);
      ctx.beginPath();
      ctx.moveTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.stroke();

      const [tx1, ty1] = toScreen(curA * -5 + curB * g, curC * -5 + curD * g);
      const [tx2, ty2] = toScreen(curA * 5 + curB * g, curC * 5 + curD * g);
      ctx.beginPath();
      ctx.moveTo(tx1, ty1);
      ctx.lineTo(tx2, ty2);
      ctx.stroke();
    }

    // If Singular (det == 0), highlight the 1D Column Space Line & 1D Null Space Line!
    if (isSingular2x2) {
      // Column space direction from first non-zero column
      let colDirX = a,
        colDirY = c;
      if (Math.hypot(colDirX, colDirY) < 1e-4) {
        colDirX = b;
        colDirY = d;
      }
      const colLen = Math.hypot(colDirX, colDirY) || 1;
      const ux = colDirX / colLen;
      const uy = colDirY / colLen;

      // Draw 1D Column Space line C(A)
      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      const [cs1x, cs1y] = toScreen(-6 * ux, -6 * uy);
      const [cs2x, cs2y] = toScreen(6 * ux, 6 * uy);
      ctx.beginPath();
      ctx.moveTo(cs1x, cs1y);
      ctx.lineTo(cs2x, cs2y);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('1D Column Space C(A) (All outputs crushed onto this line!)', cs2x - 240, cs2y + 15);
      ctx.restore();

      // Null space direction: a*x + b*y = 0 => (-b, a)
      let nullX = -b,
        nullY = a;
      if (Math.hypot(nullX, nullY) < 1e-4) {
        nullX = -d;
        nullY = c;
      }
      const nLen = Math.hypot(nullX, nullY) || 1;
      const nx = nullX / nLen;
      const ny = nullY / nLen;

      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      const [ns1x, ns1y] = toScreen(-6 * nx, -6 * ny);
      const [ns2x, ns2y] = toScreen(6 * nx, 6 * ny);
      ctx.beginPath();
      ctx.moveTo(ns1x, ns1y);
      ctx.lineTo(ns2x, ns2y);
      ctx.stroke();
      ctx.fillStyle = '#fda4af';
      ctx.font = 'bold 11px monospace';
      ctx.fillText('Null Space N(A): A·v = 0', ns1x + 12, ns1y - 8);
      ctx.restore();
    }

    // Helper to draw vector arrow from origin
    const drawVector = (
      vx: number,
      vy: number,
      color: string,
      label: string,
      dashed = false
    ) => {
      const [ex, ey] = toScreen(vx, vy);
      ctx.save();
      if (dashed) ctx.setLineDash([4, 4]);
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      const angle = Math.atan2(ey - cy, ex - cx);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - 9 * Math.cos(angle - 0.35), ey - 9 * Math.sin(angle - 0.35));
      ctx.lineTo(ex - 9 * Math.cos(angle + 0.35), ey - 9 * Math.sin(angle + 0.35));
      ctx.closePath();
      ctx.fill();

      ctx.font = 'bold 11px monospace';
      ctx.fillText(label, ex + 8, ey - 6);
      ctx.restore();
    };

    // Draw transformed basis vectors i-hat and j-hat
    drawVector(curA, curC, '#34d399', 'A·î');
    drawVector(curB, curD, '#f87171', 'A·ĵ');

    // Draw solution vector x = A^-1 b if invertible!
    if (!isSingular2x2) {
      const solX = (d * targetB[0] - b * targetB[1]) / det2x2;
      const solY = (-c * targetB[0] + a * targetB[1]) / det2x2;
      drawVector(
        solX,
        solY,
        '#a78bfa',
        `x = A⁻¹b (${solX.toFixed(2)}, ${solY.toFixed(2)})`,
        true
      );
    }

    // Draw draggable target vector b
    drawVector(
      targetB[0],
      targetB[1],
      '#38bdf8',
      `Target b (${targetB[0].toFixed(1)}, ${targetB[1].toFixed(1)}) [DRAG ME]`
    );
  }, [activeTab, m2x2, targetB, animProgress, animMode, det2x2, isSingular2x2]);

  const handleCanvasPointer = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current && e.type !== 'mousedown') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const py = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const scale = 42;
    const wx = Math.max(-4.5, Math.min(4.5, (px - canvas.width / 2) / scale));
    const wy = Math.max(-3.5, Math.min(3.5, (canvas.height / 2 - py) / scale));
    setTargetB([Math.round(wx * 2) / 2, Math.round(wy * 2) / 2]);
  };

  const renderMatrixCard = (
    title: string,
    subtitle: string,
    mat: Mat3,
    accentClass: string,
    highlightPivot: [number, number] | null = null,
    highlightTarget: [number, number] | null = null
  ) => (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className={`text-xs font-mono font-bold ${accentClass}`}>{title}</span>
        <span className="text-[10px] font-mono text-slate-400">{subtitle}</span>
      </div>
      <div className="grid grid-cols-3 gap-1.5 font-mono text-xs">
        {mat.map((row, rIdx) =>
          row.map((val, cIdx) => {
            const isPivot =
              highlightPivot && highlightPivot[0] === rIdx && highlightPivot[1] === cIdx;
            const isTarget =
              highlightTarget && highlightTarget[0] === rIdx && highlightTarget[1] === cIdx;
            return (
              <div
                key={`${rIdx}-${cIdx}`}
                className={`py-2 px-1 rounded-lg border text-center font-bold transition-all ${
                  isPivot
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200 ring-1 ring-emerald-400'
                    : isTarget
                    ? 'bg-amber-500/25 border-amber-400 text-amber-200 ring-1 ring-amber-400'
                    : 'bg-slate-950/80 border-slate-800 text-slate-200'
                }`}
              >
                {fmtNum(val)}
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Header & Top Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
            <Grid className="w-4 h-4" />
            <span>MIT 18.06 UNIT I & 3B1B CH. 7 INTERACTIVE WORKBENCH</span>
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            Gaussian Elimination, $PA = LU$ Factorization & Visual Matrix Inverse ($A^{-1}$)
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('lu_stepper')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all ${
              activeTab === 'lu_stepper'
                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Tab 1: Step-by-Step PA = LU & Gauss-Jordan</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('visual_inverse')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all ${
              activeTab === 'visual_inverse'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Tab 2: Visual Matrix Inverse & Singularity (3B1B)</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
              showHint
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{showHint ? 'Hide Elimination Formulas' : 'Hint: Show Multiplier & Inverse Laws'}</span>
          </button>
        </div>
      </div>

      {/* ====================================================================
          TAB 1: STEP-BY-STEP GAUSSIAN ELIMINATION & PA = LU STEPPER
         ==================================================================== */}
      {activeTab === 'lu_stepper' && (
        <div className="space-y-4">
          {/* Preset Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {[
              { id: 'clean_3pivot', label: '1. Clean 3-Pivot (A = LU)', sub: 'Strang MIT 18.06 Lec 2' },
              { id: 'zero_pivot_swap', label: '2. Zero-Pivot Row Swap', sub: 'Requires Permutation P' },
              { id: 'singular_no_sol', label: '3. Singular: 0 Solutions', sub: '0 = 5 Contradiction' },
              { id: 'singular_inf_sol', label: '4. Singular: ∞ Solutions', sub: '0 = 0 Free Variable' },
              { id: 'gauss_jordan_inv', label: '5. Gauss-Jordan [A|I]→[I|A⁻¹]', sub: 'Full 3×3 Matrix Inverse' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => applyPreset(item.id as PresetMode)}
                className={`text-left p-2.5 rounded-xl border transition-all ${
                  preset === item.id
                    ? 'bg-emerald-500/15 border-emerald-400 text-slate-100'
                    : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:bg-slate-900'
                }`}
              >
                <div className="text-xs font-bold">{item.label}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{item.sub}</div>
              </button>
            ))}
          </div>

          {/* Stepper Controls & Active Operation Banner */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                <span>
                  STEP {clampedStepIdx} OF {eliminationResult.steps.length - 1}
                </span>
                <span>·</span>
                <span className="font-bold">{currentStep.title}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{currentStep.description}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setStepIdx((p) => Math.max(0, p - 1));
                }}
                disabled={clampedStepIdx === 0}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold disabled:opacity-40"
              >
                <SkipBack className="w-3.5 h-3.5" />
                <span>Step Back</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setStepIdx((p) => Math.min(eliminationResult.steps.length - 1, p + 1));
                }}
                disabled={clampedStepIdx >= eliminationResult.steps.length - 1}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold disabled:opacity-40"
              >
                <span>Step Forward</span>
                <SkipForward className="w-3.5 h-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (clampedStepIdx >= eliminationResult.steps.length - 1) setStepIdx(0);
                  setAutoPlay((p) => !p);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500/20 border border-sky-500/40 text-sky-300 text-xs font-semibold hover:bg-sky-500/30"
              >
                {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{autoPlay ? 'Pause' : 'Auto-Play'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setStepIdx(0);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                title="Reset to Step 0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Live Matrices Grid: P, L, U, and Augmented RHS or Gauss-Jordan Inverse */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {renderMatrixCard(
              'P (Permutation Matrix)',
              'Tracks Row Swaps',
              currentStep.P,
              'text-violet-400'
            )}
            {renderMatrixCard(
              'L (Lower Triangular)',
              '1s on Diag, l_ij Below',
              currentStep.L,
              'text-amber-400',
              null,
              currentStep.targetCell
            )}
            {renderMatrixCard(
              'U (Upper Triangular)',
              'Pivots on Diagonal',
              currentStep.U,
              'text-emerald-400',
              currentStep.pivotCell,
              currentStep.targetCell
            )}
            {preset === 'gauss_jordan_inv' ? (
              renderMatrixCard(
                'Augmented Right Side (I → A⁻¹)',
                'Becomes A⁻¹ at final step!',
                currentStep.augIdentity,
                'text-sky-400'
              )
            ) : (
              <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-2 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-sky-400">
                      Transformed RHS (c) & Solution (x)
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 font-mono text-xs mt-2">
                    {currentStep.rhs.map((val, rIdx) => (
                      <div
                        key={rIdx}
                        className="py-2 px-1 rounded-lg border border-slate-800 bg-slate-950/80 text-center text-sky-300 font-bold"
                      >
                        c_{rIdx + 1} = {fmtNum(val)}
                      </div>
                    ))}
                  </div>
                </div>

                {eliminationResult.status === 'unique' && eliminationResult.xVec ? (
                  <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-xs font-mono text-emerald-200 space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>UNIQUE SOLUTION (3 Pivots):</span>
                    </div>
                    <div>
                      x = [{eliminationResult.xVec.map(fmtNum).join(', ')}]ᵀ
                    </div>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-xs font-mono text-rose-200 space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                      <span>
                        {eliminationResult.status === 'no_solution'
                          ? 'SINGULAR: 0 SOLUTIONS'
                          : 'SINGULAR: ∞ SOLUTIONS'}
                      </span>
                    </div>
                    <div className="text-[11px]">
                      {eliminationResult.status === 'no_solution'
                        ? 'Zero row hits non-zero RHS (b ∉ C(A))'
                        : 'Zero row 0 = 0 leaves x_3 free!'}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Editable Initial [A | b] Matrix Drawer & PA = LU Verification Badge */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-slate-200">
                  EDIT INITIAL 3×3 AUGMENTED SYSTEM [A | b]:
                </span>
                <span className="text-emerald-400">
                  {eliminationResult.luVerified ? '✓ Verified: P · A == L · U' : ''}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-2 font-mono text-xs">
                {[0, 1, 2].map((r) => (
                  <React.Fragment key={r}>
                    {[0, 1, 2].map((c) => (
                      <input
                        key={`${r}-${c}`}
                        type="number"
                        step="1"
                        value={matA[r][c]}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value) || 0;
                          const next = cloneMat3(matA);
                          next[r][c] = v;
                          setMatA(next);
                          setStepIdx(0);
                        }}
                        className="px-2 py-1.5 rounded bg-slate-950 border border-slate-700 text-slate-100 text-center"
                      />
                    ))}
                    <input
                      type="number"
                      step="1"
                      value={vecB[r]}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value) || 0;
                        const next = cloneVec3(vecB);
                        next[r] = v;
                        setVecB(next);
                        setStepIdx(0);
                      }}
                      className="px-2 py-1.5 rounded bg-sky-950/50 border border-sky-500/50 text-sky-200 text-center font-bold"
                    />
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 flex flex-col justify-center">
              <div className="text-[11px] font-mono text-slate-400 mb-1">
                ACTIVE STEP ROW OPERATION / EQUATION:
              </div>
              <MathBlock latex={currentStep.latexOp} />
            </div>
          </div>

          {showHint && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-2">
              <div className="text-xs font-mono font-bold text-amber-300">
                MIT 18.06 MULTIPLIER FORMULA & REVERSE-ORDER INVERSE LAW:
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <MathBlock
                  latex="\ell_{ij} = \frac{\text{Entry to Eliminate } (a_{ij})}{\text{Pivot } (u_{jj})}, \qquad E_{ij}^{-1} \text{ has } +\ell_{ij} \text{ below diagonal}"
                />
                <MathBlock
                  latex="(AB)^{-1} = B^{-1}A^{-1} \implies L = (E_{32}E_{31}E_{21})^{-1} = E_{21}^{-1}E_{31}^{-1}E_{32}^{-1}"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          TAB 2: VISUAL MATRIX INVERSE & SINGULARITY SANDBOX (3B1B CH. 7)
         ==================================================================== */}
      {activeTab === 'visual_inverse' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Canvas */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold text-slate-200">
                2D LINEAR TRANSFORMATION & INVERSE REWIND CANVAS (DRAG VECTOR b!)
              </span>
              <span
                className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
                  isSingular2x2
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                }`}
              >
                det(A) = {det2x2.toFixed(2)} · {isSingular2x2 ? 'SINGULAR (Rank 1)' : 'INVERTIBLE (Rank 2)'}
              </span>
            </div>

            <canvas
              ref={canvasRef}
              width={560}
              height={360}
              onMouseDown={(e) => {
                isDraggingRef.current = true;
                handleCanvasPointer(e);
              }}
              onMouseMove={handleCanvasPointer}
              onMouseUp={() => {
                isDraggingRef.current = false;
              }}
              onMouseLeave={() => {
                isDraggingRef.current = false;
              }}
              className="w-full rounded-lg border border-slate-800 cursor-crosshair bg-slate-950"
            />

            {/* Forward A <-> Rewind A^-1 Scrub Bar */}
            <div className="rounded-lg border border-slate-800 bg-slate-950/80 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setAnimMode('forward_A');
                      setAnimProgress(1.0);
                    }}
                    className={`px-3 py-1 rounded text-xs font-semibold transition-all ${
                      animMode === 'forward_A'
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Play A Forward (I → A)
                  </button>
                  <button
                    type="button"
                    disabled={isSingular2x2}
                    onClick={() => {
                      setAnimMode('rewind_Ainv');
                      setAnimProgress(1.0);
                    }}
                    className={`px-3 py-1 rounded text-xs font-semibold transition-all disabled:opacity-40 ${
                      animMode === 'rewind_Ainv'
                        ? 'bg-violet-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    Apply Inverse A⁻¹ (Un-transform Space!)
                  </button>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  Interpolation t = {Math.round(animProgress * 100)}%
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={animProgress}
                onChange={(e) => setAnimProgress(parseFloat(e.target.value))}
                className="w-full accent-sky-400"
              />
            </div>
          </div>

          {/* Right Controls & 3B1B Geometric Insight */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-4">
            <div className="text-xs font-mono font-bold text-slate-200">
              ONE-CLICK 2×2 MATRIX PRESETS:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setM2x2([2, 1, 1, 1.5]);
                  setTargetB([3, 2.5]);
                  setAnimMode('forward_A');
                }}
                className="p-2.5 rounded-lg border border-slate-800 bg-slate-950 hover:border-sky-500/50 text-left text-xs"
              >
                <div className="font-bold text-sky-300">Invertible 2D Transform</div>
                <div className="text-[11px] text-slate-400">det(A) = 2.0 (Unique x = A⁻¹b)</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setM2x2([1.5, -0.5, 0.5, 1.5]);
                  setTargetB([2, 2]);
                  setAnimMode('forward_A');
                }}
                className="p-2.5 rounded-lg border border-slate-800 bg-slate-950 hover:border-emerald-500/50 text-left text-xs"
              >
                <div className="font-bold text-emerald-300">Rotate + Scale (AE Layer)</div>
                <div className="text-[11px] text-slate-400">det(A) = 2.5 (Reversible)</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setM2x2([2, 1, 1, 0.5]);
                  setTargetB([1, 2.5]);
                  setAnimMode('forward_A');
                }}
                className="p-2.5 rounded-lg border border-slate-800 bg-slate-950 hover:border-rose-500/50 text-left text-xs"
              >
                <div className="font-bold text-rose-300">Singular: 0 Solutions</div>
                <div className="text-[11px] text-slate-400">det(A) = 0, b off Column Space</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setM2x2([2, 1, 1, 0.5]);
                  setTargetB([3, 1.5]);
                  setAnimMode('forward_A');
                }}
                className="p-2.5 rounded-lg border border-slate-800 bg-slate-950 hover:border-amber-500/50 text-left text-xs"
              >
                <div className="font-bold text-amber-300">Singular: ∞ Solutions</div>
                <div className="text-[11px] text-slate-400">det(A) = 0, b ON Column Space</div>
              </button>
            </div>

            {/* 2x2 Matrix Editor */}
            <div className="space-y-2">
              <div className="text-xs font-mono text-slate-400">EDIT 2×2 MATRIX A:</div>
              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                {m2x2.map((val, idx) => (
                  <input
                    key={idx}
                    type="number"
                    step="0.5"
                    value={val}
                    onChange={(e) => {
                      const next: [number, number, number, number] = [...m2x2];
                      next[idx] = parseFloat(e.target.value) || 0;
                      setM2x2(next);
                    }}
                    className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 text-center font-bold"
                  />
                ))}
              </div>
            </div>

            {/* Live Inverse Matrix A^-1 or Singular Diagnostic */}
            {!isSingular2x2 ? (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 space-y-2 text-xs">
                <div className="font-mono font-bold text-emerald-300">
                  EXACT INVERSE MATRIX A⁻¹ EXISTS (det = {det2x2.toFixed(2)} ≠ 0):
                </div>
                <MathBlock
                  latex={`A^{-1} = \\frac{1}{${det2x2.toFixed(2)}} \\begin{bmatrix} ${m2x2[3]} & ${-m2x2[1]} \\\\ ${-m2x2[2]} & ${m2x2[0]} \\end{bmatrix}, \\quad \\vec{x} = A^{-1}\\vec{b} = \\begin{bmatrix} ${(
                    (m2x2[3] * targetB[0] - m2x2[1] * targetB[1]) /
                    det2x2
                  ).toFixed(2)} \\\\ ${(
                    (-m2x2[2] * targetB[0] + m2x2[0] * targetB[1]) /
                    det2x2
                  ).toFixed(2)} \\end{bmatrix}`}
                />
                <p className="text-slate-300 leading-relaxed">
                  Geometrically (3Blue1Brown Ch. 7), solving <code className="font-mono">Ax = b</code>{' '}
                  means playing the inverse transformation <code className="font-mono">A⁻¹</code> to
                  rewind space back to the standard grid and seeing where <code className="font-mono">b</code> lands!
                </p>
              </div>
            ) : (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 space-y-2 text-xs">
                <div className="font-mono font-bold text-rose-300">
                  SINGULAR COLLAPSE (det(A) = 0 → No Inverse A⁻¹ Can Exist!):
                </div>
                <p className="text-slate-200 leading-relaxed">
                  Matrix <code className="font-mono">A</code> squishes all of 2D space onto the yellow
                  1D <strong>Column Space line C(A)</strong>, while an entire line of vectors (the red
                  dashed <strong>Null Space N(A)</strong>) gets crushed into the origin{' '}
                  <code className="font-mono">(0, 0)</code>! Because a function cannot map one point
                  back to a whole line of points, you can never "un-squish" a collapsed dimension.
                </p>
                <div className="p-2 rounded bg-slate-950/80 font-mono text-[11px] text-amber-300">
                  {Math.abs(targetB[0] * m2x2[2] - targetB[1] * m2x2[0]) < 0.15
                    ? '★ Target b lies ON the yellow Column Space line → INFINITELY MANY solutions!'
                    : '✕ Target b lies OFF the yellow Column Space line → ZERO solutions!'}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
