import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  HelpCircle,
  TrendingUp,
  Activity,
  Sparkles,
  Eye,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface CalculusSpeedGraphLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type FunctionPresetId = 'cubic_ease' | 'wave_sin2x' | 'poly_x3_3x' | 'exp_decay' | 'removable_hole';

interface FunctionPreset {
  id: FunctionPresetId;
  label: string;
  formulaTex: string;
  derivTex: string;
  secondDerivTex: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  defaultX0: number;
  f: (x: number) => number;
  df: (x: number) => number;
  ddf: (x: number) => number;
  holeX?: number;
  holeY?: number;
}

const FUNCTION_PRESETS: Record<FunctionPresetId, FunctionPreset> = {
  cubic_ease: {
    id: 'cubic_ease',
    label: 'Cubic Ease: 3x² - 2x³',
    formulaTex: 'f(x) = 3x^2 - 2x^3',
    derivTex: "f'(x) = 6x - 6x^2 = 6x(1 - x)",
    secondDerivTex: "f''(x) = 6 - 12x",
    xMin: -0.3,
    xMax: 1.4,
    yMin: -0.5,
    yMax: 1.5,
    defaultX0: 0.35,
    f: (x) => 3 * x * x - 2 * x * x * x,
    df: (x) => 6 * x - 6 * x * x,
    ddf: (x) => 6 - 12 * x,
  },
  poly_x3_3x: {
    id: 'poly_x3_3x',
    label: 'Cubic Polynomial: x³ - 3x',
    formulaTex: 'f(x) = x^3 - 3x',
    derivTex: "f'(x) = 3x^2 - 3",
    secondDerivTex: "f''(x) = 6x",
    xMin: -2.3,
    xMax: 2.3,
    yMin: -3.5,
    yMax: 3.5,
    defaultX0: -1.0,
    f: (x) => x * x * x - 3 * x,
    df: (x) => 3 * x * x - 3,
    ddf: (x) => 6 * x,
  },
  wave_sin2x: {
    id: 'wave_sin2x',
    label: 'Harmonic Wave: sin(2x)',
    formulaTex: 'f(x) = \\sin(2x)',
    derivTex: "f'(x) = 2\\cos(2x) \\quad (\\text{Chain Rule})",
    secondDerivTex: "f''(x) = -4\\sin(2x)",
    xMin: -0.5,
    xMax: 3.6,
    yMin: -2.4,
    yMax: 2.4,
    defaultX0: 0.55,
    f: (x) => Math.sin(2 * x),
    df: (x) => 2 * Math.cos(2 * x),
    ddf: (x) => -4 * Math.sin(2 * x),
  },
  exp_decay: {
    id: 'exp_decay',
    label: 'Exponential Decay: 2e⁻ˣ',
    formulaTex: 'f(x) = 2e^{-x}',
    derivTex: "f'(x) = -2e^{-x}",
    secondDerivTex: "f''(x) = 2e^{-x}",
    xMin: -0.5,
    xMax: 3.0,
    yMin: -2.5,
    yMax: 3.2,
    defaultX0: 0.5,
    f: (x) => 2 * Math.exp(-x),
    df: (x) => -2 * Math.exp(-x),
    ddf: (x) => 2 * Math.exp(-x),
  },
  removable_hole: {
    id: 'removable_hole',
    label: 'Removable Hole: (x² - 1)/(x - 1)',
    formulaTex: 'f(x) = \\frac{x^2 - 1}{x - 1} \\quad (x \\neq 1), \\quad \\lim_{x \\to 1} f(x) = 2',
    derivTex: "f'(x) = 1 \\quad (x \\neq 1)",
    secondDerivTex: "f''(x) = 0",
    xMin: -0.5,
    xMax: 2.5,
    yMin: -0.5,
    yMax: 3.8,
    defaultX0: 0.85,
    f: (x) => x + 1,
    df: () => 1,
    ddf: () => 0,
    holeX: 1.0,
    holeY: 2.0,
  },
};

type AePresetId = 'easy_ease' | 'linear' | 'whip_in' | 'smooth_out' | 'overshoot_bounce';

interface AeCurvePreset {
  id: AePresetId;
  label: string;
  description: string;
  v0: number; // initial normalized velocity p'(0) (1.0 = 500 px/s)
  v1: number; // final normalized velocity p'(1)
}

