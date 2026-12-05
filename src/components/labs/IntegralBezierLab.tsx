import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  HelpCircle,
  BarChart3,
  Spline,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface IntegralBezierLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type IntegralFnId = 'ae_bell' | 'quad_x2' | 'half_sine' | 'signed_cos';
type QuadratureMethod = 'left' | 'right' | 'midpoint' | 'trapezoidal' | 'simpson';

interface IntegralFunctionPreset {
  id: IntegralFnId;
  label: string;
  formulaTex: string;
  antiderivTex: string;
  a: number;
  b: number;
  yMin: number;
  yMax: number;
  fMin: number;
  fMax: number;
  f: (x: number) => number;
  F: (x: number) => number; // Exact antiderivative F(x) - F(a)
}

const INTEGRAL_PRESETS: Record<IntegralFnId, IntegralFunctionPreset> = {
  ae_bell: {
    id: 'ae_bell',
    label: 'AE Bell Speed Curve: 6t - 6t²',
    formulaTex: 'v(t) = 6t - 6t^2 \\quad t \\in [0, 1]',
    antiderivTex: 'F(x) = \\int_0^x (6t - 6t^2)\\,dt = 3x^2 - 2x^3',
    a: 0,
    b: 1.0,
    yMin: -0.3,
    yMax: 1.8,
    fMin: -0.2,
    fMax: 1.2,
    f: (t) => 6 * t - 6 * t * t,
    F: (x) => 3 * x * x - 2 * x * x * x,
  },
  quad_x2: {
    id: 'quad_x2',
    label: 'Quadratic Acceleration: x²',
    formulaTex: 'f(x) = x^2 \\quad x \\in [0, 2]',
    antiderivTex: 'F(x) = \\int_0^x t^2\\,dt = \\frac{x^3}{3}',
    a: 0,
    b: 2.0,
    yMin: -0.5,
    yMax: 4.5,
    fMin: -0.3,
    fMax: 3.0,
    f: (x) => x * x,
    F: (x) => (x * x * x) / 3,
  },
  half_sine: {
    id: 'half_sine',
    label: 'Half-Sine Wave: sin(x)',
    formulaTex: 'f(x) = \\sin(x) \\quad x \\in [0, \\pi]',
    antiderivTex: 'F(x) = \\int_0^x \\sin(t)\\,dt = 1 - \\cos(x)',
    a: 0,
    b: Math.PI,
    yMin: -0.3,
    yMax: 1.3,
    fMin: -0.2,
    fMax: 2.2,
    f: (x) => Math.sin(x),
    F: (x) => 1 - Math.cos(x),
  },
  signed_cos: {
    id: 'signed_cos',
    label: 'Signed Reverse-Motion: cos(x)',
    formulaTex: 'v(t) = \\cos(t) \\quad t \\in [0, \\pi]',
    antiderivTex: 'F(x) = \\int_0^x \\cos(t)\\,dt = \\sin(x)',
    a: 0,
    b: Math.PI,
    yMin: -1.25,
    yMax: 1.25,
    fMin: -0.2,
    fMax: 1.25,
    f: (x) => Math.cos(x),
    F: (x) => Math.sin(x),
  },
};

interface Vec2 {
  x: number;
  y: number;
}

type BezierPresetId = 'smooth_s' | 'ae_easy_ease' | 'snappy_whip' | 'tight_loop';

const BEZIER_PRESETS: Record<BezierPresetId, { label: string; pts: [Vec2, Vec2, Vec2, Vec2] }> = {
  smooth_s: {
    label: 'Smooth S-Curve Spatial Path',
    pts: [
      { x: 70, y: 270 },
      { x: 210, y: 40 },
      { x: 470, y: 310 },
      { x: 630, y: 75 },
    ],
  },
  ae_easy_ease: {
    label: 'AE Easy-Ease Timing Curve',
    pts: [
      { x: 80, y: 280 },
      { x: 290, y: 280 },
      { x: 410, y: 60 },
      { x: 620, y: 60 },
    ],
  },
  snappy_whip: {
    label: 'Snappy Whip (Bunched Handles)',
    pts: [
      { x: 80, y: 280 },
      { x: 95, y: 65 },
      { x: 220, y: 60 },
      { x: 630, y: 60 },
    ],
  },
  tight_loop: {
    label: 'Self-Intersecting Loop / Cusp',
    pts: [
      { x: 110, y: 270 },
      { x: 590, y: 45 },
      { x: 110, y: 45 },
      { x: 590, y: 270 },
    ],
  },
};

