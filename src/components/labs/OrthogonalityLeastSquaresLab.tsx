import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  RotateCcw,
  Sparkles,
  Layers,
  Eye,
  Plus,
  Trash2,
  CheckCircle2,
  StepForward
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface OrthogonalityLeastSquaresLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

interface DataPoint {
  t: number;
  b: number;
}

type FitDegree = 'linear' | 'quadratic';
type GsPresetKey = 'skewed_2d' | 'nearly_collinear_2d' | 'basis_3d';

const PRESET_POINTS: Record<'linear_motion' | 'gravity_arc' | 'outlier_stress', DataPoint[]> = {
  linear_motion: [
    { t: -2.0, b: -1.1 },
    { t: -1.0, b: 0.4 },
    { t: 0.0, b: 0.9 },
    { t: 1.0, b: 2.3 },
    { t: 2.0, b: 3.1 }
  ],
  gravity_arc: [
    { t: -2.0, b: -1.5 },
    { t: -1.0, b: 1.2 },
    { t: 0.0, b: 2.4 },
    { t: 1.0, b: 1.3 },
    { t: 2.0, b: -1.4 }
  ],
  outlier_stress: [
    { t: -2.0, b: -1.2 },
    { t: -1.0, b: -0.3 },
    { t: 0.0, b: 0.5 },
    { t: 1.0, b: 1.4 },
    { t: 1.8, b: -1.8 },
    { t: 2.2, b: 2.5 }
  ]
};

// Solve symmetric k x k system M * x = y via Gaussian elimination with partial pivoting
function solveSmallSystem(M_in: number[][], y_in: number[]): number[] {
  const k = y_in.length;
  const M = M_in.map(r => [...r]);
  const y = [...y_in];

  for (let col = 0; col < k; col++) {
    let piv = col;
    for (let r = col + 1; r < k; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
    }
    if (Math.abs(M[piv][col]) < 1e-10) continue;
    if (piv !== col) {
      [M[col], M[piv]] = [M[piv], M[col]];
      [y[col], y[piv]] = [y[piv], y[col]];
    }
    for (let r = col + 1; r < k; r++) {
      const f = M[r][col] / M[col][col];
      for (let c = col; c < k; c++) M[r][c] -= f * M[col][c];
      y[r] -= f * y[col];
    }
  }

  const x = new Array(k).fill(0);
  for (let i = k - 1; i >= 0; i--) {
    let s = y[i];
    for (let j = i + 1; j < k; j++) s -= M[i][j] * x[j];
    x[i] = Math.abs(M[i][i]) > 1e-10 ? s / M[i][i] : 0;
  }
  return x;
}

function dotN(u: number[], v: number[]): number {
  let s = 0;
  for (let i = 0; i < u.length; i++) s += u[i] * v[i];
  return s;
}

function normN(u: number[]): number {
  return Math.sqrt(dotN(u, u));
}