const AE_PRESETS: Record<AePresetId, AeCurvePreset> = {
  easy_ease: {
    id: 'easy_ease',
    label: 'Easy Ease (F9 Bell Curve)',
    description: "Zero velocity at both keyframes (v₀ = 0, v₁ = 0); peak speed 1.5× (750 px/s) at midpoint t = 0.5.",
    v0: 0.0,
    v1: 0.0,
  },
  linear: {
    id: 'linear',
    label: 'Linear (Constant Speed)',
    description: "Constant slope p'(t) = 500 px/s across [0, 1]; acceleration a(t) = 0 everywhere.",
    v0: 1.0,
    v1: 1.0,
  },
  whip_in: {
    id: 'whip_in',
    label: 'Snappy Whip-In (Fast Launch → Long Cushion)',
    description: "Launches immediately at 1350 px/s (v₀ = 2.7) and decelerates smoothly to rest at Keyframe B.",
    v0: 2.7,
    v1: 0.0,
  },
  smooth_out: {
    id: 'smooth_out',
    label: 'Smooth Ease-Out (Gentle Start → Fast Impact)',
    description: "Starts gently from rest (v₀ = 0) and accelerates continuously into a high-speed impact at t = 1.",
    v0: 0.0,
    v1: 2.6,
  },
  overshoot_bounce: {
    id: 'overshoot_bounce',
    label: 'Overshoot & Settle Back (p(t) > 500 px)',
    description: "Rockets past Keyframe B (reaching 573 px at t ≈ 0.67 where p'(t) = 0) before reversing back to 500 px!",
    v0: 3.2,
    v1: -1.4,
  },
};

// Cubic Hermite basis on t in [0, 1] with p(0)=0, p(1)=1 and endpoint tangents v0, v1:
// p(t) = (2t^3 - 3t^2 + 1)*0 + (t^3 - 2t^2 + t)*v0 + (-2t^3 + 3t^2)*1 + (t^3 - t^2)*v1
//      = (v0 + v1 - 2) t^3 + (3 - 2*v0 - v1) t^2 + v0 * t
function evalHermitePos(t: number, v0: number, v1: number): number {
  const a = v0 + v1 - 2;
  const b = 3 - 2 * v0 - v1;
  const c = v0;
  return ((a * t + b) * t + c) * t;
}

function evalHermiteVel(t: number, v0: number, v1: number): number {
  const a = v0 + v1 - 2;
  const b = 3 - 2 * v0 - v1;
  const c = v0;
  return (3 * a * t + 2 * b) * t + c;
}

function evalHermiteAcc(t: number, v0: number, v1: number): number {
  const a = v0 + v1 - 2;
  const b = 3 - 2 * v0 - v1;
  return 6 * a * t + 2 * b;
}