function lerp2D(a: Vec2, b: Vec2, t: number): Vec2 {
  return {
    x: (1 - t) * a.x + t * b.x,
    y: (1 - t) * a.y + t * b.y,
  };
}

function evalBezierPoint(pts: [Vec2, Vec2, Vec2, Vec2], t: number): Vec2 {
  const u = 1 - t;
  const b0 = u * u * u;
  const b1 = 3 * u * u * t;
  const b2 = 3 * u * t * t;
  const b3 = t * t * t;
  return {
    x: b0 * pts[0].x + b1 * pts[1].x + b2 * pts[2].x + b3 * pts[3].x,
    y: b0 * pts[0].y + b1 * pts[1].y + b2 * pts[2].y + b3 * pts[3].y,
  };
}

function evalBezierDerivative(pts: [Vec2, Vec2, Vec2, Vec2], t: number): Vec2 {
  const u = 1 - t;
  const d0x = pts[1].x - pts[0].x;
  const d0y = pts[1].y - pts[0].y;
  const d1x = pts[2].x - pts[1].x;
  const d1y = pts[2].y - pts[1].y;
  const d2x = pts[3].x - pts[2].x;
  const d2y = pts[3].y - pts[2].y;
  return {
    x: 3 * (u * u * d0x + 2 * u * t * d1x + t * t * d2x),
    y: 3 * (u * u * d0y + 2 * u * t * d1y + t * t * d2y),
  };
}

