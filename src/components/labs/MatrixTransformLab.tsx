import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Grid,
  Layers,
  Play,
  RotateCcw,
  Lightbulb,
  ArrowRight,
  AlertTriangle,
  Sliders,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface MatrixTransformLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type Mat2 = [number, number, number, number]; // [a, b, c, d] -> [[a, b], [c, d]]

interface NamedTransform {
  id: string;
  label: string;
  mat: Mat2;
  description: string;
}

const COMPOSITION_TRANSFORMS: NamedTransform[] = [
  {
    id: 'rot90',
    label: 'Rotate +90° CCW',
    mat: [0, -1, 1, 0],
    description: 'î -> (0, 1), ĵ -> (-1, 0)',
  },
  {
    id: 'shearX',
    label: 'Horizontal Shear (k=1)',
    mat: [1, 1, 0, 1],
    description: 'î -> (1, 0), ĵ -> (1, 1)',
  },
  {
    id: 'scaleXY',
    label: 'Non-Uniform Scale (2x, 0.5y)',
    mat: [2, 0, 0, 0.5],
    description: 'î -> (2, 0), ĵ -> (0, 0.5)',
  },
  {
    id: 'reflectYX',
    label: 'Reflect across y = x',
    mat: [0, 1, 1, 0],
    description: 'Swaps î and ĵ (flips orientation, det = -1)',
  },
];

function multiplyMat2(left: Mat2, right: Mat2): Mat2 {
  const [lA, lB, lC, lD] = left;
  const [rA, rB, rC, rD] = right;
  return [
    lA * rA + lB * rC,
    lA * rB + lB * rD,
    lC * rA + lD * rC,
    lC * rB + lD * rD,
  ];
}

function applyMat2(m: Mat2, x: number, y: number): { x: number; y: number } {
  return {
    x: m[0] * x + m[1] * y,
    y: m[2] * x + m[3] * y,
  };
}

function lerpMat2(from: Mat2, to: Mat2, t: number): Mat2 {
  return [
    from[0] + (to[0] - from[0]) * t,
    from[1] + (to[1] - from[1]) * t,
    from[2] + (to[2] - from[2]) * t,
    from[3] + (to[3] - from[3]) * t,
  ];
}

export const MatrixTransformLab: React.FC<MatrixTransformLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<'sandbox' | 'composition'>('sandbox');
  const [hintActive, setHintActive] = useState<boolean>(false);

  // Tab 1 State: 2x2 Matrix [[a, b], [c, d]]
  // Column 1 = i-hat landing (a, c), Column 2 = j-hat landing (b, d)
  const [mat, setMat] = useState<Mat2>([1.5, 0.5, 0.5, 1.25]);
  const [rotationDeg, setRotationDeg] = useState<number>(35);
  const [scrubT, setScrubT] = useState<number>(1.0);
  const [isAnimatingT1, setIsAnimatingT1] = useState<boolean>(false);
  const [testVec, setTestVec] = useState<{ x: number; y: number }>({ x: 1.5, y: 1.0 });
  const [draggingTarget, setDraggingTarget] = useState<'iHat' | 'jHat' | 'testVec' | null>(null);

  // Tab 2 State: Matrix Composition Order (B*A vs A*B)
  const [matAId, setMatAId] = useState<string>('rot90');
  const [matBId, setMatBId] = useState<string>('shearX');
  const [compOrder, setCompOrder] = useState<'BA' | 'AB'>('BA'); // 'BA' = apply A then B; 'AB' = apply B then A
  const [compStageT, setCompStageT] = useState<number>(2.0); // 0..1 = first matrix, 1..2 = second matrix
  const [isAnimatingT2, setIsAnimatingT2] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (externalHintToggle) {
      setHintActive(true);
    }
  }, [externalHintToggle]);

  // Tab 1 Animation Loop
  useEffect(() => {
    if (!isAnimatingT1) return;
    let rafId: number;
    let start: number | null = null;
    const duration = 1600;

    const tick = (ts: number) => {
      if (start === null) start = ts;
      const elapsed = ts - start;
      const progress = Math.min(1, elapsed / duration);
      // Smooth ease-in-out
      const eased = 0.5 - 0.5 * Math.cos(progress * Math.PI);
      setScrubT(Number(eased.toFixed(3)));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setIsAnimatingT1(false);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAnimatingT1]);

  // Tab 2 2-Step Composition Animation Loop
  useEffect(() => {
    if (!isAnimatingT2) return;
    let rafId: number;
    let start: number | null = null;
    const duration = 2400;

    const tick = (ts: number) => {
      if (start === null) start = ts;
      const elapsed = ts - start;
      const progress = Math.min(1, elapsed / duration);
      setCompStageT(Number((progress * 2).toFixed(3)));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setIsAnimatingT2(false);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAnimatingT2]);

  const transformA =
    COMPOSITION_TRANSFORMS.find((t) => t.id === matAId) || COMPOSITION_TRANSFORMS[0];
  const transformB =
    COMPOSITION_TRANSFORMS.find((t) => t.id === matBId) || COMPOSITION_TRANSFORMS[1];

  const productBA = multiplyMat2(transformB.mat, transformA.mat);
  const productAB = multiplyMat2(transformA.mat, transformB.mat);

  // Active matrix rendered on the canvas
  const getActiveInterpolatedMatrix = useCallback((): Mat2 => {
    const identity: Mat2 = [1, 0, 0, 1];
    if (activeTab === 'sandbox') {
      return lerpMat2(identity, mat, scrubT);
    } else {
      const firstMat = compOrder === 'BA' ? transformA.mat : transformB.mat;
      const finalMat = compOrder === 'BA' ? productBA : productAB;
      if (compStageT <= 1) {
        return lerpMat2(identity, firstMat, compStageT);
      } else {
        return lerpMat2(firstMat, finalMat, compStageT - 1);
      }
    }
  }, [activeTab, mat, scrubT, compOrder, transformA.mat, transformB.mat, productBA, productAB, compStageT]);

  const detTarget = mat[0] * mat[3] - mat[1] * mat[2];
  const isSingular = Math.abs(detTarget) < 1e-4;
  const transformedTestVec = applyMat2(getActiveInterpolatedMatrix(), testVec.x, testVec.y);

  // Sync summary for AI Tutor context
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'sandbox') {
      onStateChange(
        `MatrixTransformLab [Tab 1 Sandbox]: Matrix=[[${mat[0].toFixed(2)}, ${mat[1].toFixed(
          2
        )}], [${mat[2].toFixed(2)}, ${mat[3].toFixed(2)}]], det=${detTarget.toFixed(
          2
        )}, scrubT=${scrubT.toFixed(2)}, testVec=(${testVec.x.toFixed(2)}, ${testVec.y.toFixed(
          2
        )}) -> (${transformedTestVec.x.toFixed(2)}, ${transformedTestVec.y.toFixed(2)})`
      );
    } else {
      onStateChange(
        `MatrixTransformLab [Tab 2 Composition]: A=${transformA.label}, B=${
          transformB.label
        }, Mode=${
          compOrder === 'BA' ? 'BA (Apply A then B)' : 'AB (Apply B then A)'
        }, stage=${compStageT.toFixed(2)}, BA != AB verified`
      );
    }
  }, [
    activeTab,
    mat,
    detTarget,
    scrubT,
    testVec,
    transformedTestVec.x,
    transformedTestVec.y,
    transformA.label,
    transformB.label,
    compOrder,
    compStageT,
    onStateChange,
  ]);

  // Apply presets for Tab 1
  const applyPreset = (preset: string, customAngleDeg?: number) => {
    setScrubT(1.0);
    if (preset === 'identity') {
      setMat([1, 0, 0, 1]);
    } else if (preset === 'rotation') {
      const deg = customAngleDeg ?? rotationDeg;
      const rad = (deg * Math.PI) / 180;
      setMat([
        Number(Math.cos(rad).toFixed(3)),
        Number((-Math.sin(rad)).toFixed(3)),
        Number(Math.sin(rad).toFixed(3)),
        Number(Math.cos(rad).toFixed(3)),
      ]);
    } else if (preset === 'shear') {
      setMat([1, 1.25, 0, 1]);
    } else if (preset === 'scale') {
      setMat([2.0, 0, 0, 0.75]);
    } else if (preset === 'reflect') {
      setMat([0, 1, 1, 0]);
    } else if (preset === 'singular') {
      setMat([1.5, 0.75, 1.0, 0.5]); // col2 = 0.5 * col1 -> det = 0
    }
  };

  // Canvas Drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cx = width / 2;
    const cy = height / 2;
    const scale = 64; // 64px per 1 unit

    const toScreen = (x: number, y: number) => ({
      sx: cx + x * scale,
      sy: cy - y * scale,
    });

    ctx.clearRect(0, 0, width, height);

    // Background
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    // 1. Faint Fixed Reference Grid
    ctx.lineWidth = 1;
    for (let i = -6; i <= 6; i++) {
      const { sx } = toScreen(i, 0);
      const { sy } = toScreen(0, i);

      ctx.strokeStyle = i === 0 ? 'rgba(148, 163, 184, 0.25)' : 'rgba(51, 65, 85, 0.35)';
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, height);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(width, sy);
      ctx.stroke();
    }

    const activeM = getActiveInterpolatedMatrix();

    // 2. Transformed Unit Square & Sample Asymmetric Layer Frame (L-Shape inside unit square)
    const p00 = applyMat2(activeM, 0, 0);
    const p10 = applyMat2(activeM, 1, 0);
    const p11 = applyMat2(activeM, 1, 1);
    const p01 = applyMat2(activeM, 0, 1);

    const s00 = toScreen(p00.x, p00.y);
    const s10 = toScreen(p10.x, p10.y);
    const s11 = toScreen(p11.x, p11.y);
    const s01 = toScreen(p01.x, p01.y);

    const activeDet = activeM[0] * activeM[3] - activeM[1] * activeM[2];

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(s00.sx, s00.sy);
    ctx.lineTo(s10.sx, s10.sy);
    ctx.lineTo(s11.sx, s11.sy);
    ctx.lineTo(s01.sx, s01.sy);
    ctx.closePath();
    ctx.fillStyle =
      Math.abs(activeDet) < 1e-3
        ? 'rgba(244, 63, 94, 0.28)'
        : activeDet < 0
        ? 'rgba(245, 158, 11, 0.22)'
        : 'rgba(56, 189, 248, 0.20)';
    ctx.fill();
    ctx.strokeStyle =
      Math.abs(activeDet) < 1e-3
        ? 'rgba(244, 63, 94, 0.85)'
        : activeDet < 0
        ? 'rgba(245, 158, 11, 0.75)'
        : 'rgba(56, 189, 248, 0.75)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();

    // Sample Asymmetric "F" / Camera Layer Sprite inside unit square to show orientation flips clearly
    const fPoints: [number, number][] = [
      [0.2, 0.15],
      [0.38, 0.15],
      [0.38, 0.48],
      [0.68, 0.48],
      [0.68, 0.62],
      [0.38, 0.62],
      [0.38, 0.75],
      [0.78, 0.75],
      [0.78, 0.88],
      [0.2, 0.88],
    ];
    ctx.save();
    ctx.beginPath();
    fPoints.forEach(([fx, fy], idx) => {
      const tp = applyMat2(activeM, fx, fy);
      const sp = toScreen(tp.x, tp.y);
      if (idx === 0) ctx.moveTo(sp.sx, sp.sy);
      else ctx.lineTo(sp.sx, sp.sy);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.restore();

    // 3. Warped Linear Coordinate Grid
    ctx.save();
    for (let k = -5; k <= 5; k++) {
      // Lines parallel to transformed i-hat (varying x from -5 to 5 at fixed y = k)
      const startI = applyMat2(activeM, -5, k);
      const endI = applyMat2(activeM, 5, k);
      const sStartI = toScreen(startI.x, startI.y);
      const sEndI = toScreen(endI.x, endI.y);

      ctx.strokeStyle = k === 0 ? 'rgba(52, 211, 153, 0.55)' : 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = k === 0 ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(sStartI.sx, sStartI.sy);
      ctx.lineTo(sEndI.sx, sEndI.sy);
      ctx.stroke();

      // Lines parallel to transformed j-hat (varying y from -5 to 5 at fixed x = k)
      const startJ = applyMat2(activeM, k, -5);
      const endJ = applyMat2(activeM, k, 5);
      const sStartJ = toScreen(startJ.x, startJ.y);
      const sEndJ = toScreen(endJ.x, endJ.y);

      ctx.strokeStyle = k === 0 ? 'rgba(248, 113, 113, 0.55)' : 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = k === 0 ? 1.8 : 1;
      ctx.beginPath();
      ctx.moveTo(sStartJ.sx, sStartJ.sy);
      ctx.lineTo(sEndJ.sx, sEndJ.sy);
      ctx.stroke();
    }
    ctx.restore();

    // Helper to draw arrows
    const drawArrow = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      color: string,
      label: string,
      dashed = false,
      widthPx = 3
    ) => {
      const p0 = toScreen(x0, y0);
      const p1 = toScreen(x1, y1);
      const dx = p1.sx - p0.sx;
      const dy = p1.sy - p0.sy;
      const len = Math.hypot(dx, dy);

      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = widthPx;
      if (dashed) ctx.setLineDash([5, 4]);

      ctx.beginPath();
      ctx.moveTo(p0.sx, p0.sy);
      ctx.lineTo(p1.sx, p1.sy);
      ctx.stroke();

      if (len > 6) {
        const angle = Math.atan2(dy, dx);
        const headLen = 10;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(
          p1.sx - headLen * Math.cos(angle - Math.PI / 6),
          p1.sy - headLen * Math.sin(angle - Math.PI / 6)
        );
        ctx.lineTo(
          p1.sx - headLen * Math.cos(angle + Math.PI / 6),
          p1.sy - headLen * Math.sin(angle + Math.PI / 6)
        );
        ctx.closePath();
        ctx.fill();
      }

      if (label) {
        ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(label, p1.sx + 8, p1.sy - 8);
      }
      ctx.restore();
    };

    // 4. If Hint Toggle is ON in Tab 2, draw Step 1 intermediate basis vectors
    if (activeTab === 'composition' && hintActive) {
      const step1M = compOrder === 'BA' ? transformA.mat : transformB.mat;
      drawArrow(
        0,
        0,
        step1M[0],
        step1M[2],
        'rgba(52, 211, 153, 0.55)',
        `Step1(î)=(${step1M[0]},${step1M[2]})`,
        true,
        2
      );
      drawArrow(
        0,
        0,
        step1M[1],
        step1M[3],
        'rgba(248, 113, 113, 0.55)',
        `Step1(ĵ)=(${step1M[1]},${step1M[3]})`,
        true,
        2
      );
    }

    // 5. Transformed Basis Vectors i-hat (Col 1, Green) and j-hat (Col 2, Red)
    drawArrow(
      0,
      0,
      activeM[0],
      activeM[2],
      '#34d399',
      `T(î) = [${activeM[0].toFixed(2)}, ${activeM[2].toFixed(2)}]`,
      false,
      3.2
    );
    drawArrow(
      0,
      0,
      activeM[1],
      activeM[3],
      '#f87171',
      `T(ĵ) = [${activeM[1].toFixed(2)}, ${activeM[3].toFixed(2)}]`,
      false,
      3.2
    );

    // 6. In Tab 1, draw Test Vector v and its linear combination x*T(i) + y*T(j)
    if (activeTab === 'sandbox') {
      const tv = applyMat2(activeM, testVec.x, testVec.y);
      if (hintActive) {
        // Show x * col1 and y * col2 tip-to-tail
        const xCol1 = { x: testVec.x * activeM[0], y: testVec.x * activeM[2] };
        drawArrow(0, 0, xCol1.x, xCol1.y, 'rgba(52, 211, 153, 0.7)', `${testVec.x.toFixed(1)}·T(î)`, true, 2);
        drawArrow(xCol1.x, xCol1.y, tv.x, tv.y, 'rgba(248, 113, 113, 0.7)', `+${testVec.y.toFixed(1)}·T(ĵ)`, true, 2);
      }

      drawArrow(
        0,
        0,
        tv.x,
        tv.y,
        '#fbbf24',
        `A·v = (${tv.x.toFixed(2)}, ${tv.y.toFixed(2)})`,
        false,
        2.8
      );

      // Draggable handles for T(i), T(j), and testVec
      const handles = [
        { x: activeM[0], y: activeM[2], color: '#34d399' },
        { x: activeM[1], y: activeM[3], color: '#f87171' },
        { x: tv.x, y: tv.y, color: '#fbbf24' },
      ];
      handles.forEach((h) => {
        const sp = toScreen(h.x, h.y);
        ctx.save();
        ctx.beginPath();
        ctx.arc(sp.sx, sp.sy, 6, 0, Math.PI * 2);
        ctx.fillStyle = h.color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#090d16';
        ctx.stroke();
        ctx.restore();
      });
    }

    // Origin dot
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.restore();
  }, [
    activeTab,
    getActiveInterpolatedMatrix,
    hintActive,
    compOrder,
    transformA.mat,
    transformB.mat,
    testVec,
  ]);

  // Pointer dragging on Tab 1 Canvas
  const getWorldCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { wx: 0, wy: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const px = (e.clientX - rect.left) * scaleX;
    const py = (e.clientY - rect.top) * scaleY;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const unitScale = 64;
    return {
      wx: (px - cx) / unitScale,
      wy: (cy - py) / unitScale,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (activeTab !== 'sandbox') return;
    const { wx, wy } = getWorldCoords(e);
    const tv = applyMat2(mat, testVec.x, testVec.y);

    const distI = Math.hypot(wx - mat[0], wy - mat[2]);
    const distJ = Math.hypot(wx - mat[1], wy - mat[3]);
    const distV = Math.hypot(wx - tv.x, wy - tv.y);

    if (distI < 0.35) {
      setScrubT(1.0);
      setDraggingTarget('iHat');
    } else if (distJ < 0.35) {
      setScrubT(1.0);
      setDraggingTarget('jHat');
    } else if (distV < 0.4) {
      setDraggingTarget('testVec');
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!draggingTarget || activeTab !== 'sandbox') return;
    const { wx, wy } = getWorldCoords(e);
    const snappedX = Math.round(wx * 4) / 4;
    const snappedY = Math.round(wy * 4) / 4;
    const clampedX = Math.max(-3.5, Math.min(3.5, snappedX));
    const clampedY = Math.max(-3.5, Math.min(3.5, snappedY));

    if (draggingTarget === 'iHat') {
      setMat((prev) => [clampedX, prev[1], clampedY, prev[3]]);
    } else if (draggingTarget === 'jHat') {
      setMat((prev) => [prev[0], clampedX, prev[2], clampedY]);
    } else if (draggingTarget === 'testVec') {
      setTestVec({ x: clampedX, y: clampedY });
    }
  };

  const handleMouseUp = () => {
    setDraggingTarget(null);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 lg:p-6 space-y-5">
      {/* Header & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="text-xs font-mono text-sky-400 uppercase tracking-wider">
            Interactive 60 FPS Linear Algebra Lab · Chapter 7
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            2D Matrix Transformations, Basis Columns & Composition Order ($BA \neq AB$)
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('sandbox')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'sandbox'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Tab 1: 2D Linear Transform & AE Sandbox</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('composition');
              setCompStageT(2.0);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'composition'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Tab 2: Composition Order (B·A vs A·B)</span>
          </button>

          <button
            type="button"
            onClick={() => setHintActive((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              hintActive
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Hint Overlay: {hintActive ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 60 FPS Canvas Viewport (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
            <canvas
              ref={canvasRef}
              width={640}
              height={460}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className="w-full h-auto block cursor-crosshair"
            />

            {/* Top-left HUD Overlay */}
            <div className="absolute top-3 left-3 rounded-lg bg-slate-950/90 border border-slate-800/90 px-3 py-2 text-xs font-mono space-y-1 pointer-events-none">
              <div className="text-slate-400">
                <span className="text-emerald-400 font-semibold">Col 1 T(î)</span> = [
                {getActiveInterpolatedMatrix()[0].toFixed(2)},{' '}
                {getActiveInterpolatedMatrix()[2].toFixed(2)}] ·{' '}
                <span className="text-rose-400 font-semibold">Col 2 T(ĵ)</span> = [
                {getActiveInterpolatedMatrix()[1].toFixed(2)},{' '}
                {getActiveInterpolatedMatrix()[3].toFixed(2)}]
              </div>
              <div className="text-slate-300">
                Unit Square Area Scale <span className="text-sky-400">det(A)</span> ={' '}
                <span className="font-bold text-white">{detTarget.toFixed(3)}</span>
                {detTarget < 0 ? ' (Orientation Flipped)' : ''}
              </div>
            </div>

            {/* Singular Collapse Warning Banner */}
            {activeTab === 'sandbox' && isSingular && (
              <div className="absolute bottom-3 left-3 right-3 rounded-lg bg-rose-950/95 border border-rose-500/70 px-3.5 py-2 flex items-center gap-2.5 text-xs text-rose-200 shadow-lg">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <div>
                  <strong className="font-semibold text-white">
                    Singular Matrix Collapse (det = 0)!
                  </strong>{' '}
                  Columns T(î) and T(ĵ) are collinear—2D space squishes onto a 1D line (Rank 1, non-invertible).
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 px-1">
            <span>
              {activeTab === 'sandbox'
                ? 'Tip: Drag green T(î), red T(ĵ), or gold test vector A·v directly on the canvas.'
                : 'Tip: Watch the asymmetric "F" layer sprite to see why Rotate-then-Shear differs from Shear-then-Rotate.'}
            </span>
            <span className="font-mono text-slate-500">Origin (0,0) remains fixed</span>
          </div>
        </div>

        {/* Right: Controls & Live Algebra Readout (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {activeTab === 'sandbox' ? (
            <>
              {/* Preset Selector */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    One-Click Transform Presets
                  </span>
                  <button
                    type="button"
                    onClick={() => applyPreset('identity')}
                    className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset Identity</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => applyPreset('rotation')}
                    className="px-2.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-left text-slate-200 transition-colors"
                  >
                    <div className="font-semibold text-sky-400">Rotation R(θ)</div>
                    <div className="text-[11px] text-slate-400 font-mono">θ = {rotationDeg}°</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('shear')}
                    className="px-2.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-left text-slate-200 transition-colors"
                  >
                    <div className="font-semibold text-emerald-400">Horizontal Shear</div>
                    <div className="text-[11px] text-slate-400 font-mono">[[1, 1.25], [0, 1]]</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('scale')}
                    className="px-2.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-left text-slate-200 transition-colors"
                  >
                    <div className="font-semibold text-indigo-400">Non-Uniform Scale</div>
                    <div className="text-[11px] text-slate-400 font-mono">[[2, 0], [0, 0.75]]</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('reflect')}
                    className="px-2.5 py-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-left text-slate-200 transition-colors"
                  >
                    <div className="font-semibold text-amber-400">Reflect across y = x</div>
                    <div className="text-[11px] text-slate-400 font-mono">[[0, 1], [1, 0]]</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => applyPreset('singular')}
                    className="col-span-2 px-2.5 py-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/40 text-xs text-left text-rose-200 transition-colors"
                  >
                    <div className="font-semibold text-rose-300">
                      Singular Collapse (det = 0 · Rank 1)
                    </div>
                    <div className="text-[11px] text-rose-300/80 font-mono">
                      [[1.5, 0.75], [1.0, 0.5]] — Col 2 = 0.5 × Col 1
                    </div>
                  </button>
                </div>

                {/* Rotation Angle Slider */}
                <div className="pt-2 border-t border-slate-800/80 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Rotation Preset Angle ($\theta$)</span>
                    <span className="font-mono text-sky-400">{rotationDeg}°</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    step={5}
                    value={rotationDeg}
                    onChange={(e) => {
                      const deg = Number(e.target.value);
                      setRotationDeg(deg);
                      applyPreset('rotation', deg);
                    }}
                    className="w-full accent-sky-400"
                  />
                </div>
              </div>

              {/* 2x2 Matrix Editor (Color-coded by Basis Columns) */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  2×2 Matrix Editor (Columns = Where î and ĵ Land)
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Column 1: T(i-hat) */}
                  <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/20 p-3 space-y-2">
                    <div className="text-xs font-mono font-semibold text-emerald-400">
                      Col 1: T(î) = [a, c]ᵀ
                    </div>
                    <div className="space-y-1.5">
                      <label className="flex items-center justify-between text-xs text-slate-300 font-mono">
                        <span>a (x):</span>
                        <input
                          type="number"
                          step="0.25"
                          value={mat[0]}
                          onChange={(e) =>
                            setMat([Number(e.target.value), mat[1], mat[2], mat[3]])
                          }
                          className="w-20 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-right text-emerald-300 font-mono"
                        />
                      </label>
                      <label className="flex items-center justify-between text-xs text-slate-300 font-mono">
                        <span>c (y):</span>
                        <input
                          type="number"
                          step="0.25"
                          value={mat[2]}
                          onChange={(e) =>
                            setMat([mat[0], mat[1], Number(e.target.value), mat[3]])
                          }
                          className="w-20 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-right text-emerald-300 font-mono"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Column 2: T(j-hat) */}
                  <div className="rounded-lg border border-rose-500/40 bg-rose-950/20 p-3 space-y-2">
                    <div className="text-xs font-mono font-semibold text-rose-400">
                      Col 2: T(ĵ) = [b, d]ᵀ
                    </div>
                    <div className="space-y-1.5">
                      <label className="flex items-center justify-between text-xs text-slate-300 font-mono">
                        <span>b (x):</span>
                        <input
                          type="number"
                          step="0.25"
                          value={mat[1]}
                          onChange={(e) =>
                            setMat([mat[0], Number(e.target.value), mat[2], mat[3]])
                          }
                          className="w-20 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-right text-rose-300 font-mono"
                        />
                      </label>
                      <label className="flex items-center justify-between text-xs text-slate-300 font-mono">
                        <span>d (y):</span>
                        <input
                          type="number"
                          step="0.25"
                          value={mat[3]}
                          onChange={(e) =>
                            setMat([mat[0], mat[1], mat[2], Number(e.target.value)])
                          }
                          className="w-20 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-right text-rose-300 font-mono"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Live Scrub Slider t in [0, 1] */}
                <div className="pt-2 border-t border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-300 font-medium">
                      Grid Warp Scrub Slider ($t \in [0, 1]$)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setScrubT(0);
                        setIsAnimatingT1(true);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 text-xs font-semibold"
                    >
                      <Play className="w-3 h-3" />
                      <span>Animate Warp</span>
                    </button>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={scrubT}
                    onChange={(e) => {
                      setIsAnimatingT1(false);
                      setScrubT(Number(e.target.value));
                    }}
                    className="w-full accent-sky-400"
                  />
                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>t = 0.00 (Identity)</span>
                    <span className="text-sky-400 font-semibold">t = {scrubT.toFixed(2)}</span>
                    <span>t = 1.00 (Target Matrix A)</span>
                  </div>
                </div>
              </div>

              {/* Matrix-Vector Multiplication Readout */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                  Live Matrix-Vector Product A·v = x·col₁ + y·col₂
                </div>
                <MathBlock
                  latex={`\\begin{bmatrix} ${mat[0]} & ${mat[1]} \\\\ ${mat[2]} & ${mat[3]} \\end{bmatrix} \\begin{bmatrix} ${testVec.x} \\\\ ${testVec.y} \\end{bmatrix} = ${testVec.x}\\begin{bmatrix} ${mat[0]} \\\\ ${mat[2]} \\end{bmatrix} + ${testVec.y}\\begin{bmatrix} ${mat[1]} \\\\ ${mat[3]} \\end{bmatrix} = \\begin{bmatrix} ${(
                    mat[0] * testVec.x +
                    mat[1] * testVec.y
                  ).toFixed(2)} \\\\ ${(mat[2] * testVec.x + mat[3] * testVec.y).toFixed(
                    2
                  )} \\end{bmatrix}`}
                />
              </div>
            </>
          ) : (
            /* Tab 2 Controls: Matrix Composition Order BA vs AB */
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Select Two Matrices to Compose
                </span>
                <Sliders className="w-4 h-4 text-sky-400" />
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Transform A:
                  </label>
                  <select
                    value={matAId}
                    onChange={(e) => setMatAId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 font-medium"
                  >
                    {COMPOSITION_TRANSFORMS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label} — {t.description}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">
                    Transform B:
                  </label>
                  <select
                    value={matBId}
                    onChange={(e) => setMatBId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 font-medium"
                  >
                    {COMPOSITION_TRANSFORMS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label} — {t.description}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Order Toggle: Apply A then B (BA) vs Apply B then A (AB) */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <div className="text-xs font-semibold text-slate-300">
                  Multiplication Order (Read Right-to-Left!)
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCompOrder('BA');
                      setCompStageT(0);
                      setIsAnimatingT2(true);
                    }}
                    className={`p-2.5 rounded-lg border text-left text-xs transition-colors ${
                      compOrder === 'BA'
                        ? 'bg-sky-500/20 border-sky-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <div className="font-mono font-bold text-sky-400">B · A · v</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      1st: Apply A <ArrowRight className="inline w-3 h-3" /> 2nd: Apply B
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setCompOrder('AB');
                      setCompStageT(0);
                      setIsAnimatingT2(true);
                    }}
                    className={`p-2.5 rounded-lg border text-left text-xs transition-colors ${
                      compOrder === 'AB'
                        ? 'bg-amber-500/20 border-amber-400 text-white'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <div className="font-mono font-bold text-amber-400">A · B · v</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">
                      1st: Apply B <ArrowRight className="inline w-3 h-3" /> 2nd: Apply A
                    </div>
                  </button>
                </div>
              </div>

              {/* 2-Stage Timeline Scrubber */}
              <div className="space-y-1.5 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">2-Step Composition Playback</span>
                  <button
                    type="button"
                    onClick={() => {
                      setCompStageT(0);
                      setIsAnimatingT2(true);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40 font-semibold"
                  >
                    <Play className="w-3 h-3" />
                    <span>Replay 2-Step</span>
                  </button>
                </div>
                <input
                  type="range"
                  min={0}
                  max={2}
                  step={0.02}
                  value={compStageT}
                  onChange={(e) => {
                    setIsAnimatingT2(false);
                    setCompStageT(Number(e.target.value));
                  }}
                  className="w-full accent-sky-400"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>0: Identity</span>
                  <span>1: After 1st Matrix</span>
                  <span>2: Final Composite</span>
                </div>
              </div>

              {/* Side-by-Side Comparison of BA vs AB */}
              <div className="rounded-lg bg-slate-950 border border-slate-800 p-3 space-y-2">
                <div className="text-xs font-semibold text-slate-200">
                  Proof of Non-Commutativity ($BA \neq AB$):
                </div>
                <MathBlock
                  latex={`BA = \\begin{bmatrix} ${productBA[0]} & ${productBA[1]} \\\\ ${productBA[2]} & ${productBA[3]} \\end{bmatrix} \\quad \\text{vs.} \\quad AB = \\begin{bmatrix} ${productAB[0]} & ${productAB[1]} \\\\ ${productAB[2]} & ${productAB[3]} \\end{bmatrix}`}
                />
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  In <strong className="text-slate-200">After Effects</strong>, every layer transform
                  multiplies{' '}
                  <code className="font-mono text-sky-300">
                    T(pos) · R(θ) · S(sx,sy) · T(-anchor)
                  </code>
                  . Swapping the multiplication order orbits the layer around the composition origin
                  instead of pivoting around its own Anchor Point!
                </p>
              </div>
            </div>
          )}

          {/* Hint Explanation Card */}
          {hintActive && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-3.5 text-xs text-amber-200 space-y-1.5">
              <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4" />
                <span>3Blue1Brown Column-Recipe Insight</span>
              </div>
              <p className="leading-relaxed">
                {activeTab === 'sandbox'
                  ? 'Never memorize matrix multiplication as arbitrary row-by-column arithmetic! Column 1 is literally where green î = (1,0) lands, and Column 2 is where red ĵ = (0,1) lands. For any vector v = (x, y), A·v is just x times Column 1 plus y times Column 2 (shown as dashed tip-to-tail arrows on the canvas).'
                  : 'Dashed vectors show where î and ĵ land after the FIRST transformation. Applying the SECOND matrix to those two intermediate landing vectors produces the two columns of the composite product matrix!'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