export const CalculusSpeedGraphLab: React.FC<CalculusSpeedGraphLabProps> = ({
  onStateChange,
  externalHintToggle = false,
}) => {
  const [activeTab, setActiveTab] = useState<'secant_tangent' | 'ae_speed_graph'>('secant_tangent');
  const [showHints, setShowHints] = useState<boolean>(externalHintToggle);

  useEffect(() => {
    if (externalHintToggle) setShowHints(true);
  }, [externalHintToggle]);

  // ==========================================================================
  // TAB 1 STATE: Limit (Delta x -> 0) Secant-to-Tangent & Dual f(x) / f'(x)
  // ==========================================================================
  const [fnId, setFnId] = useState<FunctionPresetId>('cubic_ease');
  const currentFn = FUNCTION_PRESETS[fnId];
  const [x0, setX0] = useState<number>(currentFn.defaultX0);
  const [deltaX, setDeltaX] = useState<number>(0.45);
  const [showSecondDeriv, setShowSecondDeriv] = useState<boolean>(true);

  const handleSelectFunction = (id: FunctionPresetId) => {
    setFnId(id);
    setX0(FUNCTION_PRESETS[id].defaultX0);
    setDeltaX(0.35);
  };

  const secantMetrics = useMemo(() => {
    const y0 = currentFn.f(x0);
    const x1 = x0 + deltaX;
    const y1 = currentFn.f(x1);
    const secantSlope = (y1 - y0) / deltaX;
    const exactSlope = currentFn.df(x0);
    const exactConcavity = currentFn.ddf(x0);
    const error = Math.abs(secantSlope - exactSlope);
    return { y0, x1, y1, secantSlope, exactSlope, exactConcavity, error };
  }, [currentFn, x0, deltaX]);

  // ==========================================================================
  // TAB 2 STATE: After Effects Value Graph <-> Speed Graph Motion Simulator
  // ==========================================================================
  const [aePresetId, setAePresetId] = useState<AePresetId>('easy_ease');
  const [v0, setV0] = useState<number>(AE_PRESETS.easy_ease.v0);
  const [v1, setV1] = useState<number>(AE_PRESETS.easy_ease.v1);
  const [timeT, setTimeT] = useState<number>(0.5);
  const [isPlayingAe, setIsPlayingAe] = useState<boolean>(false);
  const [showSignedVel, setShowSignedVel] = useState<boolean>(false);
  const [showAeAccel, setShowAeAccel] = useState<boolean>(true);

  const handleSelectAePreset = (id: AePresetId) => {
    setAePresetId(id);
    setV0(AE_PRESETS[id].v0);
    setV1(AE_PRESETS[id].v1);
  };

  useEffect(() => {
    if (!isPlayingAe) return;
    let rafId: number;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setTimeT((prev) => {
        const next = prev + dt * 0.65;
        return next > 1.0 ? 0.0 : next;
      });
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [isPlayingAe]);

  const aeMetrics = useMemo(() => {
    const DIST_PX = 500;
    const normPos = evalHermitePos(timeT, v0, v1);
    const normVel = evalHermiteVel(timeT, v0, v1);
    const normAcc = evalHermiteAcc(timeT, v0, v1);

    const posPx = normPos * DIST_PX;
    const signedVelPx = normVel * DIST_PX;
    const speedPx = Math.abs(signedVelPx);
    const accPx = normAcc * DIST_PX;

    // Locate interior extrema where p'(t) = 0 in (0.01, 0.99)
    const a = 3 * (v0 + v1 - 2);
    const b = 2 * (3 - 2 * v0 - v1);
    const c = v0;
    const zeroVelRoots: number[] = [];
    if (Math.abs(a) > 1e-6) {
      const disc = b * b - 4 * a * c;
      if (disc >= 0) {
        const r1 = (-b - Math.sqrt(disc)) / (2 * a);
        const r2 = (-b + Math.sqrt(disc)) / (2 * a);
        if (r1 > 0.02 && r1 < 0.98) zeroVelRoots.push(r1);
        if (r2 > 0.02 && r2 < 0.98 && Math.abs(r2 - r1) > 1e-3) zeroVelRoots.push(r2);
      }
    } else if (Math.abs(b) > 1e-6) {
      const r = -c / b;
      if (r > 0.02 && r < 0.98) zeroVelRoots.push(r);
    }

    return { posPx, signedVelPx, speedPx, accPx, zeroVelRoots };
  }, [timeT, v0, v1]);

  // Notify AI Tutor of active lab state
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'secant_tangent') {
      onStateChange(
        `Calculus Limit & Secant-to-Tangent Lab: fn=${currentFn.label}, x0=${x0.toFixed(
          2
        )}, h=${deltaX.toFixed(3)}, secantSlope=${secantMetrics.secantSlope.toFixed(
          4
        )}, exactDerivative=${secantMetrics.exactSlope.toFixed(4)}`
      );
    } else {
      onStateChange(
        `After Effects Value vs Speed Graph Lab: preset=${aePresetId}, t=${timeT.toFixed(
          2
        )}s, p(t)=${aeMetrics.posPx.toFixed(1)}px, speed |p'(t)|=${aeMetrics.speedPx.toFixed(
          1
        )}px/s, accel p''(t)=${aeMetrics.accPx.toFixed(0)}px/s²`
      );
    }
  }, [activeTab, currentFn, x0, deltaX, secantMetrics, aePresetId, timeT, aeMetrics, onStateChange]);

  // ==========================================================================
  // CANVAS 1: Dual Synchronized f(x) Secant/Tangent & f'(x) Derivative Plotter
  // ==========================================================================
  const calcCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = calcCanvasRef.current;
    if (!canvas || activeTab !== 'secant_tangent') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const topH = Math.floor(H * 0.54);
    const botY = topH + 14;
    const botH = H - botY;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, W, H);

    const { xMin, xMax, yMin, yMax } = currentFn;
    const toScreenX = (x: number) => ((x - xMin) / (xMax - xMin)) * (W - 60) + 40;
    const toTopScreenY = (y: number) =>
      topH - 18 - ((y - yMin) / (yMax - yMin)) * (topH - 36);

    // Top Plot Grid & Axes
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let gx = Math.ceil(xMin); gx <= Math.floor(xMax); gx++) {
      const sx = toScreenX(gx);
      ctx.beginPath();
      ctx.moveTo(sx, 10);
      ctx.lineTo(sx, topH - 10);
      ctx.stroke();
    }
    const zeroTopY = toTopScreenY(0);
    const zeroX = toScreenX(0);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(40, zeroTopY);
    ctx.lineTo(W - 20, zeroTopY);
    ctx.moveTo(zeroX, 10);
    ctx.lineTo(zeroX, topH - 10);
    ctx.stroke();

    // Plot f(x) curve on top graph
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const samples = 240;
    for (let i = 0; i <= samples; i++) {
      const xv = xMin + (i / samples) * (xMax - xMin);
      const yv = currentFn.f(xv);
      const sx = toScreenX(xv);
      const sy = toTopScreenY(yv);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    // Draw open circle if removable hole exists (e.g. (x^2-1)/(x-1) at x=1, y=2)
    if (currentFn.holeX !== undefined && currentFn.holeY !== undefined) {
      const hx = toScreenX(currentFn.holeX);
      const hy = toTopScreenY(currentFn.holeY);
      ctx.fillStyle = '#020617';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(hx, hy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fda4af';
      ctx.font = 'bold 11px JetBrains Mono, monospace';
      ctx.fillText('Hole at (1, 2): f(1) undefined, lim = 2', hx + 10, hy + 4);
    }

    // Draw Exact Tangent Line at x0 (emerald dashed)
    const { y0, x1, y1, secantSlope, exactSlope } = secantMetrics;
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const tanXStart = xMin;
    const tanXEnd = xMax;
    ctx.moveTo(
      toScreenX(tanXStart),
      toTopScreenY(y0 + exactSlope * (tanXStart - x0))
    );
    ctx.lineTo(
      toScreenX(tanXEnd),
      toTopScreenY(y0 + exactSlope * (tanXEnd - x0))
    );
    ctx.stroke();
    ctx.restore();

    // Draw Secant Line through (x0, y0) and (x1, y1) (amber solid)
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(
      toScreenX(tanXStart),
      toTopScreenY(y0 + secantSlope * (tanXStart - x0))
    );
    ctx.lineTo(
      toScreenX(tanXEnd),
      toTopScreenY(y0 + secantSlope * (tanXEnd - x0))
    );
    ctx.stroke();

    const sx0 = toScreenX(x0);
    const sy0 = toTopScreenY(y0);
    const sx1 = toScreenX(x1);
    const sy1 = toTopScreenY(y1);

    // Hint: Rise-over-run slope triangle (Delta y / Delta x)
    if (showHints && Math.abs(deltaX) > 0.02) {
      ctx.save();
      ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx0, sy0);
      ctx.lineTo(sx1, sy0);
      ctx.lineTo(sx1, sy1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fde68a';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillText(`Δx=${deltaX.toFixed(2)}`, (sx0 + sx1) / 2 - 18, sy0 + 13);
      ctx.fillText(`Δy=${(y1 - y0).toFixed(2)}`, sx1 + 5, (sy0 + sy1) / 2);
      ctx.restore();
    }

    // Points P(x0, y0) and Q(x0+h, y1)
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(sx0, sy0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(sx1, sy1, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(
      `TOP: Position Curve f(x) | Tangent f'(x₀) = ${exactSlope.toFixed(3)} | Secant Δy/Δx = ${secantSlope.toFixed(
        3
      )}`,
      48,
      20
    );

    // Divider between top and bottom graphs
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, topH + 6);
    ctx.lineTo(W, topH + 6);
    ctx.stroke();

    // ========================================================================
    // BOTTOM GRAPH: Derivative f'(x) (emerald) and Concavity f''(x) (purple)
    // ========================================================================
    const dMin = -4.5;
    const dMax = 4.5;
    const toBotScreenY = (dy: number) =>
      botY + botH - 16 - ((dy - dMin) / (dMax - dMin)) * (botH - 32);

    const zeroBotY = toBotScreenY(0);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(40, zeroBotY);
    ctx.lineTo(W - 20, zeroBotY);
    ctx.moveTo(zeroX, botY + 8);
    ctx.lineTo(zeroX, H - 10);
    ctx.stroke();

    // Vertical sync line at x0 spanning both graphs
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
    ctx.beginPath();
    ctx.moveTo(sx0, 15);
    ctx.lineTo(sx0, H - 10);
    ctx.stroke();
    ctx.restore();

    // Plot f'(x) curve
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const xv = xMin + (i / samples) * (xMax - xMin);
      const dyv = currentFn.df(xv);
      const sx = toScreenX(xv);
      const sy = toBotScreenY(dyv);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    // Optional f''(x) concavity curve
    if (showSecondDeriv) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const xv = xMin + (i / samples) * (xMax - xMin);
        const ddyv = currentFn.ddf(xv);
        const sx = toScreenX(xv);
        const sy = toBotScreenY(Math.max(dMin, Math.min(dMax, ddyv * 0.4)));
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Current derivative point (x0, f'(x0))
    const sdy0 = toBotScreenY(exactSlope);
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(sx0, sdy0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(
      `BOTTOM: Derivative Curve f'(x) [Green] ${
        showSecondDeriv ? "& Scaled Concavity f''(x) [Purple Dashed]" : ''
      }`,
      48,
      botY + 16
    );
  }, [activeTab, currentFn, x0, deltaX, secantMetrics, showSecondDeriv, showHints]);

  // ==========================================================================
  // CANVAS 2: After Effects Motion Track + Value Graph p(t) + Speed Graph |p'(t)|
  // ==========================================================================
  const aeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = aeCanvasRef.current;
    if (!canvas || activeTab !== 'ae_speed_graph') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, W, H);

    // 1. Top Motion Preview Strip (y = 8..74)
    const trackX0 = 90;
    const trackX1 = W - 90;
    const trackY = 44;

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(trackX0, trackY);
    ctx.lineTo(trackX1, trackY);
    ctx.stroke();

    // Ghost trail markers at 12 equal time steps t = 0, 1/12, ..., 1
    for (let i = 0; i <= 12; i++) {
      const gt = i / 12;
      const gp = evalHermitePos(gt, v0, v1);
      const gx = trackX0 + gp * (trackX1 - trackX0);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.beginPath();
      ctx.arc(gx, trackY, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Keyframe A and Keyframe B diamonds
    const drawDiamond = (x: number, y: number, color: string, label: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x, y - 8);
      ctx.lineTo(x + 8, y);
      ctx.lineTo(x, y + 8);
      ctx.lineTo(x - 8, y);
      ctx.closePath();
      ctx.fill();
      ctx.font = 'bold 10px JetBrains Mono, monospace';
      ctx.fillText(label, x - 24, y - 12);
    };
    drawDiamond(trackX0, trackY, '#fbbf24', 'KF A (0px)');
    drawDiamond(trackX1, trackY, '#fbbf24', 'KF B (500px)');

    // Active VFX Layer sprite at timeT
    const normP = evalHermitePos(timeT, v0, v1);
    const spriteX = trackX0 + normP * (trackX1 - trackX0);
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(spriteX - 18, trackY - 13, 36, 26, 6);
    ctx.fill();
    ctx.stroke();

    // 2. Middle Plot: After Effects VALUE GRAPH p(t) (y = 85..245)
    const gLeft = 70;
    const gRight = W - 40;
    const valTop = 92;
    const valBot = 240;
    const toGraphX = (t: number) => gLeft + t * (gRight - gLeft);
    // p in [-0.15, 1.25]
    const toValY = (pNorm: number) =>
      valBot - ((pNorm - -0.15) / (1.25 - -0.15)) * (valBot - valTop);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.strokeRect(gLeft, valTop, gRight - gLeft, valBot - valTop);

    // Target 500px horizontal line (pNorm = 1.0) and 0px line (pNorm = 0.0)
    ctx.strokeStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(gLeft, toValY(1.0));
    ctx.lineTo(gRight, toValY(1.0));
    ctx.moveTo(gLeft, toValY(0.0));
    ctx.lineTo(gRight, toValY(0.0));
    ctx.stroke();

    // Draw tangent handles at t=0 and t=1
    const handleLenT = 0.25;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(toGraphX(0), toValY(0));
    ctx.lineTo(toGraphX(handleLenT), toValY(v0 * handleLenT));
    ctx.moveTo(toGraphX(1), toValY(1));
    ctx.lineTo(toGraphX(1 - handleLenT), toValY(1 - v1 * handleLenT));
    ctx.stroke();

    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(toGraphX(handleLenT), toValY(v0 * handleLenT), 4.5, 0, Math.PI * 2);
    ctx.arc(toGraphX(1 - handleLenT), toValY(1 - v1 * handleLenT), 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Plot Value Graph p(t) in AE Red/Sky
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    const steps = 160;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const p = evalHermitePos(t, v0, v1);
      const sx = toGraphX(t);
      const sy = toValY(p);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(
      `AE VALUE GRAPH p(t) [Position vs. Time] | Current p(${timeT.toFixed(2)}) = ${aeMetrics.posPx.toFixed(
        1
      )} px`,
      gLeft + 8,
      valTop + 15
    );

    // 3. Bottom Plot: After Effects SPEED GRAPH v(t) = |p'(t)| (y = 260..420)
    const spdTop = 262;
    const spdBot = 415;
    const vMin = showSignedVel ? -1.8 : -0.2;
    const vMax = 3.4;
    const toSpdY = (vNorm: number) =>
      spdBot - ((vNorm - vMin) / (vMax - vMin)) * (spdBot - spdTop);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.strokeRect(gLeft, spdTop, gRight - gLeft, spdBot - spdTop);

    // Zero velocity baseline
    const zeroSpdY = toSpdY(0);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(gLeft, zeroSpdY);
    ctx.lineTo(gRight, zeroSpdY);
    ctx.stroke();

    // Plot Speed Graph |p'(t)| or Signed Velocity p'(t) in Emerald
    ctx.strokeStyle = '#34d399';
    ctx.fillStyle = 'rgba(52, 211, 153, 0.12)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(toGraphX(0), zeroSpdY);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const rawV = evalHermiteVel(t, v0, v1);
      const vVal = showSignedVel ? rawV : Math.abs(rawV);
      ctx.lineTo(toGraphX(t), toSpdY(vVal));
    }
    ctx.lineTo(toGraphX(1), zeroSpdY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Optional Acceleration a(t) = p''(t) overlay
    if (showAeAccel) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const accNorm = evalHermiteAcc(t, v0, v1) * 0.25;
        const sx = toGraphX(t);
        const sy = toSpdY(Math.max(vMin, Math.min(vMax, accNorm)));
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Playhead vertical scrub bar across both Value and Speed graphs
    const playX = toGraphX(timeT);
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(playX, valTop);
    ctx.lineTo(playX, spdBot);
    ctx.stroke();

    const curVNorm = showSignedVel
      ? evalHermiteVel(timeT, v0, v1)
      : Math.abs(evalHermiteVel(timeT, v0, v1));
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(playX, toValY(normP), 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(playX, toSpdY(curVNorm), 5, 0, Math.PI * 2);
    ctx.fill();

    // Hint: Mark interior zero-velocity extrema where p'(t) = 0
    if (showHints) {
      aeMetrics.zeroVelRoots.forEach((rt) => {
        const rx = toGraphX(rt);
        const rp = evalHermitePos(rt, v0, v1);
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = '#fbbf24';
        ctx.beginPath();
        ctx.moveTo(rx, toValY(rp));
        ctx.lineTo(rx, zeroSpdY);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 10px JetBrains Mono, monospace';
        ctx.fillText(`Flat Tangent p'(t)=0 at t=${rt.toFixed(2)}`, rx - 55, toValY(rp) - 8);
      });
    }

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(
      `AE SPEED GRAPH ${showSignedVel ? "p'(t)" : "|p'(t)|"} [Derivative of Value Graph] | Current Speed = ${aeMetrics.speedPx.toFixed(
        0
      )} px/s`,
      gLeft + 8,
      spdTop + 15
    );
  }, [activeTab, v0, v1, timeT, showSignedVel, showAeAccel, aeMetrics, showHints]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="text-xs font-mono text-sky-400 font-semibold">
            INTERACTIVE WORKBENCH · LIMITS, DERIVATIVES & AFTER EFFECTS VALUE ↔ SPEED GRAPHS
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            Secant-to-Tangent Limit (Δx → 0) & Live 60 FPS Motion Easing Simulator
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('secant_tangent')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              activeTab === 'secant_tangent'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Tab 1: Limit (Δx → 0) Secant-to-Tangent & f&apos;(x)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ae_speed_graph')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              activeTab === 'ae_speed_graph'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Tab 2: After Effects Value Graph ↔ Speed Graph</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHints((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
              showHints
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{showHints ? 'Hide Lab Hints' : 'Show Lab Hints'}</span>
          </button>
        </div>
      </div>

      {/* ====================================================================
          TAB 1: LIMIT (Δx → 0) SECANT-TO-TANGENT & SYNCHRONIZED f'(x) PLOTTER
         ==================================================================== */}
      {activeTab === 'secant_tangent' && (
        <div className="space-y-5">
          {/* Function Preset Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/70 p-3.5 rounded-xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(FUNCTION_PRESETS) as FunctionPresetId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectFunction(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    fnId === id
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {FUNCTION_PRESETS[id].label}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-mono text-purple-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showSecondDeriv}
                onChange={(e) => setShowSecondDeriv(e.target.checked)}
                className="rounded accent-purple-400"
              />
              <span>Overlay Concavity f&apos;&apos;(x)</span>
            </label>
          </div>

          {/* Sliders for Base Point x0 and Step Size h = Delta x */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-emerald-400 font-semibold">
                  Base Point x₀ = {x0.toFixed(3)}
                </span>
                <span className="text-slate-400">
                  f(x₀) = {secantMetrics.y0.toFixed(3)} | Exact Tangent f&apos;(x₀) ={' '}
                  {secantMetrics.exactSlope.toFixed(4)}
                </span>
              </div>
              <input
                type="range"
                min={currentFn.xMin + 0.15}
                max={currentFn.xMax - 0.35}
                step={0.01}
                value={x0}
                onChange={(e) => setX0(parseFloat(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-amber-400 font-semibold">
                  Step Size h = Δx = {deltaX.toFixed(3)} (Drag → 0.001)
                </span>
                <button
                  type="button"
                  onClick={() => setDeltaX(0.001)}
                  className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px]"
                >
                  Snap h → 0.001
                </button>
              </div>
              <input
                type="range"
                min={0.001}
                max={1.5}
                step={0.005}
                value={deltaX}
                onChange={(e) => setDeltaX(parseFloat(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>
          </div>

          {/* Dual Canvas + Live Difference Quotient Readout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8">
              <canvas
                ref={calcCanvasRef}
                width={680}
                height={390}
                className="w-full rounded-xl border border-slate-800 bg-slate-950"
              />
            </div>

            <div className="lg:col-span-4 space-y-3">
              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2.5">
                <div className="text-xs font-mono text-sky-400 font-semibold">
                  SYMBOLIC DERIVATIVE FORMULAS
                </div>
                <div className="p-2.5 rounded bg-slate-950 border border-slate-800 space-y-1.5">
                  <MathBlock latex={currentFn.formulaTex} />
                  <MathBlock latex={currentFn.derivTex} />
                  <MathBlock latex={currentFn.secondDerivTex} />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2 text-xs font-mono">
                <div className="text-amber-400 font-semibold">
                  LIVE DIFFERENCE QUOTIENT CONVERGENCE
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Secant Slope Δy/Δx:</span>
                  <span className="text-amber-300 font-bold">
                    {secantMetrics.secantSlope.toFixed(5)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Exact Limit f&apos;(x₀):</span>
                  <span className="text-emerald-300 font-bold">
                    {secantMetrics.exactSlope.toFixed(5)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Secant Error |m_sec - f&apos;(x₀)|:</span>
                  <span className="text-sky-300">
                    {secantMetrics.error.toFixed(5)}
                  </span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-800">
                  <span className="text-slate-400">Concavity f&apos;&apos;(x₀):</span>
                  <span className="text-purple-300">
                    {secantMetrics.exactConcavity.toFixed(3)}{' '}
                    {secantMetrics.exactConcavity > 0.05
                      ? '(Concave Up ∪)'
                      : secantMetrics.exactConcavity < -0.05
                      ? '(Concave Down ∩)'
                      : '(Inflection)'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: AFTER EFFECTS VALUE GRAPH ↔ SPEED GRAPH LIVE SIMULATOR
         ==================================================================== */}
      {activeTab === 'ae_speed_graph' && (
        <div className="space-y-5">
          {/* AE Presets & Playback Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/70 p-3.5 rounded-xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(AE_PRESETS) as AePresetId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectAePreset(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    aePresetId === id
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {AE_PRESETS[id].label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlayingAe((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-500 text-slate-950 font-semibold text-xs"
              >
                {isPlayingAe ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlayingAe ? 'Pause 60 FPS Preview' : 'Play 60 FPS Motion'}</span>
              </button>

              <label className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSignedVel}
                  onChange={(e) => setShowSignedVel(e.target.checked)}
                  className="rounded accent-emerald-400"
                />
                <span>Signed Velocity p&apos;(t)</span>
              </label>

              <label className="inline-flex items-center gap-1.5 text-xs font-mono text-purple-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showAeAccel}
                  onChange={(e) => setShowAeAccel(e.target.checked)}
                  className="rounded accent-purple-400"
                />
                <span>Accel a(t)=p&apos;&apos;(t)</span>
              </label>
            </div>
          </div>

          {/* Time Scrubber + Outgoing/Incoming Tangent Sliders */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-rose-400 font-semibold">
                  Playhead Time t = {timeT.toFixed(2)} s
                </span>
                <span className="text-slate-400">Frame {Math.round(timeT * 60)} / 60</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={timeT}
                onChange={(e) => {
                  setIsPlayingAe(false);
                  setTimeT(parseFloat(e.target.value));
                }}
                className="w-full accent-rose-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-amber-400 font-semibold">
                  KF A Outgoing Slope p&apos;(0) = {(v0 * 500).toFixed(0)} px/s
                </span>
              </div>
              <input
                type="range"
                min={-1.0}
                max={3.5}
                step={0.1}
                value={v0}
                onChange={(e) => setV0(parseFloat(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-amber-400 font-semibold">
                  KF B Incoming Slope p&apos;(1) = {(v1 * 500).toFixed(0)} px/s
                </span>
              </div>
              <input
                type="range"
                min={-2.0}
                max={3.5}
                step={0.1}
                value={v1}
                onChange={(e) => setV1(parseFloat(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>
          </div>

          {/* Synchronized Motion Track + Value Graph + Speed Graph Canvas */}
          <canvas
            ref={aeCanvasRef}
            width={780}
            height={430}
            className="w-full rounded-xl border border-slate-800 bg-slate-950"
          />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Position p(t)</div>
              <div className="text-lg font-bold text-sky-400">
                {aeMetrics.posPx.toFixed(1)} px
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Speed |p&apos;(t)| (AE Speed Graph)</div>
              <div className="text-lg font-bold text-emerald-400">
                {aeMetrics.speedPx.toFixed(1)} px/s
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Signed Velocity p&apos;(t)</div>
              <div className="text-lg font-bold text-amber-300">
                {aeMetrics.signedVelPx.toFixed(1)} px/s
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Acceleration a(t) = p&apos;&apos;(t)</div>
              <div className="text-lg font-bold text-purple-300">
                {aeMetrics.accPx.toFixed(0)} px/s²
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hint Drawer */}
      {showHints && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono text-amber-300 font-semibold">
            <Sparkles className="w-4 h-4" />
            <span>CHAPTER 24 DIFFERENTIATION & AFTER EFFECTS GRAPH EDITOR CHEAT SHEET</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-200">
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-amber-300">
                1. Limit Definition of Derivative
              </div>
              <MathBlock latex="f'(x) = \lim_{h \to 0} \frac{f(x+h) - f(x)}{h}" />
              <p className="text-slate-300">
                As step size h shrinks toward 0, the secant slope through (x, f(x)) and (x+h, f(x+h))
                converges to the instantaneous tangent slope.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-sky-300">
                2. Power, Product & Chain Rules
              </div>
              <MathBlock latex="\frac{d}{dx}[x^n] = nx^{n-1}, \quad (uv)' = u'v + uv', \quad \frac{d}{dx}f(g(x)) = f'(g(x))g'(x)" />
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-emerald-300">
                3. AE Value Graph ↔ Speed Graph Identity
              </div>
              <p className="text-slate-300 leading-relaxed">
                The After Effects Speed Graph is literally the derivative |p&apos;(t)| of the Value
                Graph! Flat horizontal tangents on the Value Graph correspond to v(t) = 0 on the
                Speed Graph, and the area under the Speed Graph equals the total pixel distance
                traveled.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
