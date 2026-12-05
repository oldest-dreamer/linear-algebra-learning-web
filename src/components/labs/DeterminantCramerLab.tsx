import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  RotateCcw,
  Sparkles,
  Layers,
  ArrowRightLeft,
  Scaling,
  PlusCircle,
  AlertTriangle,
  Eye,
  Calculator
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface DeterminantCramerLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type Vec2 = [number, number];
type Mat2 = [[number, number], [number, number]];
type Mat3 = [
  [number, number, number],
  [number, number, number],
  [number, number, number]
];

const INITIAL_MAT3: Mat3 = [
  [2, 1, -1],
  [1, 3, 2],
  [3, -1, 4]
];

function det2(m: Mat2): number {
  return m[0][0] * m[1][1] - m[0][1] * m[1][0];
}

function mul2(A: Mat2, B: Mat2): Mat2 {
  return [
    [
      A[0][0] * B[0][0] + A[0][1] * B[1][0],
      A[0][0] * B[0][1] + A[0][1] * B[1][1]
    ],
    [
      A[1][0] * B[0][0] + A[1][1] * B[1][0],
      A[1][0] * B[0][1] + A[1][1] * B[1][1]
    ]
  ];
}

function cofactor3(m: Mat3, r: number, c: number): { minor: number; sign: number; cofactor: number; subMatrix: Mat2 } {
  const rows = [0, 1, 2].filter(i => i !== r);
  const cols = [0, 1, 2].filter(j => j !== c);
  const sub: Mat2 = [
    [m[rows[0]][cols[0]], m[rows[0]][cols[1]]],
    [m[rows[1]][cols[0]], m[rows[1]][cols[1]]]
  ];
  const minor = det2(sub);
  const sign = (r + c) % 2 === 0 ? 1 : -1;
  return {
    minor,
    sign,
    cofactor: sign * minor,
    subMatrix: sub
  };
}

function det3(m: Mat3): number {
  let sum = 0;
  for (let c = 0; c < 3; c++) {
    const { cofactor } = cofactor3(m, 0, c);
    sum += m[0][c] * cofactor;
  }
  return sum;
}

