import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Compass, Eye, RotateCcw, AlertTriangle, CheckCircle2, Grid } from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface SpanBasisLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

export const SpanBasisLab: React.FC<SpanBasisLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Basis vectors v and w
  const [vecV, setVecV] = useState<{ x: number; y: number }>({ x: 2.0, y: 0.5 });
  const [vecW, setVecW] = useState<{ x: number; y: number }>({ x: 0.5, y: 1.5 });

  // Linear combination scalars a and b
  const [scalarA, setScalarA] = useState<number>(1.5);
  const [scalarB, setScalarB] = useState<number>(1.0);

  // Draggable Target Vector t
  const [targetT, setTargetT] = useState<{ x: number; y: number }>({ x: 3.5, y: 2.25 });

  // Visual toggles
  const [showCustomGrid, setShowCustomGrid] = useState<boolean>(true);
  const [showHintGuides, setShowHintGuides] = useState<boolean>(true);
  const [draggingHandle, setDraggingHandle] = useState<'V' | 'W' | 'T' | null>(null);

  useEffect(() => {
    if (typeof externalHintToggle === 'boolean') {
      setShowHintGuides(externalHintToggle);
    }
  }, [externalHintToggle]);

  // Determinant of [v w]: det = v_x * w_y - v_y * w_x
  const detVW = vecV.x * vecW.y - vecV.y * vecW.x;
  const isCollinear = Math.abs(detVW) < 1e-4;

  // Compute coordinates (c1, c2) of targetT in basis {v, w} via Cramer's Rule / 2x2 Inverse:
  // c1 * v + c2 * w = t
  const customCoords = !isCollinear
    ? {
        c1: (targetT.x * vecW.y - targetT.y * vecW.x) / detVW,
        c2: (vecV.x * targetT.y - vecV.y * targetT.x) / detVW,
      }
    : null;

  // Current linear combination a*v + b*w
  const comboVec = {
    x: scalarA * vecV.x + scalarB * vecW.x,
    y: scalarA * vecV.y + scalarB * vecW.y,
  };

  useEffect(() => {
    if (!onStateChange) return;
    onStateChange(
      `SpanBasisLab [2D Span & Basis Engine] | Basis v=(${vecV.x.toFixed(2)}, ${vecV.y.toFixed(2)}), w=(${vecW.x.toFixed(2)}, ${vecW.y.toFixed(2)}) | det([v w])=${detVW.toFixed(3)} (${
        isCollinear ? 'COLLINEAR RANK-1 COLLAPSE' : 'Linearly Independent 2D Basis'
      }) | Linear Combination: ${scalarA.toFixed(2)}*v + ${scalarB.toFixed(2)}*w = (${comboVec.x.toFixed(2)}, ${comboVec.y.toFixed(2)}) | Target t=(${targetT.x.toFixed(2)}, ${targetT.y.toFixed(2)}) in {v,w} basis = ${
        customCoords
          ? `[${customCoords.c1.toFixed(2)}, ${customCoords.c2.toFixed(2)}]`
          : 'Unreachable (Outside 1D Line Span)'
      }`
    );
  }, [
    vecV.x,
    vecV.y,
    vecW.x,
    vecW.y,
    scalarA,
    scalarB,
    targetT.x,
    targetT.y,
    detVW,
    isCollinear,
  ]);

  const SCALE = 48; // pixels per 1.0 unit

  const worldToScreen = useCallback((wx: number, wy: number, width: number, height: number) => {
    return {
      sx: width / 2 + wx * SCALE,
      sy: height / 2 - wy * SCALE,
    };
  }, []);

  const screenToWorld = useCallback((sx: number, sy: number, width: number, height: number) => {
    return {
      wx: Number(((sx - width / 2) / SCALE).toFixed(2)),
      wy: Number(((height / 2 - sy) / SCALE).toFixed(2)),
    };
  }, []);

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
    if (dashed) ctx.setLineDash([5, 5]);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(
      x2 - headLen * Math.cos(angle - Math.PI / 6),
      y2 - headLen * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      x2 - headLen * Math.cos(angle + Math.PI / 6),
      y2 - headLen * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();

    if (label) {
      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = color;
      ctx.fillText(label, x2 + 8, y2 - 8);
    }
    ctx.restore();
  };

  // 60 FPS Canvas Rendering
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

    // Background
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const maxUnitsX = Math.ceil(width / (2 * SCALE)) + 2;
    const maxUnitsY = Math.ceil(height / (2 * SCALE)) + 2;

    // 1. Standard Cartesian Grid (Subtle)
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#111827';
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

    // Standard X and Y Axes
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(width, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, height);
    ctx.stroke();

    // 2. Custom Tilted Span Grid (Generated by integer combinations i*v + j*w)
    if (showCustomGrid) {
      if (isCollinear) {
        // Collinear collapse: entire span is a single 1D line through the origin!
        const dir =
          Math.hypot(vecV.x, vecV.y) >= Math.hypot(vecW.x, vecW.y) ? vecV : vecW;
        if (Math.hypot(dir.x, dir.y) > 1e-4) {
          const p1 = worldToScreen(-10 * dir.x, -10 * dir.y, width, height);
          const p2 = worldToScreen(10 * dir.x, 10 * dir.y, width, height);
          ctx.save();
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.7)';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(p1.sx, p1.sy);
          ctx.lineTo(p2.sx, p2.sy);
          ctx.stroke();
          ctx.restore();
        }
      } else {
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.lineWidth = 1;
        for (let k = -8; k <= 8; k++) {
          // Lines parallel to v
          const p1 = worldToScreen(
            -8 * vecV.x + k * vecW.x,
            -8 * vecV.y + k * vecW.y,
            width,
            height
          );
          const p2 = worldToScreen(
            8 * vecV.x + k * vecW.x,
            8 * vecV.y + k * vecW.y,
            width,
            height
          );
          ctx.beginPath();
          ctx.moveTo(p1.sx, p1.sy);
          ctx.lineTo(p2.sx, p2.sy);
          ctx.stroke();

          // Lines parallel to w
          const q1 = worldToScreen(
            k * vecV.x - 8 * vecW.x,
            k * vecV.y - 8 * vecW.y,
            width,
            height
          );
          const q2 = worldToScreen(
            k * vecV.x + 8 * vecW.x,
            k * vecV.y + 8 * vecW.y,
            width,
            height
          );
          ctx.beginPath();
          ctx.moveTo(q1.sx, q1.sy);
          ctx.lineTo(q2.sx, q2.sy);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    const origin = worldToScreen(0, 0, width, height);

    // 3. Parallelogram Projection Hint Guides for Target Point t = c1*v + c2*w
    if (showHintGuides && customCoords) {
      const c1v = worldToScreen(
        customCoords.c1 * vecV.x,
        customCoords.c1 * vecV.y,
        width,
        height
      );
      const c2w = worldToScreen(
        customCoords.c2 * vecW.x,
        customCoords.c2 * vecW.y,
        width,
        height
      );
      const tScreen = worldToScreen(targetT.x, targetT.y, width, height);

      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.6)';
      ctx.beginPath();
      ctx.moveTo(origin.sx, origin.sy);
      ctx.lineTo(c1v.sx, c1v.sy);
      ctx.lineTo(tScreen.sx, tScreen.sy);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
      ctx.beginPath();
      ctx.moveTo(origin.sx, origin.sy);
      ctx.lineTo(c2w.sx, c2w.sy);
      ctx.lineTo(tScreen.sx, tScreen.sy);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Scaled Vectors a*v, b*w, and Tip-to-Tail Sum a*v + b*w
    const scaledV = worldToScreen(scalarA * vecV.x, scalarA * vecV.y, width, height);
    const endCombo = worldToScreen(comboVec.x, comboVec.y, width, height);

    // Tip-to-tail b*w starting from tip of a*v
    drawArrow(
      ctx,
      scaledV.sx,
      scaledV.sy,
      endCombo.sx,
      endCombo.sy,
      'rgba(245, 158, 11, 0.65)',
      2.0,
      `${scalarB}w`,
      true
    );

    // Scaled a*v
    drawArrow(
      ctx,
      origin.sx,
      origin.sy,
      scaledV.sx,
      scaledV.sy,
      'rgba(52, 211, 153, 0.65)',
      2.0,
      `${scalarA}v`,
      true
    );

    // Resultant Linear Combination a*v + b*w
    drawArrow(
      ctx,
      origin.sx,
      origin.sy,
      endCombo.sx,
      endCombo.sy,
      '#c084fc',
      2.6,
      `a·v + b·w (${comboVec.x.toFixed(1)}, ${comboVec.y.toFixed(1)})`
    );

    // 5. Primary Basis Vectors v (Emerald) and w (Amber)
    const tipV = worldToScreen(vecV.x, vecV.y, width, height);
    const tipW = worldToScreen(vecW.x, vecW.y, width, height);
    const tipT = worldToScreen(targetT.x, targetT.y, width, height);

    drawArrow(
      ctx,
      origin.sx,
      origin.sy,
      tipV.sx,
      tipV.sy,
      '#34d399',
      3.2,
      `v (${vecV.x.toFixed(1)}, ${vecV.y.toFixed(1)})`
    );
    drawArrow(
      ctx,
      origin.sx,
      origin.sy,
      tipW.sx,
      tipW.sy,
      '#f59e0b',
      3.2,
      `w (${vecW.x.toFixed(1)}, ${vecW.y.toFixed(1)})`
    );

    // 6. Draggable Target Point t (Cyan diamond/circle)
    ctx.save();
    ctx.beginPath();
    ctx.arc(tipT.sx, tipT.sy, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#0284c7';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#7dd3fc';
    ctx.stroke();
    ctx.font = 'bold 12px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(
      `Target t (${targetT.x.toFixed(1)}, ${targetT.y.toFixed(1)})`,
      tipT.sx + 10,
      tipT.sy + 4
    );
    ctx.restore();

    // Draggable handles on tips of v and w
    [
      { pt: tipV, color: '#34d399' },
      { pt: tipW, color: '#f59e0b' },
    ].forEach(({ pt, color }) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(pt.sx, pt.sy, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = color;
      ctx.stroke();
      ctx.restore();
    });

    ctx.restore();
  }, [
    vecV,
    vecW,
    scalarA,
    scalarB,
    targetT,
    showCustomGrid,
    showHintGuides,
    isCollinear,
    customCoords,
    comboVec.x,
    comboVec.y,
    worldToScreen,
  ]);

  // Pointer dragging for v, w, and target t
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;

    const tipV = worldToScreen(vecV.x, vecV.y, rect.width, rect.height);
    const tipW = worldToScreen(vecW.x, vecW.y, rect.width, rect.height);
    const tipT = worldToScreen(targetT.x, targetT.y, rect.width, rect.height);

    const dV = Math.hypot(sx - tipV.sx, sy - tipV.sy);
    const dW = Math.hypot(sx - tipW.sx, sy - tipW.sy);
    const dT = Math.hypot(sx - tipT.sx, sy - tipT.sy);

    const minDist = Math.min(dV, dW, dT);
    if (minDist > 20) return;

    if (minDist === dT) setDraggingHandle('T');
    else if (minDist === dV) setDraggingHandle('V');
    else setDraggingHandle('W');

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingHandle) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const { wx, wy } = screenToWorld(sx, sy, rect.width, rect.height);

    const clampedX = Math.max(-5.5, Math.min(5.5, Math.round(wx * 4) / 4));
    const clampedY = Math.max(-3.5, Math.min(3.5, Math.round(wy * 4) / 4));

    if (draggingHandle === 'V') setVecV({ x: clampedX, y: clampedY });
    else if (draggingHandle === 'W') setVecW({ x: clampedX, y: clampedY });
    else setTargetT({ x: clampedX, y: clampedY });
  };

  const handlePointerUp = () => {
    setDraggingHandle(null);
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Top Bar & Basis Presets */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-amber-400 font-medium mb-1">
            <Compass className="w-4 h-4" />
            <span>Interactive 60 FPS Linear Combination, Span & Custom Basis Engine</span>
          </div>
          <h3 className="text-lg font-semibold text-slate-100">
            2D Basis Vectors, Custom Span Grid & Collinear Collapse Lab
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => {
              setVecV({ x: 1, y: 0 });
              setVecW({ x: 0, y: 1 });
            }}
            className="px-2.5 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800"
          >
            Standard Basis &#123;î, ĵ&#125;
          </button>
          <button
            type="button"
            onClick={() => {
              setVecV({ x: 2.0, y: 0.5 });
              setVecW({ x: 0.5, y: 1.5 });
            }}
            className="px-2.5 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-sky-300 border border-slate-800"
          >
            Skewed 2D Basis
          </button>
          <button
            type="button"
            onClick={() => {
              setVecV({ x: 1.5, y: 1.5 });
              setVecW({ x: -1.5, y: 1.5 });
            }}
            className="px-2.5 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-800"
          >
            Rotated Orthogonal Basis
          </button>
          <button
            type="button"
            onClick={() => {
              setVecV({ x: 2.0, y: 1.0 });
              setVecW({ x: -1.0, y: -0.5 });
            }}
            className="px-2.5 py-1.5 rounded bg-rose-950/50 hover:bg-rose-900/60 text-rose-300 border border-rose-500/40 font-semibold"
          >
            Collinear Collapse (Rank 1)
          </button>
        </div>
      </div>

      {/* Warning Banner when Basis Vectors Collapse onto the Same Line (det = 0) */}
      {isCollinear && (
        <div className="p-4 rounded-xl bg-rose-950/40 border border-rose-500/60 flex items-center gap-3 text-xs text-rose-200 animate-pulse">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <strong className="font-semibold text-sm block text-rose-300">
              Linearly Dependent! 2D Span Collapsed to 1D Line (Rank 1)
            </strong>
            <span>
              Because <code className="font-mono">v_x·w_y − v_y·w_x = 0</code>, vector{' '}
              <code className="font-mono">w</code> is just a scalar multiple of{' '}
              <code className="font-mono">v</code>. They can no longer reach points off their shared
              red line, so <code className="font-mono">&#123;v, w&#125;</code> is NOT a valid basis
              for ℝ²!
            </span>
          </div>
        </div>
      )}

      {/* Two-Zone Sandbox Layout: Left Canvas (65%) + Right Control & Custom Coordinate Deck (35%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Zone: Interactive HTML5 Canvas */}
        <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/50 overflow-hidden flex flex-col justify-between">
          <div className="px-3.5 py-2 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>
              Drag basis vectors <strong className="text-emerald-400">v</strong> (green),{' '}
              <strong className="text-amber-400">w</strong> (amber), or{' '}
              <strong className="text-sky-400">Target t</strong> (cyan) on the grid
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowCustomGrid((g) => !g)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] ${
                  showCustomGrid
                    ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <Grid className="w-3 h-3" />
                <span>Custom Span Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setShowHintGuides((h) => !h)}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] ${
                  showHintGuides
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <Eye className="w-3 h-3" />
                <span>Parallelogram Hint</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setVecV({ x: 2.0, y: 0.5 });
                  setVecW({ x: 0.5, y: 1.5 });
                  setScalarA(1.5);
                  setScalarB(1.0);
                  setTargetT({ x: 3.5, y: 2.25 });
                }}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="relative w-full h-[400px]">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-full block touch-none cursor-grab active:cursor-grabbing"
            />
          </div>

          <div className="px-3.5 py-2.5 border-t border-slate-800 bg-slate-950/90 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
            <span className={isCollinear ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
              det([v w]) = v_x·w_y − v_y·w_x = {detVW.toFixed(3)}
            </span>
            <span className="text-purple-300">
              a·v + b·w = ({comboVec.x.toFixed(2)}, {comboVec.y.toFixed(2)})
            </span>
          </div>
        </div>

        {/* Right Zone: Sliders, Custom-Basis Coordinate Solver & Independence Diagnostic */}
        <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between space-y-4 text-xs">
          <div className="space-y-3.5">
            {/* Linear Independence Verdict */}
            <div
              className={`p-3.5 rounded-xl border ${
                isCollinear
                  ? 'bg-rose-950/30 border-rose-500/50 text-rose-200'
                  : 'bg-emerald-950/25 border-emerald-500/50 text-emerald-200'
              }`}
            >
              <div className="flex items-center gap-2 font-mono font-semibold">
                {isCollinear ? (
                  <>
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                    <span>DEPENDENT: Span(v, w) = 1D Line (Dim = 1)</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>INDEPENDENT: Span(v, w) = Full ℝ² Plane (Dim = 2)</span>
                  </>
                )}
              </div>
              {showHintGuides && (
                <div className="mt-1.5 text-[11px] opacity-90">
                  <MathBlock
                    displayMode={false}
                    latex={`\\det\\begin{bmatrix} ${vecV.x} & ${vecW.x} \\\\ ${vecV.y} & ${vecW.y} \\end{bmatrix} = (${vecV.x})(${vecW.y}) - (${vecV.y})(${vecW.x}) = ${detVW.toFixed(2)}`}
                  />
                </div>
              )}
            </div>

            {/* Linear Combination Scalar Sliders a and b */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5">
              <div className="font-semibold text-purple-300 font-mono">
                Linear Combination Explorer: a·v + b·w
              </div>
              <div className="grid grid-cols-2 gap-3 font-mono">
                <div>
                  <label className="block text-emerald-400 mb-1">Scalar a = {scalarA}</label>
                  <input
                    type="range"
                    min={-3}
                    max={3}
                    step={0.25}
                    value={scalarA}
                    onChange={(e) => setScalarA(Number(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </div>
                <div>
                  <label className="block text-amber-400 mb-1">Scalar b = {scalarB}</label>
                  <input
                    type="range"
                    min={-3}
                    max={3}
                    step={0.25}
                    value={scalarB}
                    onChange={(e) => setScalarB(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>
              </div>
              <MathBlock
                displayMode={false}
                latex={`${scalarA}\\begin{bmatrix} ${vecV.x} \\\\ ${vecV.y} \\end{bmatrix} + ${scalarB}\\begin{bmatrix} ${vecW.x} \\\\ ${vecW.y} \\end{bmatrix} = \\begin{bmatrix} ${comboVec.x.toFixed(2)} \\\\ ${comboVec.y.toFixed(2)} \\end{bmatrix}`}
              />
            </div>

            {/* Real-Time Target Vector Coordinate Decomposition in Basis {v, w} */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between font-mono">
                <span className="text-sky-400 font-semibold">
                  Target t in Custom Basis &#123;v, w&#125;
                </span>
                {customCoords && (
                  <button
                    type="button"
                    onClick={() => {
                      setScalarA(Number(customCoords.c1.toFixed(2)));
                      setScalarB(Number(customCoords.c2.toFixed(2)));
                    }}
                    className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400 text-sky-300 text-[11px]"
                  >
                    Snap a, b to Target t
                  </button>
                )}
              </div>

              <div className="text-slate-300">
                World Coordinates (Standard &#123;î, ĵ&#125;):{' '}
                <code className="font-mono text-sky-300">
                  t = ({targetT.x.toFixed(2)}, {targetT.y.toFixed(2)})
                </code>
              </div>

              {customCoords ? (
                <div className="space-y-1 text-slate-200">
                  <div>
                    Custom Basis Coordinates:{' '}
                    <code className="font-mono text-emerald-300">
                      [t]_&#123;v,w&#125; = ({customCoords.c1.toFixed(3)},{' '}
                      {customCoords.c2.toFixed(3)})
                    </code>
                  </div>
                  <MathBlock
                    displayMode={false}
                    latex={`\\vec{t} = ${customCoords.c1.toFixed(2)}\\vec{v} + ${customCoords.c2.toFixed(2)}\\vec{w}`}
                  />
                </div>
              ) : (
                <div className="text-rose-400 font-mono">
                  Cannot decompose t: Basis &#123;v, w&#125; is collinear (det = 0)!
                </div>
              )}
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
            In After Effects, parenting a child layer to a skewed/rotated parent layer transforms
            the child&apos;s local coordinates into the parent&apos;s custom{' '}
            <code className="font-mono">&#123;v, w&#125;</code> basis grid!
          </div>
        </div>
      </div>
    </div>
  );
};
