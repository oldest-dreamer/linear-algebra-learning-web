import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Compass,
  Waves,
  Play,
  Pause,
  RotateCcw,
  HelpCircle,
  Sparkles,
  Activity,
  BarChart3
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

type TabMode = 'argand' | 'fourier';
type WaveformPreset = 'square' | 'sawtooth' | 'triangle' | 'half_pulse' | 'contour_star';

interface ComplexVec {
  r: number;
  thetaDeg: number;
}

interface EpicycleTerm {
  k: number;
  re: number;
  im: number;
  amp: number;
  phase: number;
}

interface ComplexFourierLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

export const ComplexFourierLab: React.FC<ComplexFourierLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<TabMode>('argand');
  const [showHints, setShowHints] = useState(false);

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHints(externalHintToggle);
    }
  }, [externalHintToggle]);

  useEffect(() => {
    onStateChange?.(`ComplexFourierLab activeTab=${activeTab}`);
  }, [activeTab, onStateChange]);

  // ============================================================================
  // TAB 1 STATE: Complex Plane, Euler's Formula & 2x2 Matrix Isomorphism
  // ============================================================================
  const [z1, setZ1] = useState<ComplexVec>({ r: 1.4, thetaDeg: 35 });
  const [z2, setZ2] = useState<ComplexVec>({ r: 1.2, thetaDeg: 55 });
  const [phasorPlaying, setPhasorPlaying] = useState(true);
  const [omega, setOmega] = useState(1.5);
  const [phasorTime, setPhasorTime] = useState(0);
  const argandCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const phasorCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [draggingVec, setDraggingVec] = useState<'z1' | 'z2' | null>(null);

  // Derived complex quantities for z1, z2, and product z1 * z2
  const complexMath = useMemo(() => {
    const t1 = (z1.thetaDeg * Math.PI) / 180;
    const t2 = (z2.thetaDeg * Math.PI) / 180;
    const a1 = z1.r * Math.cos(t1);
    const b1 = z1.r * Math.sin(t1);
    const a2 = z2.r * Math.cos(t2);
    const b2 = z2.r * Math.sin(t2);

    const prodR = z1.r * z2.r;
    const prodThetaDeg = ((z1.thetaDeg + z2.thetaDeg + 540) % 360) - 180;
    const prodA = a1 * a2 - b1 * b2;
    const prodB = a1 * b2 + b1 * a2;

    return {
      a1,
      b1,
      a2,
      b2,
      prodR,
      prodThetaDeg,
      prodA,
      prodB,
      detZ1: a1 * a1 + b1 * b1
    };
  }, [z1, z2]);

  // Animate Phasor in Tab 1
  useEffect(() => {
    if (activeTab !== 'argand' || !phasorPlaying) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPhasorTime((t) => (t + dt * omega) % (Math.PI * 4));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [activeTab, phasorPlaying, omega]);

  // Render Tab 1 Argand Plane Canvas
  useEffect(() => {
    if (activeTab !== 'argand') return;
    const canvas = argandCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const scale = 78; // pixels per unit

    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, W, H);

    // Coordinate grid & circles
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
    ctx.lineWidth = 1;
    for (let g = -3; g <= 3; g++) {
      ctx.beginPath();
      ctx.moveTo(cx + g * scale, 0);
      ctx.lineTo(cx + g * scale, H);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, cy + g * scale);
      ctx.lineTo(W, cy + g * scale);
      ctx.stroke();
    }

    // Unit circle |z| = 1
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Real & Imaginary axes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(W, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, H);
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText('Re(z)', W - 42, cy - 8);
    ctx.fillText('Im(z)', cx + 8, 16);
    ctx.fillText('|z|=1', cx + scale + 4, cy + 14);

    // Helper to draw vector + angle arc
    const drawComplexVector = (
      re: number,
      im: number,
      thetaDeg: number,
      color: string,
      label: string,
      arcRadius: number,
      isDraggable: boolean
    ) => {
      const px = cx + re * scale;
      const py = cy - im * scale;

      // Angle arc
      const rad = (thetaDeg * Math.PI) / 180;
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, arcRadius, 0, -rad, rad > 0);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Vector shaft
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Handle
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, isDraggable ? 7 : 5.5, 0, Math.PI * 2);
      ctx.fill();
      if (isDraggable) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Label
      ctx.fillStyle = color;
      ctx.font = 'bold 11px ui-monospace, monospace';
      ctx.fillText(label, px + 10, py - 8);
    };

    drawComplexVector(
      complexMath.a1,
      complexMath.b1,
      z1.thetaDeg,
      '#22d3ee',
      `z₁ (${z1.r.toFixed(2)}∠${z1.thetaDeg.toFixed(0)}°)`,
      24,
      true
    );

    drawComplexVector(
      complexMath.a2,
      complexMath.b2,
      z2.thetaDeg,
      '#a855f7',
      `z₂ (${z2.r.toFixed(2)}∠${z2.thetaDeg.toFixed(0)}°)`,
      34,
      true
    );

    drawComplexVector(
      complexMath.prodA,
      complexMath.prodB,
      complexMath.prodThetaDeg,
      '#10b981',
      `z₁·z₂ (${complexMath.prodR.toFixed(2)}∠${complexMath.prodThetaDeg.toFixed(0)}°)`,
      44,
      false
    );
  }, [activeTab, z1, z2, complexMath]);

  // Render Tab 1 Spinning Phasor e^(i*omega*t) Canvas
  useEffect(() => {
    if (activeTab !== 'argand') return;
    const canvas = phasorCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, W, H);

    const cx = 85;
    const cy = H / 2;
    const R = 56;

    // Unit circle on left
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    // Axes
    ctx.beginPath();
    ctx.moveTo(cx - R - 10, cy);
    ctx.lineTo(cx + R + 10, cy);
    ctx.moveTo(cx, cy - R - 10);
    ctx.lineTo(cx, cy + R + 10);
    ctx.stroke();

    const cosVal = Math.cos(phasorTime);
    const sinVal = Math.sin(phasorTime);
    const px = cx + cosVal * R;
    const py = cy - sinVal * R;

    // Real component (cyan) & Imaginary component (amber) inside circle
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, cy);
    ctx.stroke();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(px, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Phasor radius vector e^(iwt)
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();

    // Time-domain waveform projection on right
    const waveStartX = 175;
    const waveWidth = W - waveStartX - 16;

    // Horizontal projection line for sin(wt) (imaginary part)
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(waveStartX, py);
    ctx.stroke();
    ctx.setLineDash([]);

    // Wave centerline
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(waveStartX, cy);
    ctx.lineTo(W - 12, cy);
    ctx.stroke();

    // Draw sin(wt) wave (amber) and cos(wt) wave (cyan)
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let x = 0; x <= waveWidth; x++) {
      const tOffset = (x / waveWidth) * Math.PI * 2.5;
      const y = cy - Math.cos(phasorTime - tOffset) * R;
      if (x === 0) ctx.moveTo(waveStartX + x, y);
      else ctx.lineTo(waveStartX + x, y);
    }
    ctx.stroke();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x <= waveWidth; x++) {
      const tOffset = (x / waveWidth) * Math.PI * 2.5;
      const y = cy - Math.sin(phasorTime - tOffset) * R;
      if (x === 0) ctx.moveTo(waveStartX + x, y);
      else ctx.lineTo(waveStartX + x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#22d3ee';
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText(`Re = cos(ωt) = ${cosVal.toFixed(2)}`, waveStartX + 8, 18);
    ctx.fillStyle = '#f59e0b';
    ctx.fillText(`Im = sin(ωt) = ${sinVal.toFixed(2)}`, waveStartX + 165, 18);
  }, [activeTab, phasorTime]);

  // Pointer drag on Argand plane
  const handleArgandPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = argandCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const scale = 78;

    const p1x = cx + complexMath.a1 * scale;
    const p1y = cy - complexMath.b1 * scale;
    const p2x = cx + complexMath.a2 * scale;
    const p2y = cy - complexMath.b2 * scale;

    if (Math.hypot(mx - p1x, my - p1y) < 18) {
      setDraggingVec('z1');
    } else if (Math.hypot(mx - p2x, my - p2y) < 18) {
      setDraggingVec('z2');
    }
  };

  const handleArgandPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingVec) return;
    const canvas = argandCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const scale = 78;

    const re = (mx - cx) / scale;
    const im = (cy - my) / scale;
    const r = Math.min(2.2, Math.max(0.2, Math.hypot(re, im)));
    const thetaDeg = Math.round((Math.atan2(im, re) * 180) / Math.PI);

    if (draggingVec === 'z1') {
      setZ1({ r: Number(r.toFixed(2)), thetaDeg });
    } else {
      setZ2({ r: Number(r.toFixed(2)), thetaDeg });
    }
  };

  // ============================================================================
  // TAB 2 STATE: Interactive Fourier Series Epicycles & Harmonic Synthesizer
  // ============================================================================
  const [preset, setPreset] = useState<WaveformPreset>('square');
  const [harmonicCount, setHarmonicCount] = useState(7);
  const [epicyclePlaying, setEpicyclePlaying] = useState(true);
  const [epicycleSpeed, setEpicycleSpeed] = useState(1.0);
  const [showGibbsCallout, setShowGibbsCallout] = useState(true);
  const epicycleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const traceRef = useRef<{ x: number; y: number }[]>([]);
  const epicyclePhaseRef = useRef<number>(0);

  // Compute Fourier Coefficients c_k for active preset and harmonicCount N
  const epicycleTerms = useMemo<EpicycleTerm[]>(() => {
    const terms: EpicycleTerm[] = [];

    if (preset === 'square') {
      // Square wave: odd harmonics k = 1, 3, 5, ..., amplitude 4 / (pi * k)
      for (let idx = 1; idx <= harmonicCount; idx++) {
        const k = 2 * idx - 1;
        const amp = 4 / (Math.PI * k);
        terms.push({ k, re: 0, im: amp, amp, phase: 0 });
      }
    } else if (preset === 'sawtooth') {
      // Sawtooth wave: all harmonics k = 1, 2, 3, ..., amplitude 2*(-1)^(k+1) / (pi * k)
      for (let k = 1; k <= harmonicCount; k++) {
        const sign = k % 2 === 1 ? 1 : -1;
        const amp = 2 / (Math.PI * k);
        terms.push({
          k,
          re: 0,
          im: sign * amp,
          amp,
          phase: sign < 0 ? Math.PI : 0
        });
      }
    } else if (preset === 'triangle') {
      // Triangle wave: odd harmonics k = 1, 3, 5, ..., amplitude 8 / (pi^2 * k^2) with alternating sign
      for (let idx = 1; idx <= harmonicCount; idx++) {
        const k = 2 * idx - 1;
        const sign = idx % 2 === 1 ? 1 : -1;
        const amp = 8 / (Math.PI * Math.PI * k * k);
        terms.push({
          k,
          re: 0,
          im: sign * amp,
          amp,
          phase: sign < 0 ? Math.PI : 0
        });
      }
    } else if (preset === 'half_pulse') {
      // Half-rectified pulse train
      for (let k = 1; k <= harmonicCount; k++) {
        if (k === 1) {
          terms.push({ k: 1, re: 0, im: 0.5, amp: 0.5, phase: 0 });
        } else if (k % 2 === 0) {
          const sign = (k / 2) % 2 === 1 ? -1 : 1;
          const amp = 2 / (Math.PI * (k * k - 1));
          terms.push({
            k,
            re: sign * amp,
            im: 0,
            amp,
            phase: sign > 0 ? Math.PI / 2 : -Math.PI / 2
          });
        }
      }
    } else if (preset === 'contour_star') {
      // 2D Closed 5-pointed star / square contour using positive & negative complex frequencies
      const M = Math.min(harmonicCount, 16);
      terms.push({ k: 1, re: 0.85, im: 0, amp: 0.85, phase: 0 });
      if (M >= 2) terms.push({ k: -4, re: 0.28, im: 0, amp: 0.28, phase: 0 });
      if (M >= 3) terms.push({ k: 6, re: -0.12, im: 0, amp: 0.12, phase: Math.PI });
      if (M >= 4) terms.push({ k: -9, re: 0.07, im: 0, amp: 0.07, phase: 0 });
      if (M >= 5) terms.push({ k: 11, re: -0.045, im: 0, amp: 0.045, phase: Math.PI });
      for (let j = 6; j <= M; j++) {
        const freq = j % 2 === 0 ? -(5 * (j / 2) - 1) : 5 * Math.floor(j / 2) + 1;
        const amp = 0.5 / (freq * freq);
        terms.push({ k: freq, re: amp, im: 0, amp: Math.abs(amp), phase: 0 });
      }
    }

    return terms;
  }, [preset, harmonicCount]);

  // Clear trace when preset or harmonic count changes
  useEffect(() => {
    traceRef.current = [];
  }, [preset, harmonicCount]);

  // Animate and render Tab 2 Fourier Epicycles Canvas
  useEffect(() => {
    if (activeTab !== 'fourier') return;
    let rafId = 0;
    let last = performance.now();

    const renderFrame = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (epicyclePlaying) {
        epicyclePhaseRef.current =
          (epicyclePhaseRef.current + dt * epicycleSpeed * 1.6) % (Math.PI * 2);
      }

      const canvas = epicycleCanvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const W = canvas.width;
          const H = canvas.height;
          ctx.fillStyle = '#070b14';
          ctx.fillRect(0, 0, W, H);

          const is2DContour = preset === 'contour_star';
          const cx = is2DContour ? W / 2 : 165;
          const cy = H / 2;
          const RScale = is2DContour ? 95 : 75;

          // Subtle background grid
          ctx.strokeStyle = 'rgba(51, 65, 85, 0.25)';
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

          // Compute chain of rotating phasors: sum c_k * e^(i k t)
          let x = cx;
          let y = cy;
          const t = epicyclePhaseRef.current;

          for (let i = 0; i < epicycleTerms.length; i++) {
            const term = epicycleTerms[i];
            const prevX = x;
            const prevY = y;
            const radius = term.amp * RScale;
            const angle = term.k * t + term.phase;

            x += radius * Math.cos(angle);
            y -= radius * Math.sin(angle);

            // Epicycle circle
            ctx.strokeStyle =
              i === 0 ? 'rgba(34, 211, 238, 0.45)' : 'rgba(168, 85, 247, 0.35)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(prevX, prevY, radius, 0, Math.PI * 2);
            ctx.stroke();

            // Epicycle radius arm
            ctx.strokeStyle = i === 0 ? '#22d3ee' : '#c084fc';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(prevX, prevY);
            ctx.lineTo(x, y);
            ctx.stroke();
          }

          // Tip marker
          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.arc(x, y, 4.5, 0, Math.PI * 2);
          ctx.fill();

          // Push tip to trace buffer
          if (epicyclePlaying || traceRef.current.length === 0) {
            traceRef.current.unshift({ x, y });
            if (traceRef.current.length > 420) {
              traceRef.current.pop();
            }
          }

          if (is2DContour) {
            // Draw 2D closed epicycle path directly in the complex plane
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let i = 0; i < traceRef.current.length; i++) {
              const pt = traceRef.current[i];
              if (i === 0) ctx.moveTo(pt.x, pt.y);
              else ctx.lineTo(pt.x, pt.y);
            }
            ctx.stroke();
          } else {
            // 1D Waveform projection to right side
            const waveX0 = 310;

            // Ideal target step lines for Square Wave + Gibbs overshoot callout
            if (preset === 'square' && showGibbsCallout) {
              const idealTop = cy - RScale;
              const idealBot = cy + RScale;
              const gibbsTop = cy - RScale * 1.179; // ~9% overshoot of full jump (18% of half-amplitude)

              ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
              ctx.setLineDash([4, 4]);
              ctx.beginPath();
              ctx.moveTo(waveX0, idealTop);
              ctx.lineTo(W - 14, idealTop);
              ctx.moveTo(waveX0, idealBot);
              ctx.lineTo(W - 14, idealBot);
              ctx.stroke();

              ctx.strokeStyle = 'rgba(244, 63, 94, 0.65)';
              ctx.beginPath();
              ctx.moveTo(waveX0, gibbsTop);
              ctx.lineTo(W - 14, gibbsTop);
              ctx.stroke();
              ctx.setLineDash([]);

              ctx.fillStyle = '#fb7185';
              ctx.font = '10px ui-monospace, monospace';
              ctx.fillText(
                'Gibbs Phenomenon (~9% jump overshoot near discontinuity)',
                waveX0 + 8,
                gibbsTop - 5
              );
            }

            // Horizontal connector line from epicycle tip (x, y) to waveform start (waveX0, y)
            ctx.strokeStyle = 'rgba(16, 185, 129, 0.6)';
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(waveX0, y);
            ctx.stroke();
            ctx.setLineDash([]);

            // Draw synthesized waveform trace
            ctx.strokeStyle = '#10b981';
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            for (let i = 0; i < traceRef.current.length; i++) {
              const wx = waveX0 + i * 0.85;
              if (wx > W - 10) break;
              const wy = traceRef.current[i].y;
              if (i === 0) ctx.moveTo(wx, wy);
              else ctx.lineTo(wx, wy);
            }
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [activeTab, epicycleTerms, epicyclePlaying, epicycleSpeed, preset, showGibbsCallout]);

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Header Bar */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Waves className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100">
              Complex Plane, Euler&apos;s Phasor &amp; Fourier Series Epicycle Lab
            </h3>
            <p className="text-xs text-slate-400">
              3Blue1Brown Ch. 16 Capstone • Argand Rotation Isomorphism &amp; Orthogonal Harmonic Synthesis
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-slate-800">
            <button
              onClick={() => setActiveTab('argand')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'argand'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Tab 1: Complex Plane &amp; Euler&apos;s Formula
            </button>
            <button
              onClick={() => setActiveTab('fourier')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'fourier'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Tab 2: Fourier Epicycles &amp; Harmonics
            </button>
          </div>

          <button
            onClick={() => setShowHints((s) => !s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
              showHints
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-600'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {showHints ? 'Hide Math Hints' : 'Hint Overlay'}
          </button>
        </div>
      </div>

      {/* Optional Hint Overlay */}
      {showHints && (
        <div className="bg-amber-950/30 border-b border-amber-500/30 px-6 py-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-200">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <div className="text-amber-300 font-semibold mb-1">
              1. Euler&apos;s Formula &amp; Polar Product
            </div>
            <p className="text-slate-300 leading-relaxed mb-1">
              Multiplying two complex numbers multiplies their lengths and adds their angles:
            </p>
            <MathBlock
              latex="e^{i\theta} = \cos\theta + i\sin\theta, \quad z_1 z_2 = r_1 r_2 e^{i(\theta_1+\theta_2)}"
            />
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <div className="text-cyan-300 font-semibold mb-1">
              2. Orthogonal Function Inner Product
            </div>
            <p className="text-slate-300 leading-relaxed mb-1">
              Pure harmonics form an orthogonal basis under the Hermitian integral inner product:
            </p>
            <MathBlock
              latex="\langle e^{imx}, e^{inx}\rangle = \int_{-\pi}^{\pi} e^{imx}e^{-inx}\,dx = 2\pi\delta_{mn}"
            />
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <div className="text-purple-300 font-semibold mb-1">
              3. Harmonic Decay Rate &amp; Smoothness
            </div>
            <p className="text-slate-300 leading-relaxed">
              Discontinuous jumps (Square/Sawtooth) decay slowly at <span className="font-mono text-amber-300">O(1/k)</span> and trigger the ~9% Gibbs overshoot. Continuous corners (Triangle wave) decay at <span className="font-mono text-emerald-300">O(1/k²)</span>.
            </p>
          </div>
        </div>
      )}

      {/* TAB 1: Complex Plane, Euler's Formula & 2x2 Matrix Isomorphism */}
      {activeTab === 'argand' && (
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Interactive Argand Canvas */}
            <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-100">
                    Interactive Argand Plane (Drag z₁ or z₂ Tips)
                  </h4>
                  <p className="text-xs text-slate-400">
                    Observe why complex multiplication rotates by θ₁ + θ₂ and scales by r₁·r₂
                  </p>
                </div>
                <button
                  onClick={() => {
                    setZ1({ r: 1.4, thetaDeg: 35 });
                    setZ2({ r: 1.2, thetaDeg: 55 });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>

              <div className="relative flex-1 flex items-center justify-center bg-slate-950 rounded-xl border border-slate-800/80 overflow-hidden">
                <canvas
                  ref={argandCanvasRef}
                  width={520}
                  height={360}
                  onPointerDown={handleArgandPointerDown}
                  onPointerMove={handleArgandPointerMove}
                  onPointerUp={() => setDraggingVec(null)}
                  onPointerLeave={() => setDraggingVec(null)}
                  className="w-full max-w-[520px] h-auto cursor-grab active:cursor-grabbing touch-none"
                />
              </div>

              {/* Sliders for z1 and z2 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                <div className="bg-slate-950/80 border border-cyan-500/30 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-cyan-300">Vector z₁ = r₁·e^(iθ₁)</span>
                    <span className="font-mono text-slate-300">
                      {complexMath.a1.toFixed(2)} + {complexMath.b1.toFixed(2)}i
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400 w-14">r₁: {z1.r.toFixed(2)}</span>
                    <input
                      type="range"
                      min="0.2"
                      max="2.0"
                      step="0.05"
                      value={z1.r}
                      onChange={(e) => setZ1({ ...z1, r: parseFloat(e.target.value) })}
                      className="flex-1 accent-cyan-400"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400 w-14">θ₁: {z1.thetaDeg}°</span>
                    <input
                      type="range"
                      min="-180"
                      max="180"
                      step="1"
                      value={z1.thetaDeg}
                      onChange={(e) => setZ1({ ...z1, thetaDeg: parseInt(e.target.value, 10) })}
                      className="flex-1 accent-cyan-400"
                    />
                  </div>
                </div>

                <div className="bg-slate-950/80 border border-purple-500/30 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-purple-300">Vector z₂ = r₂·e^(iθ₂)</span>
                    <span className="font-mono text-slate-300">
                      {complexMath.a2.toFixed(2)} + {complexMath.b2.toFixed(2)}i
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400 w-14">r₂: {z2.r.toFixed(2)}</span>
                    <input
                      type="range"
                      min="0.2"
                      max="2.0"
                      step="0.05"
                      value={z2.r}
                      onChange={(e) => setZ2({ ...z2, r: parseFloat(e.target.value) })}
                      className="flex-1 accent-purple-400"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-400 w-14">θ₂: {z2.thetaDeg}°</span>
                    <input
                      type="range"
                      min="-180"
                      max="180"
                      step="1"
                      value={z2.thetaDeg}
                      onChange={(e) => setZ2({ ...z2, thetaDeg: parseInt(e.target.value, 10) })}
                      className="flex-1 accent-purple-400"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right: 2x2 Matrix Isomorphism & Spinning Euler Phasor */}
            <div className="lg:col-span-5 flex flex-col gap-5">
              {/* 2x2 Matrix Isomorphism Inspector */}
              <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-100">
                    2×2 Real Matrix Isomorphism (z₁ ↔ M(z₁))
                  </h4>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    det(M) = |z₁|² = {complexMath.detZ1.toFixed(2)}
                  </span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  Every complex number <span className="font-mono text-cyan-300">z₁ = a + bi</span> is identical to a 2×2 rotation-dilation matrix acting on column vector <span className="font-mono text-purple-300">z₂ = [c, d]ᵀ</span>:
                </p>

                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 font-mono text-xs text-slate-200 flex items-center justify-around">
                  <div className="text-center">
                    <div className="text-[10px] text-cyan-400 mb-1">Matrix M(z₁)</div>
                    <div className="border-l-2 border-r-2 border-cyan-500/60 px-2.5 py-1 space-y-1">
                      <div>
                        {complexMath.a1.toFixed(2)} &nbsp; {(-complexMath.b1).toFixed(2)}
                      </div>
                      <div>
                        {complexMath.b1.toFixed(2)} &nbsp;&nbsp; {complexMath.a1.toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <div className="text-slate-500 font-bold">×</div>
                  <div className="text-center">
                    <div className="text-[10px] text-purple-400 mb-1">Vec z₂</div>
                    <div className="border-l-2 border-r-2 border-purple-500/60 px-2.5 py-1 space-y-1">
                      <div>{complexMath.a2.toFixed(2)}</div>
                      <div>{complexMath.b2.toFixed(2)}</div>
                    </div>
                  </div>
                  <div className="text-slate-500 font-bold">=</div>
                  <div className="text-center">
                    <div className="text-[10px] text-emerald-400 mb-1">Product z₁·z₂</div>
                    <div className="border-l-2 border-r-2 border-emerald-500/60 px-2.5 py-1 space-y-1 text-emerald-300 font-bold">
                      <div>{complexMath.prodA.toFixed(2)}</div>
                      <div>{complexMath.prodB.toFixed(2)}</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-2">
                    <div className="text-[10px] text-slate-400">|z₁| · |z₂|</div>
                    <div className="font-mono font-bold text-emerald-400">
                      {complexMath.prodR.toFixed(2)}
                    </div>
                  </div>
                  <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-2">
                    <div className="text-[10px] text-slate-400">θ₁ + θ₂</div>
                    <div className="font-mono font-bold text-emerald-400">
                      {complexMath.prodThetaDeg.toFixed(0)}°
                    </div>
                  </div>
                  <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-2">
                    <div className="text-[10px] text-slate-400">Eigenvalues of M(z₁)</div>
                    <div className="font-mono font-bold text-cyan-300">
                      {complexMath.a1.toFixed(1)} ± {Math.abs(complexMath.b1).toFixed(1)}i
                    </div>
                  </div>
                </div>
              </div>

              {/* Spinning Phasor e^(i*omega*t) Box */}
              <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-3 flex-1 flex flex-col">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                      <Activity className="w-4 h-4 text-emerald-400" />
                      Spinning Euler Phasor e^(iωt) = cos(ωt) + i·sin(ωt)
                    </h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setPhasorPlaying((p) => !p)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-1"
                    >
                      {phasorPlaying ? (
                        <>
                          <Pause className="w-3 h-3" /> Pause
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3" /> Play
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex items-center justify-center">
                  <canvas
                    ref={phasorCanvasRef}
                    width={460}
                    height={165}
                    className="w-full h-auto"
                  />
                </div>

                <div className="flex items-center gap-3 text-xs pt-1">
                  <span className="text-slate-400 font-mono">
                    Angular Speed ω = {omega.toFixed(1)} rad/s
                  </span>
                  <input
                    type="range"
                    min="0.4"
                    max="4.0"
                    step="0.2"
                    value={omega}
                    onChange={(e) => setOmega(parseFloat(e.target.value))}
                    className="flex-1 accent-emerald-400"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Interactive Fourier Series Epicycles & Harmonic Synthesizer */}
      {activeTab === 'fourier' && (
        <div className="p-6 space-y-6">
          {/* Controls Strip */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'square', label: 'Square Wave (Odd 1/k)' },
                  { id: 'sawtooth', label: 'Sawtooth Wave (All 1/k)' },
                  { id: 'triangle', label: 'Triangle Wave (Odd 1/k²)' },
                  { id: 'half_pulse', label: 'Half-Rectified Pulse' },
                  { id: 'contour_star', label: '2D Closed Star Contour' }
                ] as { id: WaveformPreset; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => setPreset(item.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    preset === item.id
                      ? 'bg-purple-500/20 border-purple-500/50 text-purple-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-300 font-semibold">
                  Harmonics N = <span className="font-mono text-cyan-300">{harmonicCount}</span>
                </span>
                <input
                  type="range"
                  min="1"
                  max="24"
                  step="1"
                  value={harmonicCount}
                  onChange={(e) => setHarmonicCount(parseInt(e.target.value, 10))}
                  className="w-28 accent-cyan-400"
                />
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Speed</span>
                <input
                  type="range"
                  min="0.2"
                  max="2.5"
                  step="0.1"
                  value={epicycleSpeed}
                  onChange={(e) => setEpicycleSpeed(parseFloat(e.target.value))}
                  className="w-20 accent-purple-400"
                />
              </div>

              {preset === 'square' && (
                <button
                  onClick={() => setShowGibbsCallout((g) => !g)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                    showGibbsCallout
                      ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Gibbs Overshoot (~9%)
                </button>
              )}

              <button
                onClick={() => setEpicyclePlaying((p) => !p)}
                className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-1.5"
              >
                {epicyclePlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> Play
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Epicycle Synthesizer Canvas */}
            <div className="lg:col-span-8 bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-100">
                    Rotating Complex Epicycles: f(t) ≈ Σ cₖ · e^(i·k·ωt)
                  </h4>
                  <p className="text-xs text-slate-400">
                    Each circle rotates at integer multiple frequency k·ω with radius |cₖ|
                  </p>
                </div>
                <span className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
                  Active Circles: {epicycleTerms.length}
                </span>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex items-center justify-center">
                <canvas
                  ref={epicycleCanvasRef}
                  width={680}
                  height={320}
                  className="w-full h-auto"
                />
              </div>
            </div>

            {/* Frequency Magnitude Spectrum |c_k| Bar Chart */}
            <div className="lg:col-span-4 bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-cyan-400" />
                    Frequency Magnitude Spectrum |cₖ|
                  </h4>
                  <span className="text-[11px] font-mono text-slate-400">
                    Decay:{' '}
                    {preset === 'triangle' || preset === 'half_pulse' || preset === 'contour_star'
                      ? 'O(1/k²)'
                      : 'O(1/k)'}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mb-4">
                  Each bar shows the projection amplitude extracted by the inner product{' '}
                  <span className="font-mono text-cyan-300">
                    cₖ = (1/2π) ∫ f(x)e^(-ikx) dx
                  </span>
                </p>

                <div className="space-y-2 max-h-[215px] overflow-y-auto pr-1">
                  {epicycleTerms.slice(0, 10).map((term, idx) => {
                    const maxAmp = epicycleTerms[0]?.amp || 1;
                    const widthPct = Math.max(4, Math.min(100, (term.amp / maxAmp) * 100));
                    return (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-slate-300">
                            Harmonic k = {term.k > 0 ? `+${term.k}` : term.k}
                          </span>
                          <span className="text-cyan-300">|cₖ| = {term.amp.toFixed(4)}</span>
                        </div>
                        <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-300">
                <div className="font-semibold text-cyan-300 mb-1">
                  Why Orthogonal Basis Vectors Matter:
                </div>
                Because <span className="font-mono text-slate-200">∫ e^(imx)e^(-inx) dx = 0</span>{' '}
                whenever <span className="font-mono text-slate-200">m ≠ n</span>, computing the
                100th harmonic coefficient <span className="font-mono text-emerald-300">c₁₀₀</span>{' '}
                is a single dot product—identical to projecting a 3D vector onto an orthonormal
                basis axis!
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