export const IntegralBezierLab: React.FC<IntegralBezierLabProps> = ({
  onStateChange,
  externalHintToggle = false,
}) => {
  const [activeTab, setActiveTab] = useState<'riemann_ftc' | 'bezier_arclength'>('riemann_ftc');
  const [showHints, setShowHints] = useState<boolean>(externalHintToggle);

  useEffect(() => {
    if (externalHintToggle) setShowHints(true);
  }, [externalHintToggle]);

  // ==========================================================================
  // TAB 1 STATE: Riemann Sums, Simpson's Rule & FTC Accumulator
  // ==========================================================================
  const [fnId, setFnId] = useState<IntegralFnId>('ae_bell');
  const currentFn = INTEGRAL_PRESETS[fnId];
  const [method, setMethod] = useState<QuadratureMethod>('left');
  const [subintervalsN, setSubintervalsN] = useState<number>(8);
  const [upperBoundX, setUpperBoundX] = useState<number>(currentFn.b);

  const handleSelectIntegralFn = (id: IntegralFnId) => {
    setFnId(id);
    setUpperBoundX(INTEGRAL_PRESETS[id].b);
  };

  const quadMetrics = useMemo(() => {
    const a = currentFn.a;
    const b = upperBoundX;
    // Ensure even n when Simpson's rule is active
    const nEff = method === 'simpson' && subintervalsN % 2 === 1 ? subintervalsN + 1 : subintervalsN;
    const h = (b - a) / nEff;

    let approx = 0;
    if (method === 'left') {
      for (let i = 0; i < nEff; i++) {
        approx += currentFn.f(a + i * h) * h;
      }
    } else if (method === 'right') {
      for (let i = 1; i <= nEff; i++) {
        approx += currentFn.f(a + i * h) * h;
      }
    } else if (method === 'midpoint') {
      for (let i = 0; i < nEff; i++) {
        approx += currentFn.f(a + (i + 0.5) * h) * h;
      }
    } else if (method === 'trapezoidal') {
      let sum = 0.5 * (currentFn.f(a) + currentFn.f(b));
      for (let i = 1; i < nEff; i++) {
        sum += currentFn.f(a + i * h);
      }
      approx = sum * h;
    } else {
      // Simpson's 1/3 rule
      let sum = currentFn.f(a) + currentFn.f(b);
      for (let i = 1; i < nEff; i++) {
        const coeff = i % 2 === 1 ? 4 : 2;
        sum += coeff * currentFn.f(a + i * h);
      }
      approx = (h / 3) * sum;
    }

    const exact = currentFn.F(b) - currentFn.F(a);
    const absErr = Math.abs(approx - exact);
    const pctErr = Math.abs(exact) > 1e-6 ? (absErr / Math.abs(exact)) * 100 : absErr * 100;

    // Also compute total unsigned distance int_a^b |f(t)| dt via fine 200-step midpoint
    let unsignedDist = 0;
    const fineSteps = 200;
    const dh = (b - a) / fineSteps;
    for (let i = 0; i < fineSteps; i++) {
      unsignedDist += Math.abs(currentFn.f(a + (i + 0.5) * dh)) * dh;
    }

    return { nEff, h, approx, exact, absErr, pctErr, unsignedDist };
  }, [currentFn, method, subintervalsN, upperBoundX]);

  // ==========================================================================
  // TAB 2 STATE: Interactive Cubic Bezier Spline & De Casteljau Arc-Length Lab
  // ==========================================================================
  const [bezierPreset, setBezierPreset] = useState<BezierPresetId>('smooth_s');
  const [controlPts, setControlPts] = useState<[Vec2, Vec2, Vec2, Vec2]>(
    BEZIER_PRESETS.smooth_s.pts
  );
  const [paramT, setParamT] = useState<number>(0.42);
  const [isPlayingBezier, setIsPlayingBezier] = useState<boolean>(false);
  const [constantSpeedMode, setConstantSpeedMode] = useState<boolean>(true);
  const [draggingPtIdx, setDraggingPtIdx] = useState<number | null>(null);

  const handleSelectBezierPreset = (id: BezierPresetId) => {
    setBezierPreset(id);
    setControlPts([
      { ...BEZIER_PRESETS[id].pts[0] },
      { ...BEZIER_PRESETS[id].pts[1] },
      { ...BEZIER_PRESETS[id].pts[2] },
      { ...BEZIER_PRESETS[id].pts[3] },
    ]);
  };

  useEffect(() => {
    if (!isPlayingBezier) return;
    let rafId: number;
    let last = performance.now();
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setParamT((prev) => {
        const next = prev + dt * 0.45;
        return next > 1.0 ? 0.0 : next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlayingBezier]);

  // Build 128-entry Arc-Length Lookup Table (LUT) using composite Simpson's Rule
  const bezierArcLengthLUT = useMemo(() => {
    const N = 128;
    const tSamples: number[] = [0];
    const sSamples: number[] = [0];
    let cumulativeLen = 0;

    for (let i = 1; i <= N; i++) {
      const t0 = (i - 1) / N;
      const t1 = i / N;
      const tm = 0.5 * (t0 + t1);
      const d0 = evalBezierDerivative(controlPts, t0);
      const dm = evalBezierDerivative(controlPts, tm);
      const d1 = evalBezierDerivative(controlPts, t1);
      const s0 = Math.hypot(d0.x, d0.y);
      const sm = Math.hypot(dm.x, dm.y);
      const s1 = Math.hypot(d1.x, d1.y);
      const segLen = ((t1 - t0) / 6) * (s0 + 4 * sm + s1);
      cumulativeLen += segLen;
      tSamples.push(t1);
      sSamples.push(cumulativeLen);
    }

    // Invert LUT: given normalized arc fraction u in [0, 1], binary search for parameter t(u)
    const getTForArcFraction = (u: number): number => {
      const targetS = Math.max(0, Math.min(1, u)) * cumulativeLen;
      let lo = 0;
      let hi = N;
      while (lo < hi - 1) {
        const mid = (lo + hi) >> 1;
        if (sSamples[mid] <= targetS) lo = mid;
        else hi = mid;
      }
      const sLo = sSamples[lo];
      const sHi = sSamples[hi];
      const frac = sHi > sLo ? (targetS - sLo) / (sHi - sLo) : 0;
      return tSamples[lo] + frac * (tSamples[hi] - tSamples[lo]);
    };

    return { totalLengthPx: cumulativeLen, getTForArcFraction };
  }, [controlPts]);

  // Active parameter t (either raw paramT or arc-length reparameterized t(paramT))
  const effectiveT = useMemo(() => {
    return constantSpeedMode
      ? bezierArcLengthLUT.getTForArcFraction(paramT)
      : paramT;
  }, [constantSpeedMode, bezierArcLengthLUT, paramT]);

  // De Casteljau levels & Bernstein weights at effectiveT
  const deCasteljauState = useMemo(() => {
    const t = effectiveT;
    const Q0 = lerp2D(controlPts[0], controlPts[1], t);
    const Q1 = lerp2D(controlPts[1], controlPts[2], t);
    const Q2 = lerp2D(controlPts[2], controlPts[3], t);
    const R0 = lerp2D(Q0, Q1, t);
    const R1 = lerp2D(Q1, Q2, t);
    const B = lerp2D(R0, R1, t);
    const deriv = evalBezierDerivative(controlPts, t);
    const speed = Math.hypot(deriv.x, deriv.y);

    const u = 1 - t;
    const weights = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];

    return { Q0, Q1, Q2, R0, R1, B, deriv, speed, weights };
  }, [controlPts, effectiveT]);

  // Notify AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'riemann_ftc') {
      onStateChange(
        `Integral & FTC Lab: fn=${currentFn.label}, method=${method}, n=${quadMetrics.nEff}, approx=${quadMetrics.approx.toFixed(
          4
        )}, exact=${quadMetrics.exact.toFixed(4)}, error=${quadMetrics.pctErr.toFixed(2)}%`
      );
    } else {
      onStateChange(
        `Cubic Bezier & De Casteljau Lab: preset=${bezierPreset}, t=${effectiveT.toFixed(
          2
        )}, arcLength=${bezierArcLengthLUT.totalLengthPx.toFixed(
          1
        )}px, constantSpeedLUT=${constantSpeedMode}`
      );
    }
  }, [
    activeTab,
    currentFn,
    method,
    quadMetrics,
    bezierPreset,
    effectiveT,
    bezierArcLengthLUT,
    constantSpeedMode,
    onStateChange,
  ]);

  // ==========================================================================
  // CANVAS 1: Riemann Sums / Simpson's Rule & FTC Accumulation Function F(x)
  // ==========================================================================
  const riemannCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = riemannCanvasRef.current;
    if (!canvas || activeTab !== 'riemann_ftc') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const topH = Math.floor(H * 0.55);
    const botY = topH + 14;
    const botH = H - botY;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, W, H);

    const { a, b, yMin, yMax, fMin, fMax } = currentFn;
    const toScreenX = (x: number) => 50 + ((x - a) / (b - a)) * (W - 80);
    const toTopY = (y: number) =>
      topH - 18 - ((y - yMin) / (yMax - yMin)) * (topH - 36);
    const zeroTopY = toTopY(0);

    // Top Axes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(45, zeroTopY);
    ctx.lineTo(W - 25, zeroTopY);
    ctx.moveTo(toScreenX(a), 12);
    ctx.lineTo(toScreenX(a), topH - 10);
    ctx.stroke();

    // Draw Riemann Rectangles / Trapezoids / Simpson Panels on [a, upperBoundX]
    const nEff = quadMetrics.nEff;
    const h = quadMetrics.h;

    for (let i = 0; i < nEff; i++) {
      const xL = a + i * h;
      const xR = xL + h;
      const xM = 0.5 * (xL + xR);
      const sxL = toScreenX(xL);
      const sxR = toScreenX(xR);

      const yL = currentFn.f(xL);
      const yR = currentFn.f(xR);
      const yM = currentFn.f(xM);

      const sampleY =
        method === 'left'
          ? yL
          : method === 'right'
          ? yR
          : method === 'midpoint'
          ? yM
          : 0.5 * (yL + yR);

      const isPositive = sampleY >= 0;
      ctx.fillStyle = isPositive
        ? 'rgba(52, 211, 153, 0.24)'
        : 'rgba(244, 63, 94, 0.24)';
      ctx.strokeStyle = isPositive
        ? 'rgba(52, 211, 153, 0.75)'
        : 'rgba(244, 63, 94, 0.75)';
      ctx.lineWidth = 1.2;

      if (method === 'trapezoidal') {
        ctx.beginPath();
        ctx.moveTo(sxL, zeroTopY);
        ctx.lineTo(sxL, toTopY(yL));
        ctx.lineTo(sxR, toTopY(yR));
        ctx.lineTo(sxR, zeroTopY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (method === 'simpson') {
        // Draw parabolic arc through (xL, yL), (xM, yM), (xR, yR)
        ctx.beginPath();
        ctx.moveTo(sxL, zeroTopY);
        const subSteps = 12;
        for (let s = 0; s <= subSteps; s++) {
          const u = s / subSteps; // u in [0, 1] across panel
          const xv = xL + u * h;
          // Lagrange quadratic interpolation on u in [0, 0.5, 1]
          const l0 = 2 * (u - 0.5) * (u - 1);
          const l1 = -4 * u * (u - 1);
          const l2 = 2 * u * (u - 0.5);
          const yParab = l0 * yL + l1 * yM + l2 * yR;
          ctx.lineTo(toScreenX(xv), toTopY(yParab));
        }
        ctx.lineTo(sxR, zeroTopY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        const sy = toTopY(sampleY);
        const rectTop = Math.min(zeroTopY, sy);
        const rectH = Math.abs(sy - zeroTopY);
        ctx.fillRect(sxL, rectTop, sxR - sxL, rectH);
        ctx.strokeRect(sxL, rectTop, sxR - sxL, rectH);
      }
    }

    // Plot exact integrand f(x) curve on top graph
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    const samples = 220;
    for (let i = 0; i <= samples; i++) {
      const xv = a + (i / samples) * (b - a);
      const yv = currentFn.f(xv);
      const sx = toScreenX(xv);
      const sy = toTopY(yv);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(
      `TOP: Integrand f(t) [Speed Graph] | Signed Area (Green = + / Rose = -) = ${quadMetrics.approx.toFixed(
        4
      )}`,
      56,
      20
    );

    // Divider
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, topH + 6);
    ctx.lineTo(W, topH + 6);
    ctx.stroke();

    // ========================================================================
    // BOTTOM GRAPH: FTC Accumulation Function F(x) = int_a^x f(t) dt
    // ========================================================================
    const toBotY = (fy: number) =>
      botY + botH - 18 - ((fy - fMin) / (fMax - fMin)) * (botH - 34);
    const zeroBotY = toBotY(0);

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(45, zeroBotY);
    ctx.lineTo(W - 25, zeroBotY);
    ctx.moveTo(toScreenX(a), botY + 8);
    ctx.lineTo(toScreenX(a), H - 10);
    ctx.stroke();

    // Vertical sync line at upperBoundX
    const sxBound = toScreenX(upperBoundX);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(sxBound, 14);
    ctx.lineTo(sxBound, H - 12);
    ctx.stroke();
    ctx.restore();

    // Plot F(x) = int_a^x f(t) dt curve
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const xv = a + (i / samples) * (b - a);
      const fy = currentFn.F(xv) - currentFn.F(a);
      const sx = toScreenX(xv);
      const sy = toBotY(fy);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();

    const curF = currentFn.F(upperBoundX) - currentFn.F(a);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(sxBound, toBotY(curF), 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(
      `BOTTOM (FTC Part 1 & 2): Accumulated Displacement F(x) = ∫ f(t) dt = ${curF.toFixed(
        4
      )} at x = ${upperBoundX.toFixed(2)}`,
      56,
      botY + 16
    );
  }, [activeTab, currentFn, method, quadMetrics, upperBoundX]);

  // ==========================================================================
  // CANVAS 2: Interactive Cubic Bezier, De Casteljau Lerp Tree & Arc-Length LUT
  // ==========================================================================
  const bezierCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = bezierCanvasRef.current;
    if (!canvas || activeTab !== 'bezier_arclength') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, W, H);

    // Subtle background grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let gx = 40; gx < W; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, H);
      ctx.stroke();
    }
    for (let gy = 40; gy < H; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(W, gy);
      ctx.stroke();
    }

    // 1. Control Polygon P0 -> P1 -> P2 -> P3 (dashed slate)
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(controlPts[0].x, controlPts[0].y);
    ctx.lineTo(controlPts[1].x, controlPts[1].y);
    ctx.lineTo(controlPts[2].x, controlPts[2].y);
    ctx.lineTo(controlPts[3].x, controlPts[3].y);
    ctx.stroke();
    ctx.restore();

    // 2. De Casteljau Level 1 (Green segments Q0-Q1-Q2) & Level 2 (Amber segment R0-R1)
    const { Q0, Q1, Q2, R0, R1, B, deriv } = deCasteljauState;

    ctx.strokeStyle = 'rgba(52, 211, 153, 0.75)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(Q0.x, Q0.y);
    ctx.lineTo(Q1.x, Q1.y);
    ctx.lineTo(Q2.x, Q2.y);
    ctx.stroke();

    [Q0, Q1, Q2].forEach((q) => {
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(q.x, q.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(R0.x, R0.y);
    ctx.lineTo(R1.x, R1.y);
    ctx.stroke();

    [R0, R1].forEach((r) => {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(r.x, r.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Full Cubic Bezier Curve B(t)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const curveSteps = 120;
    for (let i = 0; i <= curveSteps; i++) {
      const pt = evalBezierPoint(controlPts, i / curveSteps);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();

    // 4. Sample Dots along Curve: Uniform-t (bunched) vs. Arc-Length LUT (evenly spaced)
    const numDots = 20;
    for (let i = 0; i <= numDots; i++) {
      const frac = i / numDots;
      const sampleT = constantSpeedMode
        ? bezierArcLengthLUT.getTForArcFraction(frac)
        : frac;
      const dotPt = evalBezierPoint(controlPts, sampleT);
      ctx.fillStyle = constantSpeedMode ? '#34d399' : '#f43f5e';
      ctx.beginPath();
      ctx.arc(dotPt.x, dotPt.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Tangent Velocity Vector B'(t) at B(t)
    const velScale = 0.14;
    const vx = B.x + deriv.x * velScale;
    const vy = B.y + deriv.y * velScale;
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(B.x, B.y);
    ctx.lineTo(vx, vy);
    ctx.stroke();

    // 6. Active De Casteljau Point B(t)
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(B.x, B.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 7. Draggable Control Points P0, P1, P2, P3
    controlPts.forEach((p, idx) => {
      ctx.fillStyle = idx === 0 || idx === 3 ? '#f8fafc' : '#fbbf24';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px JetBrains Mono, monospace';
      ctx.fillText(`P${idx}(${Math.round(p.x)},${Math.round(p.y)})`, p.x + 10, p.y - 8);
    });

    // Hint: Draw C1 mirrored handle P4 = 2*P3 - P2 showing smooth continuation
    if (showHints) {
      const mirrorP4 = {
        x: 2 * controlPts[3].x - controlPts[2].x,
        y: 2 * controlPts[3].y - controlPts[2].y,
      };
      ctx.save();
      ctx.setLineDash([4, 3]);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(controlPts[2].x, controlPts[2].y);
      ctx.lineTo(controlPts[3].x, controlPts[3].y);
      ctx.lineTo(mirrorP4.x, mirrorP4.y);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#c084fc';
      ctx.beginPath();
      ctx.arc(mirrorP4.x, mirrorP4.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = 'bold 10px JetBrains Mono, monospace';
      ctx.fillText(
        `C¹ Next Handle P₄ = 2P₃ - P₂ (${Math.round(mirrorP4.x)},${Math.round(mirrorP4.y)})`,
        Math.min(W - 210, Math.max(10, mirrorP4.x - 40)),
        Math.min(H - 12, Math.max(20, mirrorP4.y + 16))
      );
    }
  }, [
    activeTab,
    controlPts,
    deCasteljauState,
    constantSpeedMode,
    bezierArcLengthLUT,
    showHints,
  ]);

  const getCanvasPoint = (e: React.MouseEvent<HTMLCanvasElement>): Vec2 => {
    const canvas = bezierCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleBezierMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e);
    const hitIdx = controlPts.findIndex((cp) => Math.hypot(cp.x - pt.x, cp.y - pt.y) < 16);
    if (hitIdx !== -1) {
      setDraggingPtIdx(hitIdx);
    }
  };

  const handleBezierMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (draggingPtIdx === null) return;
    const pt = getCanvasPoint(e);
    setControlPts((prev) => {
      const next: [Vec2, Vec2, Vec2, Vec2] = [
        { ...prev[0] },
        { ...prev[1] },
        { ...prev[2] },
        { ...prev[3] },
      ];
      next[draggingPtIdx] = {
        x: Math.max(20, Math.min(700, pt.x)),
        y: Math.max(20, Math.min(315, pt.y)),
      };
      return next;
    });
  };

  const handleBezierMouseUp = () => {
    setDraggingPtIdx(null);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Header & Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="text-xs font-mono text-sky-400 font-semibold">
            INTERACTIVE WORKBENCH · RIEMANN INTEGRALS, SIMPSON&apos;S RULE & CUBIC BEZIER SPLINES
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            Fundamental Theorem of Calculus (Speed → Distance) & De Casteljau Arc-Length LUT Lab
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('riemann_ftc')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              activeTab === 'riemann_ftc'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Tab 1: Riemann Sums, Simpson&apos;s Rule & FTC</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bezier_arclength')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              activeTab === 'bezier_arclength'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Spline className="w-3.5 h-3.5" />
            <span>Tab 2: Cubic Bezier, De Casteljau & Arc-Length LUT</span>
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
          TAB 1: RIEMANN SUMS, SIMPSON'S RULE & FTC ACCUMULATOR
         ==================================================================== */}
      {activeTab === 'riemann_ftc' && (
        <div className="space-y-5">
          {/* Function Presets & Quadrature Method Selector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-900/70 p-4 rounded-xl border border-slate-800">
            <div className="lg:col-span-6 space-y-2">
              <div className="text-xs font-mono text-slate-400">
                1. SELECT INTEGRAND / SPEED GRAPH PRESET:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(INTEGRAL_PRESETS) as IntegralFnId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectIntegralFn(id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      fnId === id
                        ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-semibold'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {INTEGRAL_PRESETS[id].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-2">
              <div className="text-xs font-mono text-slate-400">
                2. SELECT NUMERICAL QUADRATURE METHOD:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'left', label: 'Left Riemann O(h)' },
                    { id: 'right', label: 'Right Riemann O(h)' },
                    { id: 'midpoint', label: 'Midpoint O(h²)' },
                    { id: 'trapezoidal', label: 'Trapezoidal O(h²)' },
                    { id: 'simpson', label: "Simpson's Rule O(h⁴)" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMethod(m.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      method === m.id
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-semibold'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sliders for Subintervals n and Upper Bound x */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-emerald-400 font-semibold">
                  Subintervals n = {quadMetrics.nEff} (Step Δx = {quadMetrics.h.toFixed(4)})
                </span>
                <span className="text-slate-400">Range: 2 .. 64</span>
              </div>
              <input
                type="range"
                min={2}
                max={64}
                step={1}
                value={subintervalsN}
                onChange={(e) => setSubintervalsN(parseInt(e.target.value, 10))}
                className="w-full accent-emerald-400"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-amber-400 font-semibold">
                  FTC Upper Integration Bound x = {upperBoundX.toFixed(3)}
                </span>
                <button
                  type="button"
                  onClick={() => setUpperBoundX(currentFn.b)}
                  className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px]"
                >
                  Reset x = {currentFn.b.toFixed(2)}
                </button>
              </div>
              <input
                type="range"
                min={currentFn.a + 0.05}
                max={currentFn.b}
                step={0.01}
                value={upperBoundX}
                onChange={(e) => setUpperBoundX(parseFloat(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>
          </div>

          {/* Dual Canvas + Numerical Quadrature Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8">
              <canvas
                ref={riemannCanvasRef}
                width={680}
                height={380}
                className="w-full rounded-xl border border-slate-800 bg-slate-950"
              />
            </div>

            <div className="lg:col-span-4 space-y-3">
              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
                <div className="text-xs font-mono text-sky-400 font-semibold">
                  FUNDAMENTAL THEOREM OF CALCULUS
                </div>
                <div className="p-2.5 rounded bg-slate-950 border border-slate-800 space-y-1.5">
                  <MathBlock latex={currentFn.formulaTex} />
                  <MathBlock latex={currentFn.antiderivTex} />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2 text-xs font-mono">
                <div className="text-emerald-400 font-semibold">
                  LIVE QUADRATURE ACCURACY
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Numerical Approx:</span>
                  <span className="text-emerald-300 font-bold">
                    {quadMetrics.approx.toFixed(6)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Exact FTC Integral:</span>
                  <span className="text-amber-300 font-bold">
                    {quadMetrics.exact.toFixed(6)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Absolute Error (%):</span>
                  <span className="text-sky-300">
                    {quadMetrics.absErr.toFixed(6)} ({quadMetrics.pctErr.toFixed(3)}%)
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-slate-800">
                  <span className="text-slate-400">Total Unsigned Distance:</span>
                  <span className="text-purple-300 font-bold">
                    {quadMetrics.unsignedDist.toFixed(4)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: CUBIC BEZIER SPLINE, DE CASTELJAU & ARC-LENGTH LUT LAB
         ==================================================================== */}
      {activeTab === 'bezier_arclength' && (
        <div className="space-y-5">
          {/* Bezier Presets & Arc-Length Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/70 p-3.5 rounded-xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(BEZIER_PRESETS) as BezierPresetId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectBezierPreset(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    bezierPreset === id
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {BEZIER_PRESETS[id].label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setConstantSpeedMode((p) => !p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  constantSpeedMode
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                    : 'bg-rose-500/20 border-rose-400 text-rose-300'
                }`}
              >
                {constantSpeedMode
                  ? 'Mode: Arc-Length LUT Constant Speed (Rove Across Time)'
                  : 'Mode: Raw Uniform-t Steps (Bunched Near Handles!)'}
              </button>

              <button
                type="button"
                onClick={() => setIsPlayingBezier((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-500 text-slate-950 font-semibold text-xs"
              >
                {isPlayingBezier ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>{isPlayingBezier ? 'Pause 60 FPS' : 'Animate Along Spline'}</span>
              </button>
            </div>
          </div>

          {/* Parameter t Slider */}
          <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between text-xs font-mono">
              <span className="text-sky-400 font-semibold">
                {constantSpeedMode
                  ? `Normalized Arc-Length Progress u = ${paramT.toFixed(2)} → Mapped Bezier t(u) = ${effectiveT.toFixed(
                      3
                    )}`
                  : `Raw Bezier Parameter t = ${paramT.toFixed(3)}`}
              </span>
              <span className="text-emerald-300">
                Total Simpson Arc Length L = ∫ ||B&apos;(t)|| dt ={' '}
                {bezierArcLengthLUT.totalLengthPx.toFixed(1)} px | Tangent Speed ||B&apos;(t)|| ={' '}
                {deCasteljauState.speed.toFixed(1)} px/unit-t
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.005}
              value={paramT}
              onChange={(e) => {
                setIsPlayingBezier(false);
                setParamT(parseFloat(e.target.value));
              }}
              className="w-full accent-sky-400"
            />
          </div>

          {/* Interactive 2D Bezier Canvas + Bernstein Basis Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 space-y-1.5">
              <div className="text-xs font-mono text-slate-400">
                DRAG CONTROL POINTS P₀, P₁, P₂, P₃ DIRECTLY ON CANVAS (Green = Level 1 Lerp Qᵢ,
                Amber = Level 2 Lerp Rᵢ, Cyan = B(t)):
              </div>
              <canvas
                ref={bezierCanvasRef}
                width={720}
                height={335}
                onMouseDown={handleBezierMouseDown}
                onMouseMove={handleBezierMouseMove}
                onMouseUp={handleBezierMouseUp}
                onMouseLeave={handleBezierMouseUp}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 cursor-grab active:cursor-grabbing"
              />
            </div>

            <div className="lg:col-span-4 space-y-3">
              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2.5 text-xs font-mono">
                <div className="text-amber-400 font-semibold">
                  BERNSTEIN BASIS WEIGHTS AT t = {effectiveT.toFixed(2)}
                </div>
                {[
                  { label: 'B₀(t) = (1-t)³', val: deCasteljauState.weights[0], color: 'bg-slate-400' },
                  { label: 'B₁(t) = 3(1-t)²t', val: deCasteljauState.weights[1], color: 'bg-emerald-400' },
                  { label: 'B₂(t) = 3(1-t)t²', val: deCasteljauState.weights[2], color: 'bg-amber-400' },
                  { label: 'B₃(t) = t³', val: deCasteljauState.weights[3], color: 'bg-sky-400' },
                ].map((b) => (
                  <div key={b.label} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-300">{b.label}</span>
                      <span className="text-slate-100 font-bold">{b.val.toFixed(3)}</span>
                    </div>
                    <div className="h-2 rounded bg-slate-950 overflow-hidden">
                      <div
                        className={`h-full ${b.color}`}
                        style={{ width: `${Math.min(100, b.val * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
                <div className="pt-1 border-t border-slate-800 text-[11px] text-slate-400">
                  Partition of Unity: Σ Bᵢ(t) ={' '}
                  {deCasteljauState.weights.reduce((a, b) => a + b, 0).toFixed(4)}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5 text-xs font-mono">
                <div className="text-sky-400 font-semibold">
                  DE CASTELJAU & TANGENT READOUT
                </div>
                <div className="text-slate-300">
                  B(t) = ({deCasteljauState.B.x.toFixed(1)}, {deCasteljauState.B.y.toFixed(1)})
                </div>
                <div className="text-rose-300">
                  B&apos;(t) = ({deCasteljauState.deriv.x.toFixed(1)},{' '}
                  {deCasteljauState.deriv.y.toFixed(1)})
                </div>
                <div className="text-emerald-300">
                  Initial B&apos;(0) = 3(P₁ - P₀) = (
                  {(3 * (controlPts[1].x - controlPts[0].x)).toFixed(0)},{' '}
                  {(3 * (controlPts[1].y - controlPts[0].y)).toFixed(0)})
                </div>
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
            <span>CHAPTER 25 INTEGRALS, SIMPSON&apos;S RULE & CUBIC BEZIER CHEAT SHEET</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-200">
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-amber-300">
                1. Fundamental Theorem of Calculus
              </div>
              <MathBlock latex="\int_a^b v(t)\,dt = p(b) - p(a)" />
              <p className="text-slate-300">
                Integrating the After Effects Speed Graph v(t) over time [a, b] recovers the exact
                pixel displacement traveled on the Value Graph!
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-sky-300">
                2. Simpson&apos;s 1/3 Rule O(h⁴)
              </div>
              <MathBlock latex="\int_a^b f(x)\,dx \approx \frac{h}{3}\left[f(x_0) + 4f(x_1) + 2f(x_2) + \cdots + f(x_n)\right]" />
              <p className="text-slate-300">
                Because Simpson&apos;s Rule fits parabolic arcs instead of flat lines, it integrates
                any cubic polynomial (like 6t - 6t²) with ZERO error even at n = 2!
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-emerald-300">
                3. C¹ Continuity & Arc-Length LUTs
              </div>
              <p className="text-slate-300 leading-relaxed">
                To join two Cubic Beziers with smooth C¹ velocity at P₃, place the next handle at
                P₄ = 2P₃ - P₂ (shown in purple on the canvas). To move at constant spatial speed,
                invert L(t) = ∫ ||B&apos;(u)|| du via an Arc-Length LUT!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