export const OrthogonalityLeastSquaresLab: React.FC<OrthogonalityLeastSquaresLabProps> = ({
  onStateChange,
  externalHintToggle
}) => {
  const [activeTab, setActiveTab] = useState<'least_squares' | 'gram_schmidt'>('least_squares');
  const [showHints, setShowHints] = useState<boolean>(false);

  // Tab 1: Least-Squares Fitter State
  const [points, setPoints] = useState<DataPoint[]>(PRESET_POINTS.linear_motion);
  const [fitDegree, setFitDegree] = useState<FitDegree>('linear');
  const [showErrorBoxes, setShowErrorBoxes] = useState<boolean>(true);
  const [draggingPointIdx, setDraggingPointIdx] = useState<number | null>(null);

  // Tab 2: Gram-Schmidt (A = QR) State
  const [gsPreset, setGsPreset] = useState<GsPresetKey>('skewed_2d');
  const [vecA2D, setVecA2D] = useState<[number, number]>([2.4, 0.8]);
  const [vecB2D, setVecB2D] = useState<[number, number]>([1.4, 2.2]);
  const [gsStep, setGsStep] = useState<0 | 1 | 2 | 3>(3);
  const [draggingGsVec, setDraggingGsVec] = useState<'a' | 'b' | null>(null);

  const lsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const gsCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHints(externalHintToggle);
    }
  }, [externalHintToggle]);

  // Tab 1 Calculations: Design Matrix A, A^T A, A^T b, x_hat, projection p = A x_hat, residual e = b - p
  const m = points.length;
  const nCols = fitDegree === 'linear' ? 2 : 3;
  const A: number[][] = points.map(pt =>
    fitDegree === 'linear' ? [1, pt.t] : [1, pt.t, pt.t * pt.t]
  );
  const bVec: number[] = points.map(pt => pt.b);

  const AtA: number[][] = Array.from({ length: nCols }, (_, i) =>
    Array.from({ length: nCols }, (__, j) => {
      let s = 0;
      for (let r = 0; r < m; r++) s += A[r][i] * A[r][j];
      return s;
    })
  );

  const Atb: number[] = Array.from({ length: nCols }, (_, i) => {
    let s = 0;
    for (let r = 0; r < m; r++) s += A[r][i] * bVec[r];
    return s;
  });

  const xHat = solveSmallSystem(AtA, Atb);
  const pVec = A.map(row => row.reduce((acc, val, j) => acc + val * xHat[j], 0));
  const eVec = bVec.map((bVal, i) => bVal - pVec[i]);
  const totalSqError = eVec.reduce((acc, eVal) => acc + eVal * eVal, 0);

  // Orthogonality check A^T * e
  const Ate: number[] = Array.from({ length: nCols }, (_, i) => {
    let s = 0;
    for (let r = 0; r < m; r++) s += A[r][i] * eVec[r];
    return s;
  });

  // Tab 2 Calculations: Gram-Schmidt A = QR (supports 2D interactive vectors or 3D 3x3 preset)
  const inputCols: number[][] =
    gsPreset === 'basis_3d'
      ? [
          [1, 2, 2],
          [2, 0, 1],
          [1, 1, 3]
        ]
      : [
          [vecA2D[0], vecA2D[1]],
          [vecB2D[0], vecB2D[1]]
        ];

  const kCols = inputCols.length;
  const dim = inputCols[0].length;
  const qCols: number[][] = [];
  const orthCols: number[][] = [];
  const Rmat: number[][] = Array.from({ length: kCols }, () => new Array(kCols).fill(0));

  for (let j = 0; j < kCols; j++) {
    let v = [...inputCols[j]];
    for (let i = 0; i < j; i++) {
      const r_ij = dotN(qCols[i], inputCols[j]);
      Rmat[i][j] = r_ij;
      v = v.map((val, idx) => val - r_ij * qCols[i][idx]);
    }
    orthCols.push(v);
    const r_jj = normN(v);
    Rmat[j][j] = r_jj;
    const q = r_jj > 1e-10 ? v.map(val => val / r_jj) : new Array(dim).fill(0);
    qCols.push(q);
  }

  // Compute Q^T Q matrix for live verification
  const QtQ: number[][] = Array.from({ length: kCols }, (_, i) =>
    Array.from({ length: kCols }, (__, j) => dotN(qCols[i], qCols[j]))
  );

  // Report state change to AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'least_squares') {
      const eqStr =
        fitDegree === 'linear'
          ? `y = ${xHat[0].toFixed(2)} + ${xHat[1].toFixed(2)}t`
          : `y = ${xHat[0].toFixed(2)} + ${xHat[1].toFixed(2)}t + ${xHat[2].toFixed(2)}t^2`;
      onStateChange(
        `Orthogonality & Least Squares Lab [Tab 1]: Fitting ${m} points with ${fitDegree} model (${eqStr}). Total squared error ||e||^2 = ${totalSqError.toFixed(4)}, orthogonality check A^T e = [${Ate.map(v => v.toFixed(4)).join(', ')}].`
      );
    } else {
      onStateChange(
        `Orthogonality & Least Squares Lab [Tab 2: Gram-Schmidt A=QR]: Preset=${gsPreset}, Step=${gsStep}/3. q1=[${qCols[0].map(v => v.toFixed(2)).join(', ')}], q2=[${qCols[1].map(v => v.toFixed(2)).join(', ')}], R=[[${Rmat[0][0].toFixed(2)}, ${Rmat[0][1].toFixed(2)}], [0, ${Rmat[1][1].toFixed(2)}]].`
      );
    }
  }, [activeTab, fitDegree, m, xHat, totalSqError, Ate, gsPreset, gsStep, qCols, Rmat, onStateChange]);

  // Preset handler for Tab 2
  const handleSelectGsPreset = (preset: GsPresetKey) => {
    setGsPreset(preset);
    setGsStep(3);
    if (preset === 'skewed_2d') {
      setVecA2D([2.4, 0.8]);
      setVecB2D([1.4, 2.2]);
    } else if (preset === 'nearly_collinear_2d') {
      setVecA2D([2.6, 1.0]);
      setVecB2D([2.2, 1.25]);
    }
  };

  // Render Tab 1 60 FPS Canvas (Least-Squares Fitter)
  useEffect(() => {
    if (activeTab !== 'least_squares') return;
    const canvas = lsCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h * 0.62;
    const scale = 68;

    const toScreen = (t: number, b: number): [number, number] => [
      cx + t * scale,
      cy - b * scale
    ];

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    // Coordinate grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
    ctx.lineWidth = 1;
    for (let g = -5; g <= 5; g++) {
      const [vx] = toScreen(g, 0);
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.lineTo(vx, h);
      ctx.stroke();

      const [, hy] = toScreen(0, g);
      ctx.beginPath();
      ctx.moveTo(0, hy);
      ctx.lineTo(w, hy);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('t (time / input)', w - 105, cy - 6);
    ctx.fillText('b (measured output)', cx + 8, 16);

    const evalCurve = (tVal: number): number => {
      if (fitDegree === 'linear') {
        return (xHat[0] || 0) + (xHat[1] || 0) * tVal;
      }
      return (xHat[0] || 0) + (xHat[1] || 0) * tVal + (xHat[2] || 0) * tVal * tVal;
    };

    // Draw Shaded Squared-Error Boxes & Vertical Residual Lines e_i = b_i - p_i
    points.forEach((pt, idx) => {
      const pVal = pVec[idx];
      const [sx, syData] = toScreen(pt.t, pt.b);
      const [, syFit] = toScreen(pt.t, pVal);
      const errPx = Math.abs(syData - syFit);

      if (showErrorBoxes && errPx > 2) {
        ctx.save();
        ctx.fillStyle = 'rgba(244, 63, 94, 0.14)';
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
        ctx.lineWidth = 1;
        const topY = Math.min(syData, syFit);
        ctx.fillRect(sx, topY, errPx, errPx);
        ctx.strokeRect(sx, topY, errPx, errPx);
        ctx.restore();
      }

      // Residual line e_i
      ctx.save();
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(sx, syFit);
      ctx.lineTo(sx, syData);
      ctx.stroke();
      ctx.restore();

      // Hint right-angle marker at projection point (t_i, p_i)
      if (showHints && errPx > 8) {
        ctx.save();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.5;
        const dir = syData < syFit ? -1 : 1;
        ctx.strokeRect(sx, dir < 0 ? syFit - 7 : syFit, 7, 7);
        ctx.restore();
      }

      // Projected point p_i on curve (emerald diamond)
      ctx.save();
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(sx, syFit, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Draw Best-Fit Curve y(t)
    ctx.save();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 3) {
      const tVal = (px - cx) / scale;
      const yVal = evalCurve(tVal);
      const [, sy] = toScreen(tVal, yVal);
      if (px === 0) ctx.moveTo(px, sy);
      else ctx.lineTo(px, sy);
    }
    ctx.stroke();
    ctx.restore();

    // Draw Draggable Data Points (t_i, b_i)
    points.forEach((pt, idx) => {
      const [sx, sy] = toScreen(pt.t, pt.b);
      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#38bdf8';
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(`P${idx + 1}(${pt.t.toFixed(1)},${pt.b.toFixed(1)})`, sx + 9, sy - 6);
      ctx.restore();
    });

    if (showHints) {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.5)';
      ctx.lineWidth = 1;
      ctx.fillRect(12, 12, 275, 48);
      ctx.strokeRect(12, 12, 275, 48);
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('Normal Equations: AᵀA x̂ = Aᵀb', 22, 30);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('Orthogonality: e = b − Ax̂ ⊥ C(A) (90°)', 22, 48);
      ctx.restore();
    }
  }, [activeTab, points, fitDegree, xHat, pVec, showErrorBoxes, showHints]);

  // Render Tab 2 60 FPS Canvas (Gram-Schmidt Step-by-Step Orthogonalizer)
  useEffect(() => {
    if (activeTab !== 'gram_schmidt') return;
    const canvas = gsCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w * 0.36;
    const cy = h * 0.65;
    const scale = 82;

    const toScreen = (x: number, y: number): [number, number] => [
      cx + x * scale,
      cy - y * scale
    ];

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
    ctx.lineWidth = 1;
    for (let g = -4; g <= 5; g++) {
      const [vx] = toScreen(g, 0);
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.lineTo(vx, h);
      ctx.stroke();

      const [, hy] = toScreen(0, g);
      ctx.beginPath();
      ctx.moveTo(0, hy);
      ctx.lineTo(w, hy);
      ctx.stroke();
    }

    // Unit circle (radius = 1.0) dashed reference
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Axes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    const drawVec = (
      vec: [number, number],
      color: string,
      label: string,
      dashed = false,
      draggable = false
    ) => {
      const [ex, ey] = toScreen(vec[0], vec[1]);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = dashed ? 2 : 3;
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      const angle = Math.atan2(ey - cy, ex - cx);
      const headLen = 10;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(
        ex - headLen * Math.cos(angle - Math.PI / 6),
        ey - headLen * Math.sin(angle - Math.PI / 6)
      );
      ctx.lineTo(
        ex - headLen * Math.cos(angle + Math.PI / 6),
        ey - headLen * Math.sin(angle + Math.PI / 6)
      );
      ctx.closePath();
      ctx.fill();

      if (draggable) {
        ctx.beginPath();
        ctx.arc(ex, ey, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = color;
        ctx.stroke();
      }

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(label, ex + 9, ey - 7);
      ctx.restore();
    };

    const a2: [number, number] =
      gsPreset === 'basis_3d' ? [1.8, 0.9] : [vecA2D[0], vecA2D[1]];
    const b2: [number, number] =
      gsPreset === 'basis_3d' ? [1.1, 2.2] : [vecB2D[0], vecB2D[1]];

    const normA = Math.hypot(a2[0], a2[1]) || 1;
    const q1_2d: [number, number] = [a2[0] / normA, a2[1] / normA];
    const r12 = q1_2d[0] * b2[0] + q1_2d[1] * b2[1];
    const projB: [number, number] = [r12 * q1_2d[0], r12 * q1_2d[1]];
    const B_orth: [number, number] = [b2[0] - projB[0], b2[1] - projB[1]];
    const normB = Math.hypot(B_orth[0], B_orth[1]) || 1;
    const q2_2d: [number, number] = [B_orth[0] / normB, B_orth[1] / normB];

    // Original vectors a and b
    drawVec(
      a2,
      'rgba(56, 189, 248, 0.55)',
      `a (${a2[0].toFixed(1)}, ${a2[1].toFixed(1)})`,
      false,
      gsPreset !== 'basis_3d'
    );
    drawVec(
      b2,
      'rgba(168, 85, 247, 0.65)',
      `b (${b2[0].toFixed(1)}, ${b2[1].toFixed(1)})`,
      false,
      gsPreset !== 'basis_3d'
    );

    // Step 1+: Unit vector q1 = a / ||a||
    if (gsStep >= 1) {
      drawVec(
        q1_2d,
        '#10b981',
        `q₁ (${q1_2d[0].toFixed(2)}, ${q1_2d[1].toFixed(2)})`
      );
    }

    // Step 2+: Projection p = (q1^T b) q1 and orthogonal component B = b - p
    if (gsStep >= 2) {
      const [px, py] = toScreen(projB[0], projB[1]);
      const [bx, by] = toScreen(b2[0], b2[1]);

      // Drop-line from b to projB on span(a)
      ctx.save();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.restore();

      // Draw orthogonal vector B = b - (q1^T b) q1 from origin
      drawVec(
        B_orth,
        '#f59e0b',
        `B = b − (q₁ᵀb)q₁`,
        true
      );
    }

    // Step 3: Normalized perpendicular unit vector q2 = B / ||B||
    if (gsStep >= 3) {
      drawVec(
        q2_2d,
        '#f43f5e',
        `q₂ (${q2_2d[0].toFixed(2)}, ${q2_2d[1].toFixed(2)})`
      );
    }

    // Right-angle 90 deg marker between q1 and q2 when hints enabled or step >= 2
    if (showHints && gsStep >= 2) {
      const sz = 14;
      const u1x = q1_2d[0] * sz;
      const u1y = -q1_2d[1] * sz;
      const u2x = q2_2d[0] * sz;
      const u2y = -q2_2d[1] * sz;

      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + u1x, cy + u1y);
      ctx.lineTo(cx + u1x + u2x, cy + u1y + u2y);
      ctx.lineTo(cx + u2x, cy + u2y);
      ctx.stroke();

      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText('90° (q₁ ⊥ q₂)', cx + u1x + u2x + 6, cy + u1y + u2y);
      ctx.restore();
    }
  }, [activeTab, gsPreset, vecA2D, vecB2D, gsStep, showHints]);

  // Mouse handlers for Tab 1 (Least-Squares scatter plot)
  const getLsCoords = (e: React.MouseEvent<HTMLCanvasElement>): [number, number] => {
    const canvas = lsCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const sy = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const cx = canvas.width / 2;
    const cy = canvas.height * 0.62;
    const scale = 68;
    const t = Math.round(((sx - cx) / scale) * 10) / 10;
    const b = Math.round(((cy - sy) / scale) * 10) / 10;
    return [
      Math.max(-3.5, Math.min(3.5, t)),
      Math.max(-2.5, Math.min(3.5, b))
    ];
  };

  const handleLsMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const [t, b] = getLsCoords(e);
    let bestIdx = -1;
    let bestDist = 0.4;
    points.forEach((pt, idx) => {
      const d = Math.hypot(pt.t - t, pt.b - b);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    if (bestIdx !== -1) {
      setDraggingPointIdx(bestIdx);
    } else if (points.length < 9) {
      setPoints(prev => [...prev, { t, b }]);
    }
  };

  const handleLsMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (draggingPointIdx === null) return;
    const [t, b] = getLsCoords(e);
    setPoints(prev =>
      prev.map((pt, idx) => (idx === draggingPointIdx ? { t, b } : pt))
    );
  };

  const handleLsMouseUp = () => {
    setDraggingPointIdx(null);
  };

  // Mouse handlers for Tab 2 (Gram-Schmidt 2D basis vectors)
  const getGsCoords = (e: React.MouseEvent<HTMLCanvasElement>): [number, number] => {
    const canvas = gsCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const sy = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const cx = canvas.width * 0.36;
    const cy = canvas.height * 0.65;
    const scale = 82;
    const wx = Math.round(((sx - cx) / scale) * 20) / 20;
    const wy = Math.round(((cy - sy) / scale) * 20) / 20;
    return [
      Math.max(-2.5, Math.min(3.5, wx)),
      Math.max(-2.0, Math.min(3.0, wy))
    ];
  };

  const handleGsMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gsPreset === 'basis_3d') return;
    const [wx, wy] = getGsCoords(e);
    const dA = Math.hypot(wx - vecA2D[0], wy - vecA2D[1]);
    const dB = Math.hypot(wx - vecB2D[0], wy - vecB2D[1]);
    if (dA < 0.45 && dA <= dB) {
      setDraggingGsVec('a');
    } else if (dB < 0.45) {
      setDraggingGsVec('b');
    }
  };

  const handleGsMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!draggingGsVec) return;
    const [wx, wy] = getGsCoords(e);
    if (draggingGsVec === 'a') {
      setVecA2D([wx, wy]);
    } else {
      setVecB2D([wx, wy]);
    }
  };

  const handleGsMouseUp = () => {
    setDraggingGsVec(null);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Orthogonality, Projections, Least Squares &amp; Gram-Schmidt (A = QR) Lab
            </h3>
            <p className="text-xs text-slate-400">
              MIT 18.06 Unit II · Normal Equations AᵀAx̂ = Aᵀb &amp; Step-by-Step Orthonormalization
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('least_squares')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'least_squares'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Tab 1: Projection &amp; Least-Squares Fitter
          </button>
          <button
            onClick={() => setActiveTab('gram_schmidt')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'gram_schmidt'
                ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <StepForward className="w-3.5 h-3.5" />
            Tab 2: Step-by-Step Gram-Schmidt (A = QR)
          </button>
          <button
            onClick={() => setShowHints(prev => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
              showHints
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            {showHints ? 'Hide Hints' : 'Show Hints'}
          </button>
        </div>
      </div>

      {activeTab === 'least_squares' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: 60 FPS Interactive Scatter & Residual Curve Canvas */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => {
                    setPoints(PRESET_POINTS.linear_motion);
                    setFitDegree('linear');
                  }}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-emerald-300 border border-emerald-500/30"
                >
                  Noisy Linear Motion
                </button>
                <button
                  onClick={() => {
                    setPoints(PRESET_POINTS.gravity_arc);
                    setFitDegree('quadratic');
                  }}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-sky-300 border border-sky-500/30"
                >
                  Parabolic Gravity Arc
                </button>
                <button
                  onClick={() => {
                    setPoints(PRESET_POINTS.outlier_stress);
                    setFitDegree('linear');
                  }}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-rose-300 border border-rose-500/30"
                >
                  Outlier Stress Test
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setFitDegree('linear')}
                  className={`px-2.5 py-1 rounded text-xs font-semibold ${
                    fitDegree === 'linear'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  Linear: y = C + Dt
                </button>
                <button
                  onClick={() => setFitDegree('quadratic')}
                  className={`px-2.5 py-1 rounded text-xs font-semibold ${
                    fitDegree === 'quadratic'
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  Quadratic: y = C + Dt + Et²
                </button>
              </div>
            </div>

            <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
              <canvas
                ref={lsCanvasRef}
                width={560}
                height={360}
                onMouseDown={handleLsMouseDown}
                onMouseMove={handleLsMouseMove}
                onMouseUp={handleLsMouseUp}
                onMouseLeave={handleLsMouseUp}
                className="w-full h-auto cursor-crosshair block"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>
                Drag blue points <strong className="text-sky-300">(tᵢ, bᵢ)</strong> or click empty space to add a point (up to 9)
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowErrorBoxes(prev => !prev)}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px]"
                >
                  {showErrorBoxes ? 'Hide Squared-Error Boxes' : 'Show Squared-Error Boxes'}
                </button>
                {points.length > 3 && (
                  <button
                    onClick={() => setPoints(prev => prev.slice(0, -1))}
                    className="px-2.5 py-1 rounded bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-[11px] flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" />
                    Remove Last Point
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Live Normal Equations A^T A, A^T b, x_hat, and A^T e = 0 Proof */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Best-Fit Least-Squares Solution x̂
                </span>
                <span className="text-xs font-mono text-rose-300 bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 rounded">
                  ||e||² = {totalSqError.toFixed(4)}
                </span>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5">
                <MathBlock
                  latex={
                    fitDegree === 'linear'
                      ? `\\hat{y}(t) = ${xHat[0].toFixed(3)} + (${xHat[1].toFixed(3)})\\,t`
                      : `\\hat{y}(t) = ${xHat[0].toFixed(3)} + (${xHat[1].toFixed(3)})\\,t + (${(xHat[2] || 0).toFixed(3)})\\,t^2`
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 space-y-1">
                  <div className="text-slate-400 font-sans font-semibold text-[11px]">
                    Matrix AᵀA ({nCols}×{nCols})
                  </div>
                  {AtA.map((row, rIdx) => (
                    <div key={rIdx} className="text-slate-200">
                      [{row.map(v => v.toFixed(2)).join(', ')}]
                    </div>
                  ))}
                </div>
                <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 space-y-1">
                  <div className="text-slate-400 font-sans font-semibold text-[11px]">
                    Vector Aᵀb &amp; Optimal x̂
                  </div>
                  <div className="text-sky-300">
                    Aᵀb = [{Atb.map(v => v.toFixed(2)).join(', ')}]ᵀ
                  </div>
                  <div className="text-emerald-300 font-bold">
                    x̂ = [{xHat.map(v => v.toFixed(3)).join(', ')}]ᵀ
                  </div>
                </div>
              </div>

              {/* Orthogonality Check A^T e = 0 */}
              <div className="bg-emerald-950/25 border border-emerald-500/30 rounded-lg p-3 space-y-1.5 text-xs">
                <div className="font-semibold text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Orthogonality Verification: e = b − Ax̂ ⊥ C(A)
                </div>
                <p className="text-slate-300 text-[11px]">
                  Because p = Ax̂ is the orthogonal projection of b onto C(A), the residual error vector e lies in the Left Null Space N(Aᵀ):
                </p>
                <div className="font-mono text-emerald-200 bg-slate-950/70 rounded px-2.5 py-1.5 text-[11px]">
                  Aᵀe = [{Ate.map(v => (Math.abs(v) < 1e-6 ? '0.0000' : v.toFixed(4))).join(', ')}]ᵀ = 0 ✓
                </div>
              </div>

              {showHints && (
                <div className="bg-amber-950/25 border border-amber-500/40 rounded-lg p-3 text-xs text-amber-100 space-y-1">
                  <div className="font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    MIT 18.06 Subspace Geometry
                  </div>
                  <p>
                    In ℝᵐ (with m={m} data points), vector b does not lie in the {nCols}D Column Space C(A). The Normal Equations Aᵀ(b − Ax̂) = 0 project b perpendicularly onto p = Ax̂ ∈ C(A)!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: STEP-BY-STEP GRAM-SCHMIDT (A = QR) ORTHOGONALIZER */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => handleSelectGsPreset('skewed_2d')}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold border ${
                    gsPreset === 'skewed_2d'
                      ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  Skewed 2D Basis (Drag a, b)
                </button>
                <button
                  onClick={() => handleSelectGsPreset('nearly_collinear_2d')}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold border ${
                    gsPreset === 'nearly_collinear_2d'
                      ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  Nearly Collinear Basis
                </button>
                <button
                  onClick={() => handleSelectGsPreset('basis_3d')}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold border ${
                    gsPreset === 'basis_3d'
                      ? 'bg-purple-500/25 border-purple-400 text-purple-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  3-Vector 3D Basis (3×3 QR)
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setGsStep(1)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold ${
                    gsStep === 1
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  Step 1: q₁
                </button>
                <button
                  onClick={() => setGsStep(2)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold ${
                    gsStep === 2
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  Step 2: B = b − proj
                </button>
                <button
                  onClick={() => setGsStep(3)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold ${
                    gsStep === 3
                      ? 'bg-rose-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  Step 3: q₂ = B/||B||
                </button>
                <button
                  onClick={() => setGsStep(0)}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px]"
                  title="Reset Steps"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
              <canvas
                ref={gsCanvasRef}
                width={560}
                height={350}
                onMouseDown={handleGsMouseDown}
                onMouseMove={handleGsMouseMove}
                onMouseUp={handleGsMouseUp}
                onMouseLeave={handleGsMouseUp}
                className="w-full h-auto cursor-grab active:cursor-grabbing block"
              />
            </div>

            <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3">
              <MathBlock
                latex={`\\vec{q}_1 = \\frac{\\vec{a}}{\\|\\vec{a}\\|}, \\qquad \\vec{B} = \\vec{b} - (\\vec{q}_1^T \\vec{b})\\vec{q}_1, \\qquad \\vec{q}_2 = \\frac{\\vec{B}}{\\|\\vec{B}\\|}`}
              />
            </div>
          </div>

          {/* Right Column: Live Q, R, Q^T Q = I, and QR = A Readouts */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
              <div className="font-bold uppercase tracking-wider text-sky-400">
                Gram-Schmidt Factorization A = Q R
              </div>

              <div className="grid grid-cols-2 gap-3 font-mono">
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 space-y-1">
                  <div className="text-emerald-400 font-sans font-semibold text-[11px]">
                    Orthonormal Matrix Q
                  </div>
                  {Array.from({ length: dim }, (_, rIdx) => (
                    <div key={rIdx} className="text-slate-200">
                      [{qCols.map(col => col[rIdx].toFixed(3)).join(', ')}]
                    </div>
                  ))}
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 space-y-1">
                  <div className="text-amber-300 font-sans font-semibold text-[11px]">
                    Upper-Triangular R = QᵀA
                  </div>
                  {Rmat.map((row, rIdx) => (
                    <div key={rIdx} className="text-slate-200">
                      [{row.map(v => v.toFixed(3)).join(', ')}]
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-emerald-950/25 border border-emerald-500/30 rounded-lg p-3 space-y-1.5">
                <div className="font-semibold text-emerald-300 flex items-center justify-between">
                  <span>Orthonormality Check: QᵀQ = I</span>
                  <span className="font-mono text-[11px]">qᵢᵀqⱼ = δᵢⱼ ✓</span>
                </div>
                <div className="font-mono text-[11px] text-emerald-200 bg-slate-950/70 rounded p-2 space-y-0.5">
                  {QtQ.map((row, rIdx) => (
                    <div key={rIdx}>
                      [{row.map(v => (Math.abs(v) < 1e-6 ? '0.000' : v.toFixed(3))).join(', ')}]
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-3 space-y-1 text-[11px] text-slate-300">
                <div className="font-semibold text-sky-300">
                  Why A = QR Simplifies Least Squares:
                </div>
                <p>
                  Substituting A = QR into AᵀAx̂ = Aᵀb gives Rᵀ(QᵀQ)Rx̂ = RᵀQᵀb. Since QᵀQ = I, cancelling Rᵀ reduces the Normal Equations to simple back-substitution: <strong>R x̂ = Qᵀ b</strong>!
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrthogonalityLeastSquaresLab;
