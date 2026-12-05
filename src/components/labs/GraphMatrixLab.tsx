import React, { useState, useRef, useEffect, useCallback } from 'react';
import { RotateCcw, Eye, Compass, Sliders, Grid } from 'lucide-react';
import { MathBlock } from '../MathBlock';

export type GraphLabTab = 'vectors' | 'same-graph' | 'diff-graphs-matrix';

interface WaveParams {
  id: string;
  label: string;
  color: string;
  A: number;
  B: number;
  C: number;
  D: number;
}

interface GraphMatrixLabProps {
  defaultTab?: GraphLabTab;
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

export const GraphMatrixLab: React.FC<GraphMatrixLabProps> = ({
  defaultTab = 'vectors',
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<GraphLabTab>(defaultTab);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Tab 1: Vector Sandbox state
  const [vecA, setVecA] = useState<{ x: number; y: number }>({ x: 3, y: 2 });
  const [vecB, setVecB] = useState<{ x: number; y: number }>({ x: -1.5, y: 2.5 });
  const [scalarC, setScalarC] = useState<number>(1.0);
  const [showSum, setShowSum] = useState<boolean>(true);
  const [showDiff, setShowDiff] = useState<boolean>(false);
  const [showUnitA, setShowUnitA] = useState<boolean>(true);
  const [showPythagoreanHint, setShowPythagoreanHint] = useState<boolean>(true);
  const [draggingTarget, setDraggingTarget] = useState<'A' | 'B' | null>(null);

  // Tab 2: Same Graph, Different Numbers (3 instances of A*sin(B*x + C) + D)
  const [waves, setWaves] = useState<WaveParams[]>([
    { id: 'w1', label: 'Wave 1 (Reference)', color: '#38bdf8', A: 1.5, B: 1.0, C: 0.0, D: 0.0 },
    { id: 'w2', label: 'Wave 2 (High Freq)', color: '#f59e0b', A: 2.2, B: 2.0, C: 0.8, D: 0.5 },
    { id: 'w3', label: 'Wave 3 (Phase Offset)', color: '#34d399', A: 1.0, B: 0.75, C: -1.2, D: -1.0 },
  ]);

  // Tab 3: Different Graphs + 2x2 Matrix Preview
  const [showSin, setShowSin] = useState<boolean>(true);
  const [showCos, setShowCos] = useState<boolean>(true);
  const [showTan, setShowTan] = useState<boolean>(false);
  const [showAsymptoteHint, setShowAsymptoteHint] = useState<boolean>(true);
  const [showGamma, setShowGamma] = useState<boolean>(true);
  const [gammaVal, setGammaVal] = useState<number>(2.2);
  const [showMatrixWarp, setShowMatrixWarp] = useState<boolean>(true);
  // 2x2 Matrix [[m00, m01], [m10, m11]] where col 1 is i-hat (m00, m10) and col 2 is j-hat (m01, m11)
  const [matrix, setMatrix] = useState<{ m00: number; m01: number; m10: number; m11: number }>({
    m00: 1.5,
    m01: 0.5,
    m10: 0.25,
    m11: 1.25,
  });

  useEffect(() => {
    if (typeof externalHintToggle === 'boolean') {
      setShowPythagoreanHint(externalHintToggle);
      setShowAsymptoteHint(externalHintToggle);
    }
  }, [externalHintToggle]);

  // Derived Vector Math
  const scaledA = { x: vecA.x * scalarC, y: vecA.y * scalarC };
  const magA = Math.hypot(scaledA.x, scaledA.y);
  const magB = Math.hypot(vecB.x, vecB.y);
  const unitA = magA > 1e-6 ? { x: scaledA.x / magA, y: scaledA.y / magA } : { x: 0, y: 0 };
  const sumAB = { x: scaledA.x + vecB.x, y: scaledA.y + vecB.y };
  const diffAB = { x: scaledA.x - vecB.x, y: scaledA.y - vecB.y };
  const dotAB = scaledA.x * vecB.x + scaledA.y * vecB.y;
  const detM = matrix.m00 * matrix.m11 - matrix.m01 * matrix.m10;

  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'vectors') {
      onStateChange(
        `GraphMatrixLab [Vector Sandbox] | A=(${scaledA.x.toFixed(2)}, ${scaledA.y.toFixed(2)}), |A|=${magA.toFixed(3)}, unit(A)=(${unitA.x.toFixed(3)}, ${unitA.y.toFixed(3)}) | B=(${vecB.x.toFixed(2)}, ${vecB.y.toFixed(2)}), |B|=${magB.toFixed(3)} | A+B=(${sumAB.x.toFixed(2)}, ${sumAB.y.toFixed(2)}) | A-B=(${diffAB.x.toFixed(2)}, ${diffAB.y.toFixed(2)})`
      );
    } else if (activeTab === 'same-graph') {
      onStateChange(
        `GraphMatrixLab [Same Graph, Different Numbers] |Comparing 3 instances of A*sin(Bx+C)+D: ${waves
          .map((w) => `${w.label}: A=${w.A}, B=${w.B}, C=${w.C}, D=${w.D}`)
          .join(' | ')}`
      );
    } else {
      onStateChange(
        `GraphMatrixLab [Different Graphs + 2x2 Matrix] | gamma=${gammaVal.toFixed(2)} | Matrix=[[${matrix.m00}, ${matrix.m01}], [${matrix.m10}, ${matrix.m11}]], det(M)=${detM.toFixed(3)}`
      );
    }
  }, [activeTab, scaledA.x, scaledA.y, vecB.x, vecB.y, scalarC, waves, gammaVal, matrix, detM]);

  const SCALE = 48; // pixels per 1.0 coordinate unit

  // Coordinate conversion helpers
  const worldToScreen = useCallback((wx: number, wy: number, width: number, height: number) => {
    const cx = width / 2;
    const cy = height / 2;
    return {
      sx: cx + wx * SCALE,
      sy: cy - wy * SCALE,
    };
  }, []);

  const screenToWorld = useCallback((sx: number, sy: number, width: number, height: number) => {
    const cx = width / 2;
    const cy = height / 2;
    return {
      wx: Number(((sx - cx) / SCALE).toFixed(2)),
      wy: Number(((cy - sy) / SCALE).toFixed(2)),
    };
  }, []);

  // Draw arrow helper on canvas
  const drawArrow = (
    ctx: CanvasRenderingContext2D,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    lineWidth: number = 2.5,
    label?: string,
    dashed: boolean = false
  ) => {
    const headLen = 10;
    const angle = Math.atan2(y2 - y1, x2 - x1);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lineWidth;
    if (dashed) {
      ctx.setLineDash([5, 5]);
    }

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();

    if (label) {
      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = color;
      ctx.fillText(label, x2 + 8, y2 - 8);
    }
    ctx.restore();
  };

  // Main 60 FPS Canvas Render Effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width || 680;
    const height = rect.height || 420;

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Clear dark slate canvas background
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const maxUnitsX = Math.ceil(width / (2 * SCALE)) + 2;
    const maxUnitsY = Math.ceil(height / (2 * SCALE)) + 2;

    // Base Coordinate Grid
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#141e33';
    for (let gx = -maxUnitsX; gx <= maxUnitsX; gx++) {
      const sx = cx + gx * SCALE;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, height);
      ctx.stroke();
    }
    for (let gy = -maxUnitsY; gy <= maxUnitsY; gy++) {
      const sy = cy - gy * SCALE;
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(width, sy);
      ctx.stroke();
    }

    // Principal Axes (X and Y)
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(width, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, height);
    ctx.stroke();

    // Axis Tick numbers
    ctx.fillStyle = '#64748b';
    ctx.font = '10px "IBM Plex Mono", monospace';
    for (let gx = -maxUnitsX; gx <= maxUnitsX; gx++) {
      if (gx === 0) continue;
      ctx.fillText(String(gx), cx + gx * SCALE - 4, cy + 14);
    }
    for (let gy = -maxUnitsY; gy <= maxUnitsY; gy++) {
      if (gy === 0) continue;
      ctx.fillText(String(gy), cx + 6, cy - gy * SCALE + 4);
    }

    // ========================================================================
    // TAB 1: VECTOR SANDBOX
    // ========================================================================
    if (activeTab === 'vectors') {
      // Optional Unit Circle & Pythagorean Right Triangle Hint Overlay
      if (showPythagoreanHint) {
        // Draw unit circle |v| = 1
        ctx.save();
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.28)';
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, SCALE, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(52, 211, 153, 0.7)';
        ctx.font = '11px "IBM Plex Mono", monospace';
        ctx.fillText('Unit Circle |v| = 1', cx + SCALE + 6, cy - 6);

        // Draw right-triangle projection for scaledA
        const tipA = worldToScreen(scaledA.x, scaledA.y, width, height);
        const baseAx = worldToScreen(scaledA.x, 0, width, height);

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(baseAx.sx, baseAx.sy);
        ctx.lineTo(tipA.sx, tipA.sy);
        ctx.stroke();

        // Right angle box
        const signX = scaledA.x >= 0 ? -8 : 8;
        const signY = scaledA.y >= 0 ? -8 : 8;
        ctx.setLineDash([]);
        ctx.strokeRect(baseAx.sx, baseAx.sy, signX, signY);

        ctx.fillStyle = '#7dd3fc';
        ctx.fillText(`Δx = ${scaledA.x.toFixed(2)}`, (cx + baseAx.sx) / 2 - 20, cy + (scaledA.y >= 0 ? 16 : -8));
        ctx.fillText(`Δy = ${scaledA.y.toFixed(2)}`, baseAx.sx + 6, (cy + tipA.sy) / 2);
        ctx.restore();
      }

      const origin = worldToScreen(0, 0, width, height);
      const endA = worldToScreen(scaledA.x, scaledA.y, width, height);
      const endB = worldToScreen(vecB.x, vecB.y, width, height);

      // Parallelogram addition visual if showSum is active
      if (showSum) {
        const endSum = worldToScreen(sumAB.x, sumAB.y, width, height);
        // Tip-to-tail ghost B from tip of A
        drawArrow(ctx, endA.sx, endA.sy, endSum.sx, endSum.sy, 'rgba(245, 158, 11, 0.45)', 1.5, undefined, true);
        // Resultant A + B
        drawArrow(
          ctx,
          origin.sx,
          origin.sy,
          endSum.sx,
          endSum.sy,
          '#c084fc',
          2.5,
          `A+B (${sumAB.x.toFixed(1)}, ${sumAB.y.toFixed(1)})`
        );
      }

      // Difference vector A - B
      if (showDiff) {
        const endDiff = worldToScreen(diffAB.x, diffAB.y, width, height);
        drawArrow(
          ctx,
          origin.sx,
          origin.sy,
          endDiff.sx,
          endDiff.sy,
          '#fb7185',
          2.2,
          `A−B (${diffAB.x.toFixed(1)}, ${diffAB.y.toFixed(1)})`,
          true
        );
      }

      // Vector B
      drawArrow(
        ctx,
        origin.sx,
        origin.sy,
        endB.sx,
        endB.sy,
        '#f59e0b',
        2.8,
        `B (${vecB.x.toFixed(1)}, ${vecB.y.toFixed(1)})`
      );

      // Vector A (or c*A)
      drawArrow(
        ctx,
        origin.sx,
        origin.sy,
        endA.sx,
        endA.sy,
        '#38bdf8',
        3.0,
        `${scalarC !== 1 ? `${scalarC}·A` : 'A'} (${scaledA.x.toFixed(1)}, ${scaledA.y.toFixed(1)})`
      );

      // Normalized Unit Vector a-hat
      if (showUnitA && magA > 1e-6) {
        const endUnit = worldToScreen(unitA.x, unitA.y, width, height);
        drawArrow(
          ctx,
          origin.sx,
          origin.sy,
          endUnit.sx,
          endUnit.sy,
          '#34d399',
          3.2,
          `â (${unitA.x.toFixed(2)}, ${unitA.y.toFixed(2)})`
        );
      }

      // Draggable Handle Circles at tips of A and B
      [
        { pt: endA, color: '#38bdf8' },
        { pt: endB, color: '#f59e0b' },
      ].forEach(({ pt, color }) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, 7, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = color;
        ctx.stroke();
        ctx.restore();
      });
    }

    // ========================================================================
    // TAB 2: SAME GRAPH, DIFFERENT NUMBERS (3 x A*sin(Bx + C) + D)
    // ========================================================================
    if (activeTab === 'same-graph') {
      waves.forEach((w) => {
        ctx.save();
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let px = 0; px <= width; px += 2) {
          const x = (px - cx) / SCALE;
          const y = w.A * Math.sin(w.B * x + w.C) + w.D;
          const py = cy - y * SCALE;
          if (px === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      });
    }

    // ========================================================================
    // TAB 3: DIFFERENT GRAPHS + 2x2 MATRIX PREVIEW
    // ========================================================================
    if (activeTab === 'diff-graphs-matrix') {
      // 1. Optional 2x2 Warped Matrix Grid + Determinant Parallelogram
      if (showMatrixWarp) {
        ctx.save();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = 1;

        for (let k = -6; k <= 6; k++) {
          // Grid lines parallel to warped i-hat
          const p1 = worldToScreen(
            -6 * matrix.m00 + k * matrix.m01,
            -6 * matrix.m10 + k * matrix.m11,
            width,
            height
          );
          const p2 = worldToScreen(
            6 * matrix.m00 + k * matrix.m01,
            6 * matrix.m10 + k * matrix.m11,
            width,
            height
          );
          ctx.beginPath();
          ctx.moveTo(p1.sx, p1.sy);
          ctx.lineTo(p2.sx, p2.sy);
          ctx.stroke();

          // Grid lines parallel to warped j-hat
          const q1 = worldToScreen(
            k * matrix.m00 - 6 * matrix.m01,
            k * matrix.m10 - 6 * matrix.m11,
            width,
            height
          );
          const q2 = worldToScreen(
            k * matrix.m00 + 6 * matrix.m01,
            k * matrix.m10 + 6 * matrix.m11,
            width,
            height
          );
          ctx.beginPath();
          ctx.moveTo(q1.sx, q1.sy);
          ctx.lineTo(q2.sx, q2.sy);
          ctx.stroke();
        }

        // Shade the Determinant Unit Square -> Parallelogram
        const o = worldToScreen(0, 0, width, height);
        const iTip = worldToScreen(matrix.m00, matrix.m10, width, height);
        const jTip = worldToScreen(matrix.m01, matrix.m11, width, height);
        const ijTip = worldToScreen(matrix.m00 + matrix.m01, matrix.m10 + matrix.m11, width, height);

        ctx.fillStyle = detM >= 0 ? 'rgba(56, 189, 248, 0.16)' : 'rgba(244, 63, 94, 0.18)';
        ctx.beginPath();
        ctx.moveTo(o.sx, o.sy);
        ctx.lineTo(iTip.sx, iTip.sy);
        ctx.lineTo(ijTip.sx, ijTip.sy);
        ctx.lineTo(jTip.sx, jTip.sy);
        ctx.closePath();
        ctx.fill();

        drawArrow(ctx, o.sx, o.sy, iTip.sx, iTip.sy, '#34d399', 2.8, `î' (${matrix.m00}, ${matrix.m10})`);
        drawArrow(ctx, o.sx, o.sy, jTip.sx, jTip.sy, '#fb7185', 2.8, `ĵ' (${matrix.m01}, ${matrix.m11})`);
        ctx.restore();
      }

      // 2. Function curves: sin(x), cos(x), tan(x), and x^gamma
      const plotFunction = (fn: (x: number) => number | null, color: string, lineWidth = 2.2) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        let penDown = false;
        for (let px = 0; px <= width; px += 1.5) {
          const x = (px - cx) / SCALE;
          const y = fn(x);
          if (y === null || !Number.isFinite(y) || Math.abs(y) > 12) {
            penDown = false;
            continue;
          }
          const py = cy - y * SCALE;
          if (!penDown) {
            ctx.moveTo(px, py);
            penDown = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();
        ctx.restore();
      };

      if (showSin) plotFunction((x) => Math.sin(x), '#38bdf8');
      if (showCos) plotFunction((x) => Math.cos(x), '#a855f7');
      if (showTan) {
        if (showAsymptoteHint) {
          // Vertical asymptotes at x = pi/2 + k*pi
          ctx.save();
          ctx.strokeStyle = 'rgba(251, 113, 133, 0.45)';
          ctx.setLineDash([5, 5]);
          for (let k = -3; k <= 3; k++) {
            const asymX = Math.PI / 2 + k * Math.PI;
            const sx = cx + asymX * SCALE;
            ctx.beginPath();
            ctx.moveTo(sx, 0);
            ctx.lineTo(sx, height);
            ctx.stroke();
          }
          ctx.restore();
        }
        plotFunction((x) => {
          const c = Math.cos(x);
          if (Math.abs(c) < 0.08) return null;
          return Math.tan(x);
        }, '#f43f5e');
      }
      if (showGamma) {
        // DaVinci Resolve Gamma Transfer Curve y = x^gamma on [0, 4]
        plotFunction((x) => (x >= 0 ? Math.pow(x, gammaVal) : null), '#f59e0b', 2.8);
      }
    }

    ctx.restore();
  }, [
    activeTab,
    scaledA.x,
    scaledA.y,
    vecB.x,
    vecB.y,
    scalarC,
    showSum,
    showDiff,
    showUnitA,
    showPythagoreanHint,
    waves,
    showSin,
    showCos,
    showTan,
    showAsymptoteHint,
    showGamma,
    gammaVal,
    showMatrixWarp,
    matrix,
    detM,
    worldToScreen,
  ]);

  // Pointer dragging for Vector Sandbox
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activeTab !== 'vectors') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    const endA = worldToScreen(scaledA.x, scaledA.y, rect.width, rect.height);
    const endB = worldToScreen(vecB.x, vecB.y, rect.width, rect.height);

    const distA = Math.hypot(sx - endA.sx, sy - endA.sy);
    const distB = Math.hypot(sx - endB.sx, sy - endB.sy);

    if (distA <= 18 && distA <= distB) {
      setDraggingTarget('A');
      e.currentTarget.setPointerCapture(e.pointerId);
    } else if (distB <= 18) {
      setDraggingTarget('B');
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingTarget || activeTab !== 'vectors') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const { wx, wy } = screenToWorld(sx, sy, rect.width, rect.height);

    // Clamp to reasonable viewport bounds
    const clampedX = Math.max(-6, Math.min(6, Math.round(wx * 4) / 4));
    const clampedY = Math.max(-4, Math.min(4, Math.round(wy * 4) / 4));

    if (draggingTarget === 'A') {
      setScalarC(1.0);
      setVecA({ x: clampedX, y: clampedY });
    } else {
      setVecB({ x: clampedX, y: clampedY });
    }
  };

  const handlePointerUp = () => {
    setDraggingTarget(null);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Lab Top Bar & 3 Switchable Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-sky-400 font-medium mb-1">
            <Compass className="w-4 h-4" />
            <span>Interactive 60 FPS Coordinate Plane & Linear Algebra Engine</span>
          </div>
          <h3 className="text-lg font-semibold text-slate-100">
            Visual Vector, Function & 2×2 Matrix Transformation Lab
          </h3>
        </div>

        {/* 3 Required Mode Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('vectors')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'vectors'
                ? 'bg-sky-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            1. Vector Sandbox
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('same-graph')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'same-graph'
                ? 'bg-sky-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            2. Same Graph, Different Numbers
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('diff-graphs-matrix')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'diff-graphs-matrix'
                ? 'bg-sky-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            3. Different Graphs + 2×2 Matrix
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout: Left Interactive Stage (65%) + Right Control & Math Deck (35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Zone: HTML5 Canvas Stage */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-lg border border-slate-800 bg-slate-900/50 overflow-hidden">
          <div className="px-3.5 py-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>
              {activeTab === 'vectors'
                ? 'Drag vector tips A (cyan) or B (amber) directly on the coordinate grid'
                : activeTab === 'same-graph'
                ? 'Comparing 3 harmonic curves y = A·sin(B·x + C) + D simultaneously'
                : 'Nonlinear transfer curves & 2×2 linear basis grid transformation'}
            </span>
            <button
              type="button"
              onClick={() => {
                setVecA({ x: 3, y: 2 });
                setVecB({ x: -1.5, y: 2.5 });
                setScalarC(1.0);
                setMatrix({ m00: 1.5, m01: 0.5, m10: 0.25, m11: 1.25 });
                setGammaVal(2.2);
              }}
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Stage</span>
            </button>
          </div>

          <div className="relative w-full h-[400px]">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className={`w-full h-full block touch-none ${
                activeTab === 'vectors' ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair'
              }`}
            />
          </div>

          {/* Live Telemetry Readout Bar */}
          <div className="px-3.5 py-2.5 border-t border-slate-800 bg-slate-950/90 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
            {activeTab === 'vectors' && (
              <>
                <span className="text-sky-400">
                  |c·A| = √({scaledA.x.toFixed(2)}² + {scaledA.y.toFixed(2)}²) ={' '}
                  <strong>{magA.toFixed(3)}</strong>
                </span>
                <span className="text-emerald-400">
                  â = ({unitA.x.toFixed(3)}, {unitA.y.toFixed(3)}) | |â| ={' '}
                  {magA > 1e-6 ? '1.000' : '0.000'}
                </span>
                <span className="text-amber-400">A · B = {dotAB.toFixed(2)}</span>
              </>
            )}
            {activeTab === 'same-graph' && (
              <span className="text-slate-300">
                A = Amplitude (vertical stretch) · B = Angular Frequency (cycles) · C = Phase Shift · D = Vertical Offset
              </span>
            )}
            {activeTab === 'diff-graphs-matrix' && (
              <>
                <span className="text-emerald-400">
                  î&apos; = [{matrix.m00.toFixed(2)}, {matrix.m10.toFixed(2)}]ᵀ
                </span>
                <span className="text-rose-400">
                  ĵ&apos; = [{matrix.m01.toFixed(2)}, {matrix.m11.toFixed(2)}]ᵀ
                </span>
                <span className="text-amber-300">
                  det(M) = ad − bc = <strong>{detM.toFixed(3)}</strong> (Signed Area Scale)
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right Zone: Control & Concept Deck */}
        <div className="lg:col-span-5 rounded-lg border border-slate-800 bg-slate-900/70 p-4 flex flex-col justify-between space-y-4">
          {activeTab === 'vectors' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-100">Vector Controls & Overlays</h4>
                <button
                  type="button"
                  onClick={() => setShowPythagoreanHint((p) => !p)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    showPythagoreanHint
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Pythagorean & Unit Circle Hint</span>
                </button>
              </div>

              {/* Vector A sliders */}
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2.5 text-xs">
                <div className="flex justify-between font-mono text-sky-400 font-semibold">
                  <span>Vector A = [{vecA.x.toFixed(2)}, {vecA.y.toFixed(2)}]ᵀ</span>
                  <span>Scalar c = {scalarC.toFixed(2)}</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-400 mb-1">A_x: {vecA.x}</label>
                    <input
                      type="range"
                      min={-5}
                      max={5}
                      step={0.25}
                      value={vecA.x}
                      onChange={(e) => setVecA((v) => ({ ...v, x: Number(e.target.value) }))}
                      className="w-full accent-sky-400"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">A_y: {vecA.y}</label>
                    <input
                      type="range"
                      min={-4}
                      max={4}
                      step={0.25}
                      value={vecA.y}
                      onChange={(e) => setVecA((v) => ({ ...v, y: Number(e.target.value) }))}
                      className="w-full accent-sky-400"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Scale c: {scalarC}</label>
                    <input
                      type="range"
                      min={-2}
                      max={2}
                      step={0.25}
                      value={scalarC}
                      onChange={(e) => setScalarC(Number(e.target.value))}
                      className="w-full accent-sky-400"
                    />
                  </div>
                </div>
              </div>

              {/* Vector B sliders */}
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2.5 text-xs">
                <div className="flex justify-between font-mono text-amber-400 font-semibold">
                  <span>Vector B = [{vecB.x.toFixed(2)}, {vecB.y.toFixed(2)}]ᵀ</span>
                  <span>|B| = {magB.toFixed(3)}</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">B_x: {vecB.x}</label>
                    <input
                      type="range"
                      min={-5}
                      max={5}
                      step={0.25}
                      value={vecB.x}
                      onChange={(e) => setVecB((v) => ({ ...v, x: Number(e.target.value) }))}
                      className="w-full accent-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">B_y: {vecB.y}</label>
                    <input
                      type="range"
                      min={-4}
                      max={4}
                      step={0.25}
                      value={vecB.y}
                      onChange={(e) => setVecB((v) => ({ ...v, y: Number(e.target.value) }))}
                      className="w-full accent-amber-400"
                    />
                  </div>
                </div>
              </div>

              {/* Vector Operation Toggle Buttons */}
              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setShowSum((s) => !s)}
                  className={`px-3 py-1.5 rounded-md font-medium border transition-colors ${
                    showSum
                      ? 'bg-purple-500/20 border-purple-400 text-purple-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Show Sum (A + B)
                </button>
                <button
                  type="button"
                  onClick={() => setShowDiff((s) => !s)}
                  className={`px-3 py-1.5 rounded-md font-medium border transition-colors ${
                    showDiff
                      ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Show Difference (A − B)
                </button>
                <button
                  type="button"
                  onClick={() => setShowUnitA((s) => !s)}
                  className={`px-3 py-1.5 rounded-md font-medium border transition-colors ${
                    showUnitA
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Show Normalized Unit Vector â
                </button>
              </div>

              {/* Live KaTeX Math Verification */}
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs space-y-1">
                <div className="text-slate-400 font-medium">Live Euclidean Magnitude & Normalization:</div>
                <MathBlock
                  displayMode={false}
                  latex={`\\|\\vec{A}\\| = \\sqrt{(${scaledA.x.toFixed(2)})^2 + (${scaledA.y.toFixed(2)})^2} = ${magA.toFixed(3)}, \\quad \\hat{a} = \\frac{\\vec{A}}{\\|\\vec{A}\\|} = \\begin{bmatrix} ${unitA.x.toFixed(3)} \\\\ ${unitA.y.toFixed(3)} \\end{bmatrix}`}
                />
              </div>
            </div>
          )}

          {activeTab === 'same-graph' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-sky-400" />
                  <span>3-Wave Parameter Comparison</span>
                </h4>
                <MathBlock displayMode={false} latex="y = A\sin(Bx + C) + D" className="text-xs text-slate-300" />
              </div>

              <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {waves.map((w, idx) => (
                  <div
                    key={w.id}
                    className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold" style={{ color: w.color }}>
                      <span>{w.label}</span>
                      <span className="font-mono text-[11px]">
                        {w.A}·sin({w.B}x + {w.C}) + {w.D}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2 font-mono text-[11px]">
                      <div>
                        <label className="block text-slate-400">A: {w.A}</label>
                        <input
                          type="range"
                          min={0.25}
                          max={3.5}
                          step={0.25}
                          value={w.A}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setWaves((prev) => prev.map((item, i) => (i === idx ? { ...item, A: val } : item)));
                          }}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400">B: {w.B}</label>
                        <input
                          type="range"
                          min={0.25}
                          max={4.0}
                          step={0.25}
                          value={w.B}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setWaves((prev) => prev.map((item, i) => (i === idx ? { ...item, B: val } : item)));
                          }}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400">C: {w.C}</label>
                        <input
                          type="range"
                          min={-3.1}
                          max={3.1}
                          step={0.2}
                          value={w.C}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setWaves((prev) => prev.map((item, i) => (i === idx ? { ...item, C: val } : item)));
                          }}
                          className="w-full"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-400">D: {w.D}</label>
                        <input
                          type="range"
                          min={-2.5}
                          max={2.5}
                          step={0.25}
                          value={w.D}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            setWaves((prev) => prev.map((item, i) => (i === idx ? { ...item, D: val } : item)));
                          }}
                          className="w-full"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'diff-graphs-matrix' && (
            <div className="space-y-3.5 text-xs">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                  <Grid className="w-4 h-4 text-emerald-400" />
                  <span>Functions & 2×2 Basis Matrix</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setShowAsymptoteHint((p) => !p)}
                  className={`px-2 py-1 rounded border text-[11px] transition-colors ${
                    showAsymptoteHint
                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Asymptote Hint
                </button>
              </div>

              {/* Function Toggles */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowSin((v) => !v)}
                  className={`px-2.5 py-1 rounded border font-mono ${
                    showSin
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  sin(x)
                </button>
                <button
                  type="button"
                  onClick={() => setShowCos((v) => !v)}
                  className={`px-2.5 py-1 rounded border font-mono ${
                    showCos
                      ? 'bg-purple-500/20 border-purple-400 text-purple-300'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  cos(x)
                </button>
                <button
                  type="button"
                  onClick={() => setShowTan((v) => !v)}
                  className={`px-2.5 py-1 rounded border font-mono ${
                    showTan
                      ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  tan(x)
                </button>
                <button
                  type="button"
                  onClick={() => setShowGamma((v) => !v)}
                  className={`px-2.5 py-1 rounded border font-mono ${
                    showGamma
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  x^γ (DaVinci Gamma)
                </button>
                <button
                  type="button"
                  onClick={() => setShowMatrixWarp((v) => !v)}
                  className={`px-2.5 py-1 rounded border font-mono ${
                    showMatrixWarp
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  2×2 Matrix Grid
                </button>
              </div>

              {/* DaVinci Resolve Gamma Slider */}
              {showGamma && (
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1">
                  <div className="flex justify-between font-mono text-amber-300">
                    <span>DaVinci Resolve Gamma Exponent (γ)</span>
                    <span>γ = {gammaVal.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={3.0}
                    step={0.05}
                    value={gammaVal}
                    onChange={(e) => setGammaVal(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>
              )}

              {/* 2x2 Matrix Basis Sliders */}
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300 font-medium">2×2 Matrix Columns (Warped Basis Vectors):</span>
                  <span className="font-mono text-amber-300">det(M) = {detM.toFixed(2)}</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 font-mono">
                  <div className="p-2 rounded bg-slate-900 border border-emerald-500/30">
                    <div className="text-emerald-400 mb-1">Col 1: î&apos; = ({matrix.m00}, {matrix.m10})</div>
                    <label className="block text-slate-400 text-[11px]">m00 (x): {matrix.m00}</label>
                    <input
                      type="range"
                      min={-2.5}
                      max={2.5}
                      step={0.25}
                      value={matrix.m00}
                      onChange={(e) => setMatrix((m) => ({ ...m, m00: Number(e.target.value) }))}
                      className="w-full accent-emerald-400"
                    />
                    <label className="block text-slate-400 text-[11px] mt-1">m10 (y): {matrix.m10}</label>
                    <input
                      type="range"
                      min={-2.5}
                      max={2.5}
                      step={0.25}
                      value={matrix.m10}
                      onChange={(e) => setMatrix((m) => ({ ...m, m10: Number(e.target.value) }))}
                      className="w-full accent-emerald-400"
                    />
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-rose-500/30">
                    <div className="text-rose-400 mb-1">Col 2: ĵ&apos; = ({matrix.m01}, {matrix.m11})</div>
                    <label className="block text-slate-400 text-[11px]">m01 (x): {matrix.m01}</label>
                    <input
                      type="range"
                      min={-2.5}
                      max={2.5}
                      step={0.25}
                      value={matrix.m01}
                      onChange={(e) => setMatrix((m) => ({ ...m, m01: Number(e.target.value) }))}
                      className="w-full accent-rose-400"
                    />
                    <label className="block text-slate-400 text-[11px] mt-1">m11 (y): {matrix.m11}</label>
                    <input
                      type="range"
                      min={-2.5}
                      max={2.5}
                      step={0.25}
                      value={matrix.m11}
                      onChange={(e) => setMatrix((m) => ({ ...m, m11: Number(e.target.value) }))}
                      className="w-full accent-rose-400"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