export const DeterminantCramerLab: React.FC<DeterminantCramerLabProps> = ({
  onStateChange,
  externalHintToggle
}) => {
  const [activeTab, setActiveTab] = useState<'area_props' | 'cramer'>('area_props');
  const [showHints, setShowHints] = useState<boolean>(false);

  // Tab 1: 2D Matrix A = [i_hat | j_hat] and optional second matrix B for det(AB) = det(A)det(B)
  const [iHat, setIHat] = useState<Vec2>([2.0, 0.5]);
  const [jHat, setJHat] = useState<Vec2>([0.5, 1.5]);
  const [showProductMode, setShowProductMode] = useState<boolean>(false);
  const [matB, setMatB] = useState<Mat2>([
    [1.2, -0.6],
    [0.5, 1.0]
  ]);
  const [draggingHandle, setDraggingHandle] = useState<'i' | 'j' | null>(null);

  // Tab 1: 3x3 Row Operation Property Tester & Cofactor Expansion Stepper
  const [mat3, setMat3] = useState<Mat3>(INITIAL_MAT3);
  const [rowOpLog, setRowOpLog] = useState<string>(
    'Initial 3x3 matrix loaded. Try swapping rows, scaling a row, or adding a row multiple!'
  );
  const [expansionMode, setExpansionMode] = useState<'row' | 'col'>('row');
  const [expansionIndex, setExpansionIndex] = useState<number>(0);

  // Tab 2: Geometric Cramer's Rule
  const [cramerA, setCramerA] = useState<Mat2>([
    [2.0, -1.0],
    [1.0, 1.5]
  ]);
  const [cramerB, setCramerB] = useState<Vec2>([2.5, 2.0]);
  const [draggingCramerB, setDraggingCramerB] = useState<boolean>(false);
  const [cramerFocusVar, setCramerFocusVar] = useState<'x' | 'y' | 'both'>('both');

  const areaCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cramerInputCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cramerOutputCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHints(externalHintToggle);
    }
  }, [externalHintToggle]);

  const matA: Mat2 = [
    [iHat[0], jHat[0]],
    [iHat[1], jHat[1]]
  ];
  const currentDetA = det2(matA);
  const currentDetB = det2(matB);
  const matAB = mul2(matA, matB);
  const currentDetAB = det2(matAB);
  const currentDet3 = det3(mat3);

  // Cramer calculations
  const cramerDetA = det2(cramerA);
  const cramerB1: Mat2 = [
    [cramerB[0], cramerA[0][1]],
    [cramerB[1], cramerA[1][1]]
  ];
  const cramerB2: Mat2 = [
    [cramerA[0][0], cramerB[0]],
    [cramerA[1][0], cramerB[1]]
  ];
  const detB1 = det2(cramerB1);
  const detB2 = det2(cramerB2);
  const isCramerSingular = Math.abs(cramerDetA) < 1e-4;
  const cramerX = isCramerSingular ? 0 : detB1 / cramerDetA;
  const cramerY = isCramerSingular ? 0 : detB2 / cramerDetA;

  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'area_props') {
      onStateChange(
        `Determinant Lab [Tab 1: Signed Area & Properties]: A = [[${iHat[0].toFixed(2)}, ${jHat[0].toFixed(2)}], [${iHat[1].toFixed(2)}, ${jHat[1].toFixed(2)}]], det(A) = ${currentDetA.toFixed(3)} (${
          Math.abs(currentDetA) < 1e-3
            ? 'Singular Collapse'
            : currentDetA > 0
            ? 'Orientation Preserved'
            : 'Orientation Flipped'
        }). 3x3 det = ${currentDet3.toFixed(2)} (${rowOpLog}).`
      );
    } else {
      onStateChange(
        `Determinant Lab [Tab 2: Geometric Cramer's Rule]: A = [[${cramerA[0][0].toFixed(2)}, ${cramerA[0][1].toFixed(2)}], [${cramerA[1][0].toFixed(2)}, ${cramerA[1][1].toFixed(2)}]], b = [${cramerB[0].toFixed(2)}, ${cramerB[1].toFixed(2)}]. det(A)=${cramerDetA.toFixed(2)}, det(B1)=${detB1.toFixed(2)}, det(B2)=${detB2.toFixed(2)} => x=${cramerX.toFixed(3)}, y=${cramerY.toFixed(3)}.`
      );
    }
  }, [
    activeTab,
    iHat,
    jHat,
    currentDetA,
    currentDet3,
    rowOpLog,
    cramerA,
    cramerB,
    cramerDetA,
    detB1,
    detB2,
    cramerX,
    cramerY,
    onStateChange
  ]);

  // Preset handlers for Tab 1 (2D Canvas)
  const apply2DPreset = (
    type: 'stretch' | 'shear' | 'mirror' | 'collapse' | 'product'
  ) => {
    if (type === 'stretch') {
      setIHat([2.5, 0.0]);
      setJHat([0.0, 1.5]);
      setShowProductMode(false);
    } else if (type === 'shear') {
      setIHat([1.0, 0.0]);
      setJHat([1.5, 1.0]);
      setShowProductMode(false);
    } else if (type === 'mirror') {
      setIHat([0.5, 1.8]);
      setJHat([1.8, 0.5]);
      setShowProductMode(false);
    } else if (type === 'collapse') {
      setIHat([2.0, 1.0]);
      setJHat([-1.0, -0.5]);
      setShowProductMode(false);
    } else if (type === 'product') {
      setIHat([1.8, 0.4]);
      setJHat([-0.3, 1.4]);
      setMatB([
        [1.2, 0.5],
        [-0.4, 1.1]
      ]);
      setShowProductMode(true);
    }
  };

  // Row operations on 3x3 Matrix
  const handleSwapRows3x3 = (r1: number, r2: number) => {
    const before = det3(mat3);
    const next: Mat3 = [
      [...mat3[0]] as [number, number, number],
      [...mat3[1]] as [number, number, number],
      [...mat3[2]] as [number, number, number]
    ];
    const tmp = next[r1];
    next[r1] = next[r2];
    next[r2] = tmp;
    const after = det3(next);
    setMat3(next);
    setRowOpLog(
      `Row Swap R${r1 + 1} <-> R${r2 + 1}: det flipped sign from ${before.toFixed(1)} to ${after.toFixed(1)} (det -> -det)`
    );
  };

  const handleScaleRow3x3 = (r: number, factor: number) => {
    const before = det3(mat3);
    const next: Mat3 = [
      [...mat3[0]] as [number, number, number],
      [...mat3[1]] as [number, number, number],
      [...mat3[2]] as [number, number, number]
    ];
    next[r] = [next[r][0] * factor, next[r][1] * factor, next[r][2] * factor];
    const after = det3(next);
    setMat3(next);
    setRowOpLog(
      `Scaled Row R${r + 1} by k=${factor}: det scaled from ${before.toFixed(1)} to ${after.toFixed(1)} (det -> k*det)`
    );
  };

  const handleAddRowMultiple3x3 = (srcRow: number, dstRow: number, mult: number) => {
    const before = det3(mat3);
    const next: Mat3 = [
      [...mat3[0]] as [number, number, number],
      [...mat3[1]] as [number, number, number],
      [...mat3[2]] as [number, number, number]
    ];
    next[dstRow] = [
      next[dstRow][0] + mult * next[srcRow][0],
      next[dstRow][1] + mult * next[srcRow][1],
      next[dstRow][2] + mult * next[srcRow][2]
    ];
    const after = det3(next);
    setMat3(next);
    setRowOpLog(
      `Elimination R${dstRow + 1} <- R${dstRow + 1} + (${mult})R${srcRow + 1}: det is INVARIANT (${before.toFixed(1)} -> ${after.toFixed(1)})!`
    );
  };

  const handleReset3x3 = () => {
    setMat3(INITIAL_MAT3);
    setRowOpLog('Reset 3x3 matrix to initial state.');
  };

  // Render Tab 1 60 FPS Canvas
  useEffect(() => {
    if (activeTab !== 'area_props') return;
    const canvas = areaCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2;
    const scale = 64; // 64px per unit

    const toScreen = (x: number, y: number): [number, number] => [
      cx + x * scale,
      cy - y * scale
    ];

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);

    // Subtle background Cartesian grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
    ctx.lineWidth = 1;
    for (let g = -6; g <= 6; g++) {
      const [vx] = toScreen(g, 0);
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.lineTo(vx, height);
      ctx.stroke();

      const [, hy] = toScreen(0, g);
      ctx.beginPath();
      ctx.moveTo(0, hy);
      ctx.lineTo(width, hy);
      ctx.stroke();
    }

    // Warped grid lines spanned by iHat and jHat
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 1;
    for (let k = -4; k <= 4; k++) {
      const [x1, y1] = toScreen(
        k * iHat[0] - 4 * jHat[0],
        k * iHat[1] - 4 * jHat[1]
      );
      const [x2, y2] = toScreen(
        k * iHat[0] + 4 * jHat[0],
        k * iHat[1] + 4 * jHat[1]
      );
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      const [x3, y3] = toScreen(
        -4 * iHat[0] + k * jHat[0],
        -4 * iHat[1] + k * jHat[1]
      );
      const [x4, y4] = toScreen(
        4 * iHat[0] + k * jHat[0],
        4 * iHat[1] + k * jHat[1]
      );
      ctx.beginPath();
      ctx.moveTo(x3, y3);
      ctx.lineTo(x4, y4);
      ctx.stroke();
    }

    // Main axes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(width, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, height);
    ctx.stroke();

    // Reference unit square [0,1]x[0,1] dashed outline
    const [u0x, u0y] = toScreen(0, 0);
    const [u1x, u1y] = toScreen(1, 0);
    const [u2x, u2y] = toScreen(1, 1);
    const [u3x, u3y] = toScreen(0, 1);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.05)';
    ctx.beginPath();
    ctx.moveTo(u0x, u0y);
    ctx.lineTo(u1x, u1y);
    ctx.lineTo(u2x, u2y);
    ctx.lineTo(u3x, u3y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // If product mode is active, draw the AB parallelogram in violet dashed outline
    if (showProductMode) {
      const abI: Vec2 = [matAB[0][0], matAB[1][0]];
      const abJ: Vec2 = [matAB[0][1], matAB[1][1]];
      const [p0x, p0y] = toScreen(0, 0);
      const [p1x, p1y] = toScreen(abI[0], abI[1]);
      const [p2x, p2y] = toScreen(abI[0] + abJ[0], abI[1] + abJ[1]);
      const [p3x, p3y] = toScreen(abJ[0], abJ[1]);

      ctx.save();
      ctx.fillStyle = 'rgba(168, 85, 247, 0.18)';
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(p0x, p0y);
      ctx.lineTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Transformed Parallelogram for A
    const [p0x, p0y] = toScreen(0, 0);
    const [p1x, p1y] = toScreen(iHat[0], iHat[1]);
    const [p2x, p2y] = toScreen(iHat[0] + jHat[0], iHat[1] + jHat[1]);
    const [p3x, p3y] = toScreen(jHat[0], jHat[1]);

    const isSingular = Math.abs(currentDetA) < 0.03;
    const isPositive = currentDetA >= 0.03;

    ctx.save();
    if (isSingular) {
      ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.strokeStyle = '#f59e0b';
    } else if (isPositive) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.24)';
      ctx.strokeStyle = '#10b981';
    } else {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.26)';
      ctx.strokeStyle = '#f43f5e';
    }
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p0x, p0y);
    ctx.lineTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.lineTo(p3x, p3y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Draw orientation arc from iHat to jHat when hints or always subtly
    const angleI = Math.atan2(iHat[1], iHat[0]);
    const angleJ = Math.atan2(jHat[1], jHat[0]);
    if (!isSingular) {
      const midX = (iHat[0] + jHat[0]) * 0.45;
      const midY = (iHat[1] + jHat[1]) * 0.45;
      const [lblX, lblY] = toScreen(midX, midY);
      ctx.fillStyle = isPositive ? '#6ee7b7' : '#fda4af';
      ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`det(A) = ${currentDetA.toFixed(2)}`, lblX, lblY);
      if (showHints) {
        ctx.font = '11px ui-sans-serif, system-ui';
        ctx.fillText(
          isPositive ? 'CCW (Right-Hand Rule)' : 'CW (Orientation Flipped!)',
          lblX,
          lblY + 16
        );
      }
    }

    // Helper to draw vector arrow + draggable handle
    const drawVector = (vec: Vec2, color: string, label: string) => {
      const [ex, ey] = toScreen(vec[0], vec[1]);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      const angle = Math.atan2(ey - cy, ex - cx);
      const headLen = 10;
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

      // Draggable circular ring
      ctx.beginPath();
      ctx.arc(ex, ey, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = color;
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(
        `${label} (${vec[0].toFixed(1)}, ${vec[1].toFixed(1)})`,
        ex + 10,
        ey - 8
      );
      ctx.restore();
    };

    drawVector(iHat, '#22c55e', 'î');
    drawVector(jHat, '#ef4444', 'ĵ');

    // Hint overlay showing angle sweep
    if (showHints && !isSingular) {
      ctx.save();
      ctx.strokeStyle = isPositive ? '#34d399' : '#fb7185';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 34, -angleI, -angleJ, isPositive);
      ctx.stroke();
      ctx.restore();
    }
  }, [activeTab, iHat, jHat, currentDetA, showProductMode, matAB, showHints]);

  // Render Tab 2 Dual Canvases (Geometric Cramer's Rule)
  useEffect(() => {
    if (activeTab !== 'cramer') return;
    const inCanvas = cramerInputCanvasRef.current;
    const outCanvas = cramerOutputCanvasRef.current;
    if (!inCanvas || !outCanvas) return;
    const inCtx = inCanvas.getContext('2d');
    const outCtx = outCanvas.getContext('2d');
    if (!inCtx || !outCtx) return;

    const w = inCanvas.width;
    const h = inCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = 48;

    const toScreen = (x: number, y: number): [number, number] => [
      cx + x * scale,
      cy - y * scale
    ];

    const drawGridAndAxes = (ctx: CanvasRenderingContext2D) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#070b14';
      ctx.fillRect(0, 0, w, h);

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

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, cy);
      ctx.lineTo(w, cy);
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, h);
      ctx.stroke();
    };

    const drawParallelogram = (
      ctx: CanvasRenderingContext2D,
      v1: Vec2,
      v2: Vec2,
      fill: string,
      stroke: string,
      label: string
    ) => {
      const [p0x, p0y] = toScreen(0, 0);
      const [p1x, p1y] = toScreen(v1[0], v1[1]);
      const [p2x, p2y] = toScreen(v1[0] + v2[0], v1[1] + v2[1]);
      const [p3x, p3y] = toScreen(v2[0], v2[1]);

      ctx.save();
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p0x, p0y);
      ctx.lineTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const [mx, my] = toScreen((v1[0] + v2[0]) * 0.5, (v1[1] + v2[1]) * 0.5);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, mx, my);
      ctx.restore();
    };

    const drawArrow = (
      ctx: CanvasRenderingContext2D,
      vec: Vec2,
      color: string,
      label: string,
      draggable = false
    ) => {
      const [ex, ey] = toScreen(vec[0], vec[1]);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      const angle = Math.atan2(ey - cy, ex - cx);
      const headLen = 9;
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
      ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(label, ex + 8, ey - 6);
      ctx.restore();
    };

    // 1. INPUT SPACE CANVAS
    drawGridAndAxes(inCtx);
    const unitI: Vec2 = [1, 0];
    const unitJ: Vec2 = [0, 1];
    const xVec: Vec2 = [cramerX, cramerY];

    // Unit square [i, j] area = 1
    drawParallelogram(
      inCtx,
      unitI,
      unitJ,
      'rgba(148, 163, 184, 0.12)',
      'rgba(148, 163, 184, 0.4)',
      'Area=1'
    );

    if (!isCramerSingular) {
      if (cramerFocusVar === 'x' || cramerFocusVar === 'both') {
        drawParallelogram(
          inCtx,
          xVec,
          unitJ,
          'rgba(56, 189, 248, 0.24)',
          '#38bdf8',
          `Area([x,ĵ]) = x = ${cramerX.toFixed(2)}`
        );
      }
      if (cramerFocusVar === 'y' || cramerFocusVar === 'both') {
        drawParallelogram(
          inCtx,
          unitI,
          xVec,
          'rgba(168, 85, 247, 0.24)',
          '#a855f7',
          `Area([î,x]) = y = ${cramerY.toFixed(2)}`
        );
      }
    }

    drawArrow(inCtx, unitI, '#22c55e', 'î(1,0)');
    drawArrow(inCtx, unitJ, '#ef4444', 'ĵ(0,1)');
    if (!isCramerSingular) {
      drawArrow(
        inCtx,
        xVec,
        '#facc15',
        `x(${cramerX.toFixed(2)}, ${cramerY.toFixed(2)})`
      );
    }

    // 2. OUTPUT SPACE CANVAS
    drawGridAndAxes(outCtx);
    const a1: Vec2 = [cramerA[0][0], cramerA[1][0]];
    const a2: Vec2 = [cramerA[0][1], cramerA[1][1]];

    // Base parallelogram [a1, a2] with area det(A)
    drawParallelogram(
      outCtx,
      a1,
      a2,
      'rgba(16, 185, 129, 0.16)',
      'rgba(16, 185, 129, 0.6)',
      `det(A)=${cramerDetA.toFixed(2)}`
    );

    if (cramerFocusVar === 'x' || cramerFocusVar === 'both') {
      drawParallelogram(
        outCtx,
        cramerB,
        a2,
        'rgba(56, 189, 248, 0.25)',
        '#38bdf8',
        `det(B₁)=${detB1.toFixed(2)}`
      );
    }
    if (cramerFocusVar === 'y' || cramerFocusVar === 'both') {
      drawParallelogram(
        outCtx,
        a1,
        cramerB,
        'rgba(168, 85, 247, 0.25)',
        '#a855f7',
        `det(B₂)=${detB2.toFixed(2)}`
      );
    }

    drawArrow(outCtx, a1, '#22c55e', 'a₁=Aî');
    drawArrow(outCtx, a2, '#ef4444', 'a₂=Aĵ');
    drawArrow(
      outCtx,
      cramerB,
      '#facc15',
      `b(${cramerB[0].toFixed(1)}, ${cramerB[1].toFixed(1)})`,
      true
    );
  }, [
    activeTab,
    cramerA,
    cramerB,
    cramerDetA,
    detB1,
    detB2,
    cramerX,
    cramerY,
    isCramerSingular,
    cramerFocusVar
  ]);

  // Pointer handlers for Tab 1 Canvas
  const getWorldCoords = (
    e: React.MouseEvent<HTMLCanvasElement>,
    canvas: HTMLCanvasElement,
    scale: number
  ): Vec2 => {
    const rect = canvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const sy = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const wx = Math.round(((sx - cx) / scale) * 10) / 10;
    const wy = Math.round(((cy - sy) / scale) * 10) / 10;
    return [
      Math.max(-3.5, Math.min(3.5, wx)),
      Math.max(-3.0, Math.min(3.0, wy))
    ];
  };

  const handleAreaMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = areaCanvasRef.current;
    if (!canvas) return;
    const [wx, wy] = getWorldCoords(e, canvas, 64);
    const distI = Math.hypot(wx - iHat[0], wy - iHat[1]);
    const distJ = Math.hypot(wx - jHat[0], wy - jHat[1]);
    if (distI < 0.45 && distI <= distJ) {
      setDraggingHandle('i');
    } else if (distJ < 0.45) {
      setDraggingHandle('j');
    }
  };

  const handleAreaMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!draggingHandle || !areaCanvasRef.current) return;
    const [wx, wy] = getWorldCoords(e, areaCanvasRef.current, 64);
    if (draggingHandle === 'i') {
      setIHat([wx, wy]);
    } else {
      setJHat([wx, wy]);
    }
  };

  const handleAreaMouseUp = () => {
    setDraggingHandle(null);
  };

  // Pointer handlers for Tab 2 Output Canvas (dragging vector b)
  const handleCramerMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = cramerOutputCanvasRef.current;
    if (!canvas) return;
    const [wx, wy] = getWorldCoords(e, canvas, 48);
    const distB = Math.hypot(wx - cramerB[0], wy - cramerB[1]);
    if (distB < 0.6) {
      setDraggingCramerB(true);
    }
  };

  const handleCramerMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!draggingCramerB || !cramerOutputCanvasRef.current) return;
    const [wx, wy] = getWorldCoords(e, cramerOutputCanvasRef.current, 48);
    setCramerB([wx, wy]);
  };

  const handleCramerMouseUp = () => {
    setDraggingCramerB(false);
  };

  // Compute Cofactor Expansion items for chosen row/column of 3x3 matrix
  const expansionTerms = [0, 1, 2].map(idx => {
    const r = expansionMode === 'row' ? expansionIndex : idx;
    const c = expansionMode === 'row' ? idx : expansionIndex;
    const entry = mat3[r][c];
    const { minor, sign, cofactor, subMatrix } = cofactor3(mat3, r, c);
    return {
      r,
      c,
      entry,
      minor,
      sign,
      cofactor,
      subMatrix,
      termValue: entry * cofactor
    };
  });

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
              Determinants, Signed Volume &amp; Geometric Cramer&apos;s Rule Lab
            </h3>
            <p className="text-xs text-slate-400">
              3Blue1Brown Ch. 6 &amp; 12 + MIT 18.06 Row-Op Properties &amp; Cofactor Stepper
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('area_props')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'area_props'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Tab 1: Signed Area &amp; 3x3 Row/Cofactor Lab
          </button>
          <button
            onClick={() => setActiveTab('cramer')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'cramer'
                ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            Tab 2: Geometric Cramer&apos;s Rule (3B1B Ch. 12)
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

      {activeTab === 'area_props' ? (
        <div className="space-y-6">
          {/* Top Section: 2D Signed Area & Orientation Flip Canvas */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Drag <span className="text-emerald-400">î (Green)</span> or{' '}
                  <span className="text-rose-400">ĵ (Red)</span> to Warp 2D Area
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => apply2DPreset('stretch')}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-slate-200 border border-slate-700"
                  >
                    Stretch (det=3.75)
                  </button>
                  <button
                    onClick={() => apply2DPreset('shear')}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-emerald-300 border border-emerald-500/30"
                  >
                    Shear (det=1.00)
                  </button>
                  <button
                    onClick={() => apply2DPreset('mirror')}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-rose-300 border border-rose-500/30"
                  >
                    Mirror Flip (det&lt;0)
                  </button>
                  <button
                    onClick={() => apply2DPreset('collapse')}
                    className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-amber-300 border border-amber-500/30"
                  >
                    Singular Collapse (det=0)
                  </button>
                  <button
                    onClick={() => apply2DPreset('product')}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium border ${
                      showProductMode
                        ? 'bg-purple-500/30 border-purple-400 text-purple-200'
                        : 'bg-slate-800 hover:bg-slate-700 text-purple-300 border-purple-500/30'
                    }`}
                  >
                    det(AB) = det(A)det(B)
                  </button>
                </div>
              </div>

              <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                <canvas
                  ref={areaCanvasRef}
                  width={560}
                  height={360}
                  onMouseDown={handleAreaMouseDown}
                  onMouseMove={handleAreaMouseMove}
                  onMouseUp={handleAreaMouseUp}
                  onMouseLeave={handleAreaMouseUp}
                  className="w-full h-auto cursor-grab active:cursor-grabbing block"
                />

                {Math.abs(currentDetA) < 0.03 && (
                  <div className="absolute top-3 left-3 right-3 bg-amber-500/20 border border-amber-500/60 backdrop-blur-sm rounded-lg px-3 py-2 flex items-center gap-2 text-amber-200 text-xs">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      <strong>Dimensional Collapse (det(A) = 0):</strong> î and ĵ are collinear! All of ℝ² squishes onto a 1D line, so A is singular (non-invertible).
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Right Panel: Live Readouts & det(AB) verification */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    2×2 Matrix A = [î | ĵ]
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                      Math.abs(currentDetA) < 0.03
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : currentDetA > 0
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    }`}
                  >
                    {Math.abs(currentDetA) < 0.03
                      ? 'SINGULAR (det = 0)'
                      : currentDetA > 0
                      ? 'ORIENTATION PRESERVED (det > 0)'
                      : 'ORIENTATION FLIPPED (det < 0)'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 space-y-1.5">
                    <div className="text-xs font-semibold text-emerald-400">
                      Column 1 (î)
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="number"
                        step="0.1"
                        value={iHat[0]}
                        onChange={e =>
                          setIHat([parseFloat(e.target.value) || 0, iHat[1]])
                        }
                        className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white font-mono"
                      />
                      <input
                        type="number"
                        step="0.1"
                        value={iHat[1]}
                        onChange={e =>
                          setIHat([iHat[0], parseFloat(e.target.value) || 0])
                        }
                        className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-rose-950/30 border border-rose-500/30 space-y-1.5">
                    <div className="text-xs font-semibold text-rose-400">
                      Column 2 (ĵ)
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="number"
                        step="0.1"
                        value={jHat[0]}
                        onChange={e =>
                          setJHat([parseFloat(e.target.value) || 0, jHat[1]])
                        }
                        className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white font-mono"
                      />
                      <input
                        type="number"
                        step="0.1"
                        value={jHat[1]}
                        onChange={e =>
                          setJHat([jHat[0], parseFloat(e.target.value) || 0])
                        }
                        className="bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-3">
                  <MathBlock
                    latex={`\\det(A) = a d - b c = (${iHat[0].toFixed(2)})(${jHat[1].toFixed(2)}) - (${jHat[0].toFixed(2)})(${iHat[1].toFixed(2)}) = ${currentDetA.toFixed(3)}`}
                  />
                </div>

                {showProductMode && (
                  <div className="bg-purple-950/25 border border-purple-500/40 rounded-lg p-3 space-y-1.5 text-xs">
                    <div className="font-bold text-purple-300 flex items-center justify-between">
                      <span>Product Rule: $\det(AB) = \det(A)\det(B)$</span>
                      <span className="font-mono text-[11px] text-purple-200">
                        Violet Dashed Area
                      </span>
                    </div>
                    <p className="text-slate-300">
                      First $B$ scales area by $\det(B) = {currentDetB.toFixed(2)}$, then $A$ scales that area by $\det(A) = {currentDetA.toFixed(2)}$:
                    </p>
                    <div className="font-mono text-purple-200 bg-slate-950/70 rounded px-2.5 py-1.5">
                      det(AB) = {currentDetAB.toFixed(3)} = ({currentDetA.toFixed(2)}) × ({currentDetB.toFixed(2)})
                    </div>
                  </div>
                )}
              </div>

              {showHints && (
                <div className="bg-amber-950/25 border border-amber-500/40 rounded-xl p-3.5 space-y-2 text-xs text-amber-100">
                  <div className="font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    3B1B &amp; MIT 18.06 Geometric Insights
                  </div>
                  <p>
                    • <strong>Winding Order:</strong> When ĵ is counter-clockwise from î, det(A) &gt; 0 (emerald). If î sweeps past ĵ, space flips like a sheet of paper turned over (det(A) &lt; 0, crimson).
                  </p>
                  <p>
                    • <strong>Complexity Warning:</strong> In n×n engines, recursive cofactor expansion takes O(n!) operations (10! = 3.6M), whereas row reduction to upper-triangular U takes only (1/3)n³ steps and gives det(A) = (−1)ˢ ∏ u_kk.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Section: Interactive 3x3 Row-Operation Property Tester & Cofactor Expansion Stepper */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div>
                <h4 className="text-sm font-bold text-white">
                  3×3 Row-Operation Property Tester &amp; Cofactor Expansion Stepper
                </h4>
                <p className="text-xs text-slate-400">
                  Test Gilbert Strang&apos;s 3 defining determinant rules and expand along any row or column
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleSwapRows3x3(0, 1)}
                  className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-300 text-xs font-semibold flex items-center gap-1.5"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  Swap R1 ↔ R2 (det → -det)
                </button>
                <button
                  onClick={() => handleScaleRow3x3(0, 2)}
                  className="px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-300 text-xs font-semibold flex items-center gap-1.5"
                >
                  <Scaling className="w-3.5 h-3.5" />
                  Scale R1 × 2 (det → 2·det)
                </button>
                <button
                  onClick={() => handleAddRowMultiple3x3(0, 1, -2)}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-1.5"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  R2 ← R2 - 2·R1 (det invariant!)
                </button>
                <button
                  onClick={handleReset3x3}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset 3×3
                </button>
              </div>
            </div>

            <div className="text-xs font-mono bg-slate-900/90 border border-slate-800 rounded-lg px-3 py-2 text-emerald-300">
              {rowOpLog}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              {/* 3x3 Editable Matrix with Checkerboard Sign Overlay */}
              <div className="lg:col-span-5 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>3×3 Matrix $M$ (Click any cell to edit)</span>
                  <span className="font-mono font-bold text-emerald-400">
                    det(M) = {currentDet3.toFixed(1)}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 bg-slate-900 p-3 rounded-xl border border-slate-800">
                  {[0, 1, 2].map(r =>
                    [0, 1, 2].map(c => {
                      const isHighlighted =
                        (expansionMode === 'row' && r === expansionIndex) ||
                        (expansionMode === 'col' && c === expansionIndex);
                      const signChar = (r + c) % 2 === 0 ? '+' : '−';
                      return (
                        <div
                          key={`${r}-${c}`}
                          className={`relative rounded-lg p-2 border transition-all ${
                            isHighlighted
                              ? 'bg-emerald-500/15 border-emerald-500/50'
                              : 'bg-slate-950 border-slate-800'
                          }`}
                        >
                          {showHints && (
                            <span
                              className={`absolute top-1 right-1.5 text-[10px] font-mono font-bold ${
                                signChar === '+'
                                  ? 'text-emerald-400'
                                  : 'text-rose-400'
                              }`}
                            >
                              {signChar}
                            </span>
                          )}
                          <input
                            type="number"
                            value={mat3[r][c]}
                            onChange={e => {
                              const val = parseFloat(e.target.value) || 0;
                              const next: Mat3 = [
                                [...mat3[0]] as [number, number, number],
                                [...mat3[1]] as [number, number, number],
                                [...mat3[2]] as [number, number, number]
                              ];
                              next[r][c] = val;
                              setMat3(next);
                            }}
                            className="w-full bg-transparent text-center font-mono text-sm font-bold text-white focus:outline-none"
                          />
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Row / Column Expansion Selector */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] text-slate-400 mr-1">
                    Expand along:
                  </span>
                  {[0, 1, 2].map(idx => (
                    <button
                      key={`row-${idx}`}
                      onClick={() => {
                        setExpansionMode('row');
                        setExpansionIndex(idx);
                      }}
                      className={`px-2 py-1 rounded text-[11px] font-semibold ${
                        expansionMode === 'row' && expansionIndex === idx
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      Row {idx + 1}
                    </button>
                  ))}
                  {[0, 1, 2].map(idx => (
                    <button
                      key={`col-${idx}`}
                      onClick={() => {
                        setExpansionMode('col');
                        setExpansionIndex(idx);
                      }}
                      className={`px-2 py-1 rounded text-[11px] font-semibold ${
                        expansionMode === 'col' && expansionIndex === idx
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      Col {idx + 1}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3 Cofactor Cards */}
              <div className="lg:col-span-7 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {expansionTerms.map((t, i) => (
                    <div
                      key={i}
                      className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between font-mono">
                        <span className="text-slate-400">
                          a<sub>{t.r + 1}{t.c + 1}</sub> = {t.entry}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            t.sign > 0
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-rose-500/20 text-rose-300'
                          }`}
                        >
                          sign (-1)<sup>{t.r + t.c + 2}</sup> = {t.sign > 0 ? '+1' : '-1'}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-300 bg-slate-950 rounded p-2 text-center">
                        Minor M<sub>{t.r + 1}{t.c + 1}</sub> = det([{t.subMatrix[0][0]}, {t.subMatrix[0][1]}; {t.subMatrix[1][0]}, {t.subMatrix[1][1]}]) ={' '}
                        <strong>{t.minor.toFixed(1)}</strong>
                      </div>
                      <div className="font-mono text-[11px] text-emerald-300 flex justify-between pt-1 border-t border-slate-800">
                        <span>C<sub>{t.r + 1}{t.c + 1}</sub> = {t.cofactor.toFixed(1)}</span>
                        <span>a·C = {t.termValue.toFixed(1)}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-3 text-xs font-mono text-slate-200">
                  det(M) ={' '}
                  {expansionTerms
                    .map(t => `(${t.entry})(${t.cofactor.toFixed(1)})`)
                    .join(' + ')}{' '}
                  = <span className="text-emerald-400 font-bold">{currentDet3.toFixed(1)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: GEOMETRIC CRAMER'S RULE VISUALIZER (3B1B Ch. 12) */
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/80 border border-slate-800 rounded-xl p-3.5">
            <div className="text-xs text-slate-300">
              <strong className="text-sky-400">Geometric Insight (3B1B Ch. 12):</strong>{' '}
              In Input Space, the parallelogram spanned by x and ĵ has signed area x·1 = x. Applying A scales ALL areas by det(A), so the transformed parallelogram [Ax, Aĵ] = [b, a₂] has area det(B₁) = x·det(A) ⇒ x = det(B₁) / det(A)!
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCramerFocusVar('both')}
                className={`px-2.5 py-1 rounded text-xs font-semibold ${
                  cramerFocusVar === 'both'
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                Show Both (x &amp; y)
              </button>
              <button
                onClick={() => setCramerFocusVar('x')}
                className={`px-2.5 py-1 rounded text-xs font-semibold ${
                  cramerFocusVar === 'x'
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-slate-800 text-sky-300'
                }`}
              >
                Focus x = det(B₁)/det(A)
              </button>
              <button
                onClick={() => setCramerFocusVar('y')}
                className={`px-2.5 py-1 rounded text-xs font-semibold ${
                  cramerFocusVar === 'y'
                    ? 'bg-purple-500 text-slate-950'
                    : 'bg-slate-800 text-purple-300'
                }`}
              >
                Focus y = det(B₂)/det(A)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Input Space Canvas */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-200">
                  1. Input Space (Before Transformation $A$)
                </span>
                <span className="font-mono text-amber-300">
                  vec x = ({cramerX.toFixed(2)}, {cramerY.toFixed(2)})
                </span>
              </div>
              <canvas
                ref={cramerInputCanvasRef}
                width={420}
                height={300}
                className="w-full h-auto rounded-lg border border-slate-800/80 block"
              />
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                <div className="bg-sky-950/30 border border-sky-500/30 rounded px-2.5 py-1.5 text-sky-300">
                  Area([x, ĵ]) = x = {cramerX.toFixed(3)}
                </div>
                <div className="bg-purple-950/30 border border-purple-500/30 rounded px-2.5 py-1.5 text-purple-300">
                  Area([î, x]) = y = {cramerY.toFixed(3)}
                </div>
              </div>
            </div>

            {/* Output Space Canvas */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-200">
                  2. Output Space (Drag <span className="text-amber-300">Target Vector b</span>!)
                </span>
                <span className="font-mono text-emerald-300">
                  det(A) = {cramerDetA.toFixed(2)}
                </span>
              </div>
              <canvas
                ref={cramerOutputCanvasRef}
                width={420}
                height={300}
                onMouseDown={handleCramerMouseDown}
                onMouseMove={handleCramerMouseMove}
                onMouseUp={handleCramerMouseUp}
                onMouseLeave={handleCramerMouseUp}
                className="w-full h-auto rounded-lg border border-slate-800/80 cursor-grab active:cursor-grabbing block"
              />
              <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                <div className="bg-sky-950/30 border border-sky-500/30 rounded px-2.5 py-1.5 text-sky-300">
                  det(B₁) = Area([b, a₂]) = {detB1.toFixed(2)}
                </div>
                <div className="bg-purple-950/30 border border-purple-500/30 rounded px-2.5 py-1.5 text-purple-300">
                  det(B₂) = Area([a₁, b]) = {detB2.toFixed(2)}
                </div>
              </div>
            </div>
          </div>

          {/* Numeric Controls & Cramer Equations */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-950/90 border border-slate-800 rounded-xl p-4">
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Edit System A·x = b
              </div>
              <div className="grid grid-cols-3 gap-2 items-center text-xs font-mono">
                <div className="space-y-1">
                  <span className="text-emerald-400">Col a₁</span>
                  <input
                    type="number"
                    step="0.5"
                    value={cramerA[0][0]}
                    onChange={e =>
                      setCramerA([
                        [parseFloat(e.target.value) || 0, cramerA[0][1]],
                        [cramerA[1][0], cramerA[1][1]]
                      ])
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white"
                  />
                  <input
                    type="number"
                    step="0.5"
                    value={cramerA[1][0]}
                    onChange={e =>
                      setCramerA([
                        [cramerA[0][0], cramerA[0][1]],
                        [parseFloat(e.target.value) || 0, cramerA[1][1]]
                      ])
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-rose-400">Col a₂</span>
                  <input
                    type="number"
                    step="0.5"
                    value={cramerA[0][1]}
                    onChange={e =>
                      setCramerA([
                        [cramerA[0][0], parseFloat(e.target.value) || 0],
                        [cramerA[1][0], cramerA[1][1]]
                      ])
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white"
                  />
                  <input
                    type="number"
                    step="0.5"
                    value={cramerA[1][1]}
                    onChange={e =>
                      setCramerA([
                        [cramerA[0][0], cramerA[0][1]],
                        [cramerA[1][0], parseFloat(e.target.value) || 0]
                      ])
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded px-2 py-1 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <span className="text-amber-300">Target b</span>
                  <input
                    type="number"
                    step="0.5"
                    value={cramerB[0]}
                    onChange={e =>
                      setCramerB([parseFloat(e.target.value) || 0, cramerB[1]])
                    }
                    className="w-full bg-slate-900 border border-amber-500/40 rounded px-2 py-1 text-amber-200"
                  />
                  <input
                    type="number"
                    step="0.5"
                    value={cramerB[1]}
                    onChange={e =>
                      setCramerB([cramerB[0], parseFloat(e.target.value) || 0])
                    }
                    className="w-full bg-slate-900 border border-amber-500/40 rounded px-2 py-1 text-amber-200"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-center bg-slate-900/80 border border-slate-800 rounded-lg p-3">
              {isCramerSingular ? (
                <div className="text-amber-300 text-xs font-semibold">
                  Matrix $A$ is singular ($\det(A) = 0$): Cramer&apos;s Rule divides by zero because area collapses!
                </div>
              ) : (
                <MathBlock
                  latex={`x = \\frac{\\det([\\vec{b} \\mid \\vec{a}_2])}{\\det(A)} = \\frac{${detB1.toFixed(2)}}{${cramerDetA.toFixed(2)}} = ${cramerX.toFixed(3)}, \\quad y = \\frac{\\det([\\vec{a}_1 \\mid \\vec{b}])}{\\det(A)} = \\frac{${detB2.toFixed(2)}}{${cramerDetA.toFixed(2)}} = ${cramerY.toFixed(3)}`}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeterminantCramerLab;
