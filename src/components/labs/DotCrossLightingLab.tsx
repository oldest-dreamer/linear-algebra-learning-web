import React, { useState, useRef, useEffect } from 'react';
import {
  Sun,
  Compass,
  Box,
  Lightbulb,
  RotateCcw,
  ArrowLeftRight,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface DotCrossLightingLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

interface Vec2 {
  x: number;
  y: number;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export const DotCrossLightingLab: React.FC<DotCrossLightingLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<'dot_lighting' | 'cross_normal'>('dot_lighting');
  const [hintActive, setHintActive] = useState<boolean>(false);

  // Tab 1 State: Draggable 2D Vectors u and v + Lambertian Light angle
  const [uVec, setUVec] = useState<Vec2>({ x: 2.0, y: 2.25 });
  const [vVec, setVVec] = useState<Vec2>({ x: 3.0, y: 0.75 });
  const [draggingVec, setDraggingVec] = useState<'u' | 'v' | null>(null);
  const [lightAngleDeg, setLightAngleDeg] = useState<number>(55); // Angle from +x axis (Normal N = (0, 1) at 90 deg)

  // Tab 2 State: 3D Vectors a and b in isometric view + Order Flip Toggle (a x b vs b x a)
  const [a3D, setA3D] = useState<Vec3>({ x: 2.0, y: 0.5, z: 0.0 });
  const [b3D, setB3D] = useState<Vec3>({ x: 0.5, y: 2.0, z: 0.0 });
  const [flipCrossOrder, setFlipCrossOrder] = useState<boolean>(false); // false = a x b, true = b x a

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (externalHintToggle) {
      setHintActive(true);
    }
  }, [externalHintToggle]);

  // Tab 1 Calculations
  const dotUV = uVec.x * vVec.x + uVec.y * vVec.y;
  const magU = Math.hypot(uVec.x, uVec.y);
  const magV = Math.hypot(vVec.x, vVec.y);
  const cosTheta = magU > 1e-6 && magV > 1e-6 ? Math.max(-1, Math.min(1, dotUV / (magU * magV))) : 0;
  const angleDeg = (Math.acos(cosTheta) * 180) / Math.PI;
  const scalarProj = magV > 1e-6 ? dotUV / magV : 0;
  const projScale = magV > 1e-6 ? dotUV / (magV * magV) : 0;
  const projVec: Vec2 = { x: projScale * vVec.x, y: projScale * vVec.y };

  // Lambertian Lighting calculations (Surface Normal N = (0, 1))
  const lightRad = (lightAngleDeg * Math.PI) / 180;
  const lightVec: Vec2 = { x: Math.cos(lightRad), y: Math.sin(lightRad) };
  const nDotL = lightVec.y; // since N = (0, 1)
  const lambertIntensity = Math.max(0, nDotL);

  // Tab 2 Cross Product Calculations
  const firstVec = flipCrossOrder ? b3D : a3D;
  const secondVec = flipCrossOrder ? a3D : b3D;
  const crossVec: Vec3 = {
    x: firstVec.y * secondVec.z - firstVec.z * secondVec.y,
    y: firstVec.z * secondVec.x - firstVec.x * secondVec.z,
    z: firstVec.x * secondVec.y - firstVec.y * secondVec.x,
  };
  const signedArea2D = firstVec.x * secondVec.y - firstVec.y * secondVec.x;
  const crossMag = Math.hypot(crossVec.x, crossVec.y, crossVec.z);

  // Sync state summary for AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'dot_lighting') {
      onStateChange(
        `DotCrossLightingLab [Tab 1 Dot & Lighting]: u=(${uVec.x.toFixed(2)}, ${uVec.y.toFixed(
          2
        )}), v=(${vVec.x.toFixed(2)}, ${vVec.y.toFixed(2)}), u·v=${dotUV.toFixed(
          2
        )}, angle=${angleDeg.toFixed(1)} deg, N·L=${nDotL.toFixed(
          2
        )}, Lambert=${(lambertIntensity * 100).toFixed(0)}%`
      );
    } else {
      onStateChange(
        `DotCrossLightingLab [Tab 2 Cross & 3D Normal]: Order=${
          flipCrossOrder ? 'b × a (Flipped)' : 'a × b'
        }, a=(${a3D.x}, ${a3D.y}, ${a3D.z}), b=(${b3D.x}, ${b3D.y}, ${
          b3D.z
        }), normal=(${crossVec.x.toFixed(2)}, ${crossVec.y.toFixed(2)}, ${crossVec.z.toFixed(
          2
        )}), signedArea=${signedArea2D.toFixed(2)}`
      );
    }
  }, [
    activeTab,
    uVec,
    vVec,
    dotUV,
    angleDeg,
    nDotL,
    lambertIntensity,
    flipCrossOrder,
    a3D,
    b3D,
    crossVec.x,
    crossVec.y,
    crossVec.z,
    signedArea2D,
    onStateChange,
  ]);

  // Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, height);

    if (activeTab === 'dot_lighting') {
      const cx = width * 0.45;
      const cy = height * 0.56;
      const scale = 62;

      const toScreen = (x: number, y: number) => ({
        sx: cx + x * scale,
        sy: cy - y * scale,
      });

      // Background Grid
      ctx.lineWidth = 1;
      for (let i = -6; i <= 6; i++) {
        const { sx } = toScreen(i, 0);
        const { sy } = toScreen(0, i);
        ctx.strokeStyle = i === 0 ? 'rgba(148, 163, 184, 0.4)' : 'rgba(51, 65, 85, 0.35)';
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, height);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(width, sy);
        ctx.stroke();
      }

      // Infinite line along vector v for projection reference
      if (magV > 1e-4) {
        const ux = vVec.x / magV;
        const uy = vVec.y / magV;
        const pStart = toScreen(-ux * 6, -uy * 6);
        const pEnd = toScreen(ux * 6, uy * 6);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.3)';
        ctx.beginPath();
        ctx.moveTo(pStart.sx, pStart.sy);
        ctx.lineTo(pEnd.sx, pEnd.sy);
        ctx.stroke();
        ctx.restore();
      }

      // Hint Toggle: 90-degree Orthogonal Zero-Dot-Product Line perpendicular to v
      if (hintActive && magV > 1e-4) {
        const nx = -vVec.y / magV;
        const ny = vVec.x / magV;
        const oStart = toScreen(-nx * 5, -ny * 5);
        const oEnd = toScreen(nx * 5, ny * 5);
        ctx.save();
        ctx.setLineDash([6, 4]);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(oStart.sx, oStart.sy);
        ctx.lineTo(oEnd.sx, oEnd.sy);
        ctx.stroke();
        ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = '#fbbf24';
        ctx.fillText('90° Orthogonal Line (u · v = 0)', oEnd.sx - 150, oEnd.sy + 14);
        ctx.restore();
      }

      // Orthogonal drop-line from tip of u to proj_v(u)
      const sU = toScreen(uVec.x, uVec.y);
      const sProj = toScreen(projVec.x, projVec.y);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = hintActive ? '#fbbf24' : 'rgba(248, 250, 252, 0.55)';
      ctx.lineWidth = hintActive ? 2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(sU.sx, sU.sy);
      ctx.lineTo(sProj.sx, sProj.sy);
      ctx.stroke();
      ctx.restore();

      // Right-angle marker at projection foot
      if (magV > 0.2 && Math.hypot(uVec.x - projVec.x, uVec.y - projVec.y) > 0.25) {
        const vxUnit = vVec.x / magV;
        const vyUnit = vVec.y / magV;
        const perpX = uVec.x - projVec.x;
        const perpY = uVec.y - projVec.y;
        const perpLen = Math.hypot(perpX, perpY);
        const pxUnit = perpX / perpLen;
        const pyUnit = perpY / perpLen;
        const boxSize = 0.22;

        const r1 = toScreen(projVec.x - vxUnit * boxSize, projVec.y - vyUnit * boxSize);
        const r2 = toScreen(
          projVec.x - vxUnit * boxSize + pxUnit * boxSize,
          projVec.y - vyUnit * boxSize + pyUnit * boxSize
        );
        const r3 = toScreen(projVec.x + pxUnit * boxSize, projVec.y + pyUnit * boxSize);

        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(r1.sx, r1.sy);
        ctx.lineTo(r2.sx, r2.sy);
        ctx.lineTo(r3.sx, r3.sy);
        ctx.stroke();
      }

      // Helper to draw arrows
      const drawArrow = (
        x0: number,
        y0: number,
        x1: number,
        y1: number,
        color: string,
        label: string,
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
        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy);
        ctx.lineTo(p1.sx, p1.sy);
        ctx.stroke();

        if (len > 6) {
          const angle = Math.atan2(dy, dx);
          const head = 10;
          ctx.beginPath();
          ctx.moveTo(p1.sx, p1.sy);
          ctx.lineTo(
            p1.sx - head * Math.cos(angle - Math.PI / 6),
            p1.sy - head * Math.sin(angle - Math.PI / 6)
          );
          ctx.lineTo(
            p1.sx - head * Math.cos(angle + Math.PI / 6),
            p1.sy - head * Math.sin(angle + Math.PI / 6)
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

      // Draw Vector v (Emerald)
      drawArrow(0, 0, vVec.x, vVec.y, '#34d399', `v = (${vVec.x.toFixed(2)}, ${vVec.y.toFixed(2)})`, 3);

      // Draw Orthogonal Projection Shadow proj_v(u) (Amber)
      drawArrow(
        0,
        0,
        projVec.x,
        projVec.y,
        '#fbbf24',
        `proj_v(u) = (${projVec.x.toFixed(2)}, ${projVec.y.toFixed(2)})`,
        4
      );

      // Draw Vector u (Sky)
      drawArrow(0, 0, uVec.x, uVec.y, '#38bdf8', `u = (${uVec.x.toFixed(2)}, ${uVec.y.toFixed(2)})`, 3.2);

      // Draggable Handles for u and v
      [
        { vec: uVec, color: '#38bdf8' },
        { vec: vVec, color: '#34d399' },
      ].forEach(({ vec, color }) => {
        const sp = toScreen(vec.x, vec.y);
        ctx.beginPath();
        ctx.arc(sp.sx, sp.sy, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#090d16';
        ctx.stroke();
      });
    } else {
      // Tab 2: Isometric 3D Cross Product & Parallelogram Visualizer
      const cx = width * 0.5;
      const cy = height * 0.62;
      const scale = 58;

      // Isometric 3D -> 2D projection: +X goes down-left, +Y goes down-right, +Z goes straight UP
      const isoToScreen = (x: number, y: number, z: number) => {
        const isoX = (y - x) * Math.cos(Math.PI / 6);
        const isoY = (x + y) * Math.sin(Math.PI / 6) - z;
        return {
          sx: cx + isoX * scale,
          sy: cy + isoY * scale,
        };
      };

      // Draw 3D Coordinate Axes (+X, +Y, +Z)
      const draw3DAxis = (x: number, y: number, z: number, label: string, color: string) => {
        const p0 = isoToScreen(0, 0, 0);
        const p1 = isoToScreen(x, y, z);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy);
        ctx.lineTo(p1.sx, p1.sy);
        ctx.stroke();
        ctx.fillStyle = color;
        ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(label, p1.sx + 4, p1.sy - 4);
        ctx.restore();
      };

      draw3DAxis(3.5, 0, 0, '+X', 'rgba(148, 163, 184, 0.55)');
      draw3DAxis(0, 3.5, 0, '+Y', 'rgba(148, 163, 184, 0.55)');
      draw3DAxis(0, 0, 3.5, '+Z (Up)', 'rgba(148, 163, 184, 0.55)');

      // Draw Shaded 3D Parallelogram Spanned by a and b
      const p0 = isoToScreen(0, 0, 0);
      const pA = isoToScreen(a3D.x, a3D.y, a3D.z);
      const pB = isoToScreen(b3D.x, b3D.y, b3D.z);
      const pAB = isoToScreen(a3D.x + b3D.x, a3D.y + b3D.y, a3D.z + b3D.z);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p0.sx, p0.sy);
      ctx.lineTo(pA.sx, pA.sy);
      ctx.lineTo(pAB.sx, pAB.sy);
      ctx.lineTo(pB.sx, pB.sy);
      ctx.closePath();
      ctx.fillStyle =
        crossVec.z >= 0 ? 'rgba(56, 189, 248, 0.22)' : 'rgba(244, 63, 94, 0.25)';
      ctx.fill();
      ctx.strokeStyle =
        crossVec.z >= 0 ? 'rgba(56, 189, 248, 0.7)' : 'rgba(244, 63, 94, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      const draw3DArrow = (v: Vec3, color: string, label: string, widthPx = 3.2) => {
        const end = isoToScreen(v.x, v.y, v.z);
        const dx = end.sx - p0.sx;
        const dy = end.sy - p0.sy;
        const len = Math.hypot(dx, dy);

        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = widthPx;
        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy);
        ctx.lineTo(end.sx, end.sy);
        ctx.stroke();

        if (len > 5) {
          const angle = Math.atan2(dy, dx);
          const head = 10;
          ctx.beginPath();
          ctx.moveTo(end.sx, end.sy);
          ctx.lineTo(
            end.sx - head * Math.cos(angle - Math.PI / 6),
            end.sy - head * Math.sin(angle - Math.PI / 6)
          );
          ctx.lineTo(
            end.sx - head * Math.cos(angle + Math.PI / 6),
            end.sy - head * Math.sin(angle + Math.PI / 6)
          );
          ctx.closePath();
          ctx.fill();
        }
        ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(label, end.sx + 8, end.sy - 6);
        ctx.restore();
      };

      draw3DArrow(a3D, '#34d399', `a = (${a3D.x}, ${a3D.y}, ${a3D.z})`);
      draw3DArrow(b3D, '#38bdf8', `b = (${b3D.x}, ${b3D.y}, ${b3D.z})`);

      // Scaled cross product arrow so it stays comfortably inside the viewport
      const displayCross: Vec3 = {
        x: crossVec.x * 0.65,
        y: crossVec.y * 0.65,
        z: crossVec.z * 0.65,
      };
      draw3DArrow(
        displayCross,
        flipCrossOrder ? '#fb7185' : '#fbbf24',
        `${flipCrossOrder ? 'b × a' : 'a × b'} = (${crossVec.x.toFixed(1)}, ${crossVec.y.toFixed(
          1
        )}, ${crossVec.z.toFixed(1)})`,
        3.8
      );
    }
  }, [
    activeTab,
    uVec,
    vVec,
    projVec,
    magV,
    hintActive,
    a3D,
    b3D,
    crossVec,
    flipCrossOrder,
  ]);

  // Mouse handlers for Tab 1 2D canvas
  const getTab1World = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { wx: 0, wy: 0 };
    const rect = canvas.getBoundingClientRect();
    const px = (e.clientX - rect.left) * (canvas.width / rect.width);
    const py = (e.clientY - rect.top) * (canvas.height / rect.height);
    const cx = canvas.width * 0.45;
    const cy = canvas.height * 0.56;
    const scale = 62;
    return {
      wx: (px - cx) / scale,
      wy: (cy - py) / scale,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (activeTab !== 'dot_lighting') return;
    const { wx, wy } = getTab1World(e);
    if (Math.hypot(wx - uVec.x, wy - uVec.y) < 0.4) {
      setDraggingVec('u');
    } else if (Math.hypot(wx - vVec.x, wy - vVec.y) < 0.4) {
      setDraggingVec('v');
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!draggingVec || activeTab !== 'dot_lighting') return;
    const { wx, wy } = getTab1World(e);
    const snapped = {
      x: Math.max(-3.5, Math.min(3.5, Math.round(wx * 4) / 4)),
      y: Math.max(-3.0, Math.min(3.0, Math.round(wy * 4) / 4)),
    };
    if (draggingVec === 'u') setUVec(snapped);
    else setVVec(snapped);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 lg:p-6 space-y-5">
      {/* Header & Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="text-xs font-mono text-sky-400 uppercase tracking-wider">
            Interactive 60 FPS Vector Geometry & Shader Lab · Chapter 9
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            Dot Product Projections, Lambertian 3D Lighting & Cross Product Surface Normals
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('dot_lighting')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'dot_lighting'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Tab 1: Dot Product, Projection & Lighting</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cross_normal')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'cross_normal'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>Tab 2: Cross Product & 3D Surface Normals</span>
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

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Canvas Viewport (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
            <canvas
              ref={canvasRef}
              width={640}
              height={440}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={() => setDraggingVec(null)}
              onMouseLeave={() => setDraggingVec(null)}
              className="w-full h-auto block cursor-crosshair"
            />

            {/* Top-left HUD */}
            <div className="absolute top-3 left-3 rounded-lg bg-slate-950/90 border border-slate-800 px-3 py-2 text-xs font-mono space-y-1 pointer-events-none">
              {activeTab === 'dot_lighting' ? (
                <>
                  <div className="text-slate-300">
                    u · v ={' '}
                    <span className="font-bold text-white">{dotUV.toFixed(2)}</span> · Angle θ ={' '}
                    <span className="text-sky-400">{angleDeg.toFixed(1)}°</span>
                  </div>
                  <div className="text-slate-400">
                    Classification:{' '}
                    <span
                      className={
                        Math.abs(dotUV) < 0.05
                          ? 'text-amber-300 font-semibold'
                          : dotUV > 0
                          ? 'text-emerald-400 font-semibold'
                          : 'text-rose-400 font-semibold'
                      }
                    >
                      {Math.abs(dotUV) < 0.05
                        ? 'Orthogonal (90° · Zero Dot Product)'
                        : dotUV > 0
                        ? 'Acute (< 90° · Same General Direction)'
                        : 'Obtuse (> 90° · Opposing Directions)'}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-slate-300">
                    Signed Parallelogram Area ={' '}
                    <span className="font-bold text-amber-300">{signedArea2D.toFixed(2)}</span> ·
                    |a × b| = <span className="text-white">{crossMag.toFixed(2)}</span>
                  </div>
                  <div className="text-slate-400">
                    Right-Hand Rule Normal:{' '}
                    <span className={crossVec.z >= 0 ? 'text-sky-400' : 'text-rose-400'}>
                      {crossVec.z >= 0 ? 'Pointing UP (+Z)' : 'Flipped DOWN (-Z)'}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 px-1">
            <span>
              {activeTab === 'dot_lighting'
                ? 'Drag sky-blue u or emerald v on the canvas to watch the amber orthogonal projection shadow update.'
                : 'Adjust 3D coordinates or toggle Order Flip (a × b vs b × a) to see the right-hand normal invert.'}
            </span>
          </div>
        </div>

        {/* Right: Controls & Lambertian Shader Simulator (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {activeTab === 'dot_lighting' ? (
            <>
              {/* Algebraic vs Geometric Dot Product Box */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                    Algebraic ↔ Geometric Equivalence
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setUVec({ x: -0.75, y: 3.0 });
                      setVVec({ x: 3.0, y: 0.75 });
                    }}
                    className="text-xs text-amber-300 hover:underline font-mono"
                  >
                    Snap to 90° Orthogonal
                  </button>
                </div>

                <MathBlock
                  latex={`\\vec{u}\\cdot\\vec{v} = (${uVec.x})(${vVec.x}) + (${uVec.y})(${vVec.y}) = ${dotUV.toFixed(
                    2
                  )} = |\\vec{u}||\\vec{v}|\\cos(${angleDeg.toFixed(1)}^\\circ)`}
                />

                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                    <div className="text-slate-400">Scalar Projection</div>
                    <div className="text-amber-300 font-bold mt-0.5">
                      (u·v)/|v| = {scalarProj.toFixed(3)}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                    <div className="text-slate-400">Cosine Similarity</div>
                    <div className="text-sky-300 font-bold mt-0.5">
                      cos(θ) = {cosTheta.toFixed(3)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Lambertian 3D/2D Surface Lighting Simulator */}
              <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    Lambertian Surface Lighting Simulator
                  </span>
                  <Sun className="w-4 h-4 text-amber-400" />
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-300">
                      Light Direction Angle (Surface Normal N̂ = 90° Up)
                    </span>
                    <span className="text-amber-300">{lightAngleDeg}°</span>
                  </div>
                  <input
                    type="range"
                    min={-90}
                    max={270}
                    step={5}
                    value={lightAngleDeg}
                    onChange={(e) => setLightAngleDeg(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>

                {/* Live Rendered Lit Surface Preview Card */}
                <div className="grid grid-cols-12 gap-3 items-center pt-1">
                  <div
                    className="col-span-5 h-24 rounded-xl border border-slate-700 flex flex-col items-center justify-center p-2 transition-colors"
                    style={{
                      backgroundColor: `rgb(${Math.round(18 + lambertIntensity * 210)}, ${Math.round(
                        24 + lambertIntensity * 195
                      )}, ${Math.round(38 + lambertIntensity * 140)})`,
                    }}
                  >
                    <div
                      className={`text-xs font-mono font-bold ${
                        lambertIntensity > 0.55 ? 'text-slate-950' : 'text-slate-100'
                      }`}
                    >
                      {(lambertIntensity * 100).toFixed(0)}% LIT
                    </div>
                    <div
                      className={`text-[10px] font-mono ${
                        lambertIntensity > 0.55 ? 'text-slate-800' : 'text-slate-400'
                      }`}
                    >
                      {nDotL > 0.01
                        ? 'Front-Lit Surface'
                        : Math.abs(nDotL) <= 0.01
                        ? 'Grazing Horizon (0)'
                        : 'Backface Shadow (<0)'}
                    </div>
                  </div>

                  <div className="col-span-7 text-xs font-mono space-y-1.5">
                    <div className="text-slate-300">
                      Raw Dot <span className="text-sky-400">N̂ · L̂</span> ={' '}
                      <span className="font-bold text-white">{nDotL.toFixed(3)}</span>
                    </div>
                    <div className="text-slate-300">
                      Shader <span className="text-amber-300">max(0, N̂ · L̂)</span> ={' '}
                      <span className="font-bold text-white">{lambertIntensity.toFixed(3)}</span>
                    </div>
                    <p className="text-[11px] font-sans text-slate-400 leading-relaxed">
                      When N̂ · L̂ &lt; 0, the light is behind the polygon face, so
                      the shader clamps diffuse brightness to 0.
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* Tab 2 Controls: Cross Product & Anti-Commutativity Order Flip */
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  3D Cross Product & Order Flip Toggle
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setA3D({ x: 2.0, y: 0.5, z: 0.0 });
                    setB3D({ x: 0.5, y: 2.0, z: 0.0 });
                    setFlipCrossOrder(false);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Anti-Commutativity Order Flip Button */}
              <button
                type="button"
                onClick={() => setFlipCrossOrder((prev) => !prev)}
                className={`w-full p-3 rounded-xl border flex items-center justify-between text-xs font-semibold transition-colors ${
                  flipCrossOrder
                    ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                    : 'bg-amber-500/20 border-amber-400 text-amber-200'
                }`}
              >
                <span className="flex items-center gap-2">
                  <ArrowLeftRight className="w-4 h-4" />
                  <span>
                    Active Order:{' '}
                    <strong className="font-mono text-white">
                      {flipCrossOrder ? 'b × a = -(a × b)' : 'a × b (Right-Hand Rule)'}
                    </strong>
                  </span>
                </span>
                <span className="font-mono underline">Click to Flip Order</span>
              </button>

              {/* Sliders for 3D Vectors a and b */}
              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 rounded-lg bg-slate-950 border border-emerald-500/30 space-y-2">
                  <div className="text-emerald-400 font-semibold">Vector a = (ax, ay, az)</div>
                  {(['x', 'y', 'z'] as const).map((axis) => (
                    <label key={axis} className="flex items-center justify-between">
                      <span className="text-slate-400">a.{axis}:</span>
                      <input
                        type="number"
                        step="0.5"
                        min={-3}
                        max={3}
                        value={a3D[axis]}
                        onChange={(e) =>
                          setA3D((prev) => ({ ...prev, [axis]: Number(e.target.value) }))
                        }
                        className="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-right text-emerald-300"
                      />
                    </label>
                  ))}
                </div>

                <div className="p-3 rounded-lg bg-slate-950 border border-sky-500/30 space-y-2">
                  <div className="text-sky-400 font-semibold">Vector b = (bx, by, bz)</div>
                  {(['x', 'y', 'z'] as const).map((axis) => (
                    <label key={axis} className="flex items-center justify-between">
                      <span className="text-slate-400">b.{axis}:</span>
                      <input
                        type="number"
                        step="0.5"
                        min={-3}
                        max={3}
                        value={b3D[axis]}
                        onChange={(e) =>
                          setB3D((prev) => ({ ...prev, [axis]: Number(e.target.value) }))
                        }
                        className="w-16 px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-right text-sky-300"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5 text-xs">
                <div className="font-mono text-slate-300">
                  Parallelogram Area = |a × b| ={' '}
                  <span className="text-white font-bold">{crossMag.toFixed(3)}</span> · Triangle
                  Area = ½|a × b| ={' '}
                  <span className="text-amber-300 font-bold">{(crossMag / 2).toFixed(3)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Hint Overlay Card (3x3 Determinant Template / Projection Drop-Line) */}
          {hintActive && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-3.5 text-xs text-amber-200 space-y-2">
              <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                <Compass className="w-4 h-4" />
                <span>
                  {activeTab === 'dot_lighting'
                    ? 'Duality & Orthogonal Projection Formula'
                    : '3×3 Determinant Expansion Template for Cross Product'}
                </span>
              </div>
              {activeTab === 'dot_lighting' ? (
                <MathBlock
                  latex={`\\operatorname{proj}_{\\vec{v}}(\\vec{u}) = \\left(\\frac{\\vec{u}\\cdot\\vec{v}}{|\\vec{v}|^2}\\right)\\vec{v}, \\qquad \\vec{u}\\cdot\\vec{v} = 0 \\iff \\vec{u} \\perp \\vec{v}`}
                />
              ) : (
                <MathBlock
                  latex={`\\vec{a}\\times\\vec{b} = \\det\\begin{bmatrix} \\hat{i} & \\hat{j} & \\hat{k} \\\\ a_x & a_y & a_z \\\\ b_x & b_y & b_z \\end{bmatrix} = \\begin{bmatrix} a_y b_z - a_z b_y \\\\ a_z b_x - a_x b_z \\\\ a_x b_y - a_y b_x \\end{bmatrix}`}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
