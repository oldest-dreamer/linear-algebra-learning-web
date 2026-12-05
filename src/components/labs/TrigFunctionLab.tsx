import React, { useState, useRef, useEffect } from 'react';
import {
  Activity,
  Sliders,
  Layers,
  Lightbulb,
  Play,
  Pause,
  RotateCcw,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface TrigFunctionLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

interface WaveParams {
  id: number;
  label: string;
  color: string;
  enabled: boolean;
  fnType: 'sin' | 'cos' | 'tan';
  A: number;
  B: number;
  C: number;
  D: number;
}

export const TrigFunctionLab: React.FC<TrigFunctionLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<'unit_circle' | 'same_family' | 'multi_family'>(
    'unit_circle'
  );
  const [hintActive, setHintActive] = useState<boolean>(false);

  // Tab 1 State: Unit Circle <-> Wave Generator
  const [thetaRad, setThetaRad] = useState<number>(Math.PI / 3); // 60 deg
  const [autoSpin, setAutoSpin] = useState<boolean>(false);
  const [showTanOnCircle, setShowTanOnCircle] = useState<boolean>(true);
  const [draggingCircle, setDraggingCircle] = useState<boolean>(false);

  // Tab 2 State: Same Graph, Different Numbers (Up to 3 waves)
  const [selectedWaveIdx, setSelectedWaveIdx] = useState<number>(0);
  const [waves, setWaves] = useState<WaveParams[]>([
    {
      id: 1,
      label: 'Wave 1 (Reference)',
      color: '#38bdf8',
      enabled: true,
      fnType: 'sin',
      A: 1.0,
      B: 1.0,
      C: 0.0,
      D: 0.0,
    },
    {
      id: 2,
      label: 'Wave 2 (High Freq & Amp)',
      color: '#34d399',
      enabled: true,
      fnType: 'sin',
      A: 2.0,
      B: 2.0,
      C: 0.0,
      D: 0.0,
    },
    {
      id: 3,
      label: 'Wave 3 (Phase-Shifted / Tan)',
      color: '#f472b6',
      enabled: true,
      fnType: 'sin',
      A: 1.2,
      B: 1.0,
      C: 1.57, // +pi/2
      D: 0.5,
    },
  ]);

  // Tab 3 State: Different Graphs, Different Numbers (Multi-Function Overlay)
  const [showSin, setShowSin] = useState<boolean>(true);
  const [showCos, setShowCos] = useState<boolean>(true);
  const [showTan, setShowTan] = useState<boolean>(false);
  const [showQuadratic, setShowQuadratic] = useState<boolean>(false);
  const [quadA, setQuadA] = useState<number>(0.25);
  const [quadB, setQuadB] = useState<number>(-0.5);
  const [quadC, setQuadC] = useState<number>(-0.5);
  const [showExpDecay, setShowExpDecay] = useState<boolean>(true);
  const [expAmp, setExpAmp] = useState<number>(2.0);
  const [expK, setExpK] = useState<number>(0.45);
  const [showGamma, setShowGamma] = useState<boolean>(true);
  const [gammaVal, setGammaVal] = useState<number>(0.45); // DaVinci Resolve Gamma wheel < 1 lifts midtones

  // Hover crosshair state on graph
  const [hoverX, setHoverX] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (externalHintToggle) {
      setHintActive(true);
    }
  }, [externalHintToggle]);

  // Auto-spin animation loop for Tab 1
  useEffect(() => {
    if (!autoSpin || activeTab !== 'unit_circle') return;
    let rafId: number;
    let lastTs = performance.now();

    const step = (ts: number) => {
      const dt = (ts - lastTs) / 1000;
      lastTs = ts;
      setThetaRad((prev) => {
        const next = (prev + dt * 1.1) % (Math.PI * 2);
        return next < 0 ? next + Math.PI * 2 : next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [autoSpin, activeTab]);

  const activeWave = waves[selectedWaveIdx] || waves[0];

  // Report state summary for AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'unit_circle') {
      const deg = ((thetaRad * 180) / Math.PI).toFixed(1);
      onStateChange(
        `TrigFunctionLab [Tab 1 Unit Circle]: theta=${thetaRad.toFixed(
          3
        )} rad (${deg} deg), cos(theta)=${Math.cos(thetaRad).toFixed(3)}, sin(theta)=${Math.sin(
          thetaRad
        ).toFixed(3)}, tan(theta)=${Math.tan(thetaRad).toFixed(3)}`
      );
    } else if (activeTab === 'same_family') {
      const w = activeWave;
      const period =
        w.fnType === 'tan'
          ? Math.PI / Math.max(0.01, Math.abs(w.B))
          : (2 * Math.PI) / Math.max(0.01, Math.abs(w.B));
      onStateChange(
        `TrigFunctionLab [Tab 2 Parameter Comparison]: Editing ${w.label}: f(x)=${w.A}*${
          w.fnType
        }(${w.B}x + ${w.C}) + ${w.D}, Period T=${period.toFixed(2)}`
      );
    } else {
      onStateChange(
        `TrigFunctionLab [Tab 3 Multi-Function Overlay]: Gamma=${gammaVal.toFixed(
          2
        )} (midpoint 0.5^gamma=${Math.pow(0.5, gammaVal).toFixed(3)}), ExpDecay k=${expK}, Quad a=${quadA}`
      );
    }
  }, [activeTab, thetaRad, activeWave, gammaVal, expK, quadA, onStateChange]);

  // Evaluate a WaveParams at x
  const evalWave = (w: WaveParams, x: number): number | null => {
    const arg = w.B * x + w.C;
    if (w.fnType === 'sin') return w.A * Math.sin(arg) + w.D;
    if (w.fnType === 'cos') return w.A * Math.cos(arg) + w.D;
    const c = Math.cos(arg);
    if (Math.abs(c) < 0.03) return null; // Near vertical asymptote
    return w.A * (Math.sin(arg) / c) + w.D;
  };

  // Canvas Drawing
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

    if (activeTab === 'unit_circle') {
      // Split View: Left 235px = Unit Circle, Right = [0, 2pi] Wave Plot
      const circleCx = 120;
      const circleCy = height / 2;
      const radius = 84;

      const plotLeft = 250;
      const plotRight = width - 24;
      const plotWidth = plotRight - plotLeft;
      const plotCy = height / 2;

      // Divider
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(232, 12);
      ctx.lineTo(232, height - 12);
      ctx.stroke();

      // 1. Draw Unit Circle Axes & Circle
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
      ctx.beginPath();
      ctx.moveTo(circleCx - radius - 20, circleCy);
      ctx.lineTo(circleCx + radius + 20, circleCy);
      ctx.moveTo(circleCx, circleCy - radius - 20);
      ctx.lineTo(circleCx, circleCy + radius + 20);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(circleCx, circleCy, radius, 0, Math.PI * 2);
      ctx.stroke();

      const cosVal = Math.cos(thetaRad);
      const sinVal = Math.sin(thetaRad);
      const px = circleCx + cosVal * radius;
      const py = circleCy - sinVal * radius;

      // Angle arc
      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
      ctx.beginPath();
      ctx.moveTo(circleCx, circleCy);
      ctx.arc(circleCx, circleCy, 24, 0, -thetaRad, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // cos(theta) horizontal leg (emerald)
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(circleCx, circleCy);
      ctx.lineTo(px, circleCy);
      ctx.stroke();

      // sin(theta) vertical leg (sky)
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, circleCy);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Radius vector
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(circleCx, circleCy);
      ctx.lineTo(px, py);
      ctx.stroke();

      // 2. Draw Wave Plot Axes over [0, 2pi]
      const xToScreen = (rad: number) => plotLeft + (rad / (Math.PI * 2)) * plotWidth;
      const yToScreen = (val: number) => plotCy - val * radius;

      // Horizontal grid lines at y = -1, 0, 1
      [-1, 0, 1].forEach((yVal) => {
        const sy = yToScreen(yVal);
        ctx.strokeStyle =
          yVal === 0 ? 'rgba(148, 163, 184, 0.45)' : 'rgba(51, 65, 85, 0.4)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(plotLeft, sy);
        ctx.lineTo(plotRight, sy);
        ctx.stroke();
      });

      // Pi ticks on x-axis: 0, pi/2, pi, 3pi/2, 2pi
      const piTicks = [
        { rad: 0, label: '0' },
        { rad: Math.PI / 2, label: 'π/2' },
        { rad: Math.PI, label: 'π' },
        { rad: (3 * Math.PI) / 2, label: '3π/2' },
        { rad: Math.PI * 2, label: '2π' },
      ];

      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = '#94a3b8';
      piTicks.forEach((t) => {
        const sx = xToScreen(t.rad);
        ctx.strokeStyle = 'rgba(51, 65, 85, 0.45)';
        ctx.beginPath();
        ctx.moveTo(sx, 24);
        ctx.lineTo(sx, height - 24);
        ctx.stroke();
        ctx.fillText(t.label, sx - 10, plotCy + 16);
      });

      // Hint Toggle: Vertical Asymptotes at pi/2 and 3pi/2 for tan(x)
      if (hintActive || showTanOnCircle) {
        [Math.PI / 2, (3 * Math.PI) / 2].forEach((asymp) => {
          const sx = xToScreen(asymp);
          ctx.save();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = 'rgba(244, 114, 182, 0.65)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(sx, 20);
          ctx.lineTo(sx, height - 20);
          ctx.stroke();
          ctx.restore();
        });
      }

      // Draw tan(x) curve if enabled
      if (showTanOnCircle) {
        ctx.save();
        ctx.strokeStyle = 'rgba(244, 114, 182, 0.75)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        let penDown = false;
        for (let i = 0; i <= 360; i++) {
          const r = (i / 360) * Math.PI * 2;
          const c = Math.cos(r);
          if (Math.abs(c) < 0.06) {
            penDown = false;
            continue;
          }
          const tVal = Math.sin(r) / c;
          if (Math.abs(tVal) > 2.4) {
            penDown = false;
            continue;
          }
          const sx = xToScreen(r);
          const sy = yToScreen(tVal);
          if (!penDown) {
            ctx.moveTo(sx, sy);
            penDown = true;
          } else {
            ctx.lineTo(sx, sy);
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      // Draw cos(x) curve (emerald)
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 240; i++) {
        const r = (i / 240) * Math.PI * 2;
        const sx = xToScreen(r);
        const sy = yToScreen(Math.cos(r));
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Draw sin(x) curve (sky)
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 240; i++) {
        const r = (i / 240) * Math.PI * 2;
        const sx = xToScreen(r);
        const sy = yToScreen(Math.sin(r));
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();

      // Horizontal projection line from Unit Circle point (px, py) to sin(theta) point on wave!
      const waveX = xToScreen(thetaRad);
      const waveSinY = yToScreen(sinVal);
      const waveCosY = yToScreen(cosVal);

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(waveX, waveSinY);
      ctx.stroke();

      // Vertical marker at x = thetaRad on wave plot
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.beginPath();
      ctx.moveTo(waveX, 24);
      ctx.lineTo(waveX, height - 24);
      ctx.stroke();
      ctx.restore();

      // Active dots on Unit Circle and Wave Curves
      const drawDot = (x: number, y: number, color: string, r = 5.5) => {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#090d16';
        ctx.stroke();
        ctx.restore();
      };

      drawDot(px, py, '#fbbf24', 6.5);
      drawDot(waveX, waveSinY, '#38bdf8', 5.5);
      drawDot(waveX, waveCosY, '#34d399', 5.5);
    } else {
      // Tab 2 & Tab 3 Full-Width Cartesian Graph with Pi-Labeled X-Axis [-pi, 2pi]
      const xMin = -Math.PI;
      const xMax = Math.PI * 2;
      const yMin = -3.2;
      const yMax = 3.2;

      const padL = 44;
      const padR = 24;
      const padT = 24;
      const padB = 32;
      const plotW = width - padL - padR;
      const plotH = height - padT - padB;

      const toScreenX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
      const toScreenY = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

      // Grid lines: Horizontal integer y values
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      for (let yVal = -3; yVal <= 3; yVal++) {
        const sy = toScreenY(yVal);
        ctx.strokeStyle =
          yVal === 0 ? 'rgba(148, 163, 184, 0.55)' : 'rgba(51, 65, 85, 0.35)';
        ctx.lineWidth = yVal === 0 ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(padL, sy);
        ctx.lineTo(width - padR, sy);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.fillText(String(yVal), 16, sy + 4);
      }

      // Grid lines: Pi multiples on X-axis
      const piTicks = [
        { rad: -Math.PI, label: '-π' },
        { rad: -Math.PI / 2, label: '-π/2' },
        { rad: 0, label: '0' },
        { rad: Math.PI / 2, label: 'π/2' },
        { rad: Math.PI, label: 'π' },
        { rad: (3 * Math.PI) / 2, label: '3π/2' },
        { rad: Math.PI * 2, label: '2π' },
      ];

      piTicks.forEach((t) => {
        const sx = toScreenX(t.rad);
        ctx.strokeStyle =
          t.rad === 0 ? 'rgba(148, 163, 184, 0.55)' : 'rgba(51, 65, 85, 0.4)';
        ctx.lineWidth = t.rad === 0 ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(sx, padT);
        ctx.lineTo(sx, height - padB);
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.fillText(t.label, sx - 10, height - 10);
      });

      if (activeTab === 'same_family') {
        // Draw each enabled wave in Tab 2
        waves.forEach((w) => {
          if (!w.enabled) return;
          ctx.save();
          ctx.strokeStyle = w.color;
          ctx.lineWidth = w.id === activeWave.id ? 2.8 : 2.0;
          ctx.beginPath();
          let penDown = false;
          const samples = 500;
          for (let i = 0; i <= samples; i++) {
            const x = xMin + (i / samples) * (xMax - xMin);
            const y = evalWave(w, x);
            if (y === null || y < yMin - 1 || y > yMax + 1) {
              penDown = false;
              continue;
            }
            const sx = toScreenX(x);
            const sy = toScreenY(y);
            if (!penDown) {
              ctx.moveTo(sx, sy);
              penDown = true;
            } else {
              ctx.lineTo(sx, sy);
            }
          }
          ctx.stroke();
          ctx.restore();
        });

        // Hint Overlay for Active Wave: Period Bracket T, Vertical Offset D, Peak Amplitude, or Tangent Asymptotes
        if (hintActive) {
          const w = activeWave;
          const bAbs = Math.max(0.1, Math.abs(w.B));
          const period = w.fnType === 'tan' ? Math.PI / bAbs : (2 * Math.PI) / bAbs;

          // Draw vertical shift midline y = D
          const midY = toScreenY(w.D);
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
          ctx.beginPath();
          ctx.moveTo(padL, midY);
          ctx.lineTo(width - padR, midY);
          ctx.stroke();
          ctx.fillStyle = '#fbbf24';
          ctx.fillText(`Midline y = D (${w.D.toFixed(2)})`, padL + 10, midY - 6);

          if (w.fnType === 'tan') {
            // Draw vertical asymptotes where B*x + C = pi/2 + k*pi
            for (let k = -4; k <= 4; k++) {
              const xAsymp = (Math.PI / 2 + k * Math.PI - w.C) / w.B;
              if (xAsymp >= xMin && xAsymp <= xMax) {
                const sx = toScreenX(xAsymp);
                ctx.strokeStyle = 'rgba(244, 63, 94, 0.8)';
                ctx.beginPath();
                ctx.moveTo(sx, padT);
                ctx.lineTo(sx, height - padB);
                ctx.stroke();
              }
            }
          } else {
            // Draw Period Bracket [0, T] at top of wave
            const startX = -w.C / w.B;
            const endX = startX + period;
            const sx0 = toScreenX(startX);
            const sx1 = toScreenX(endX);
            const peakY = toScreenY(w.D + Math.abs(w.A));

            ctx.setLineDash([]);
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(sx0, peakY - 12);
            ctx.lineTo(sx1, peakY - 12);
            ctx.moveTo(sx0, peakY - 17);
            ctx.lineTo(sx0, peakY - 7);
            ctx.moveTo(sx1, peakY - 17);
            ctx.lineTo(sx1, peakY - 7);
            ctx.stroke();
            ctx.fillText(`Period T = ${period.toFixed(2)} rad`, (sx0 + sx1) / 2 - 42, peakY - 18);
          }
          ctx.restore();
        }
      } else {
        // Tab 3: Different Function Families Overlay
        const plotCurve = (
          fn: (x: number) => number | null,
          color: string,
          xStart = xMin,
          xEnd = xMax,
          lineWidth = 2.3
        ) => {
          ctx.save();
          ctx.strokeStyle = color;
          ctx.lineWidth = lineWidth;
          ctx.beginPath();
          let penDown = false;
          const samples = 450;
          for (let i = 0; i <= samples; i++) {
            const x = xStart + (i / samples) * (xEnd - xStart);
            const y = fn(x);
            if (y === null || y < yMin - 1 || y > yMax + 1) {
              penDown = false;
              continue;
            }
            const sx = toScreenX(x);
            const sy = toScreenY(y);
            if (!penDown) {
              ctx.moveTo(sx, sy);
              penDown = true;
            } else {
              ctx.lineTo(sx, sy);
            }
          }
          ctx.stroke();
          ctx.restore();
        };

        if (showSin) plotCurve((x) => Math.sin(x), '#38bdf8');
        if (showCos) plotCurve((x) => Math.cos(x), '#34d399');
        if (showTan) {
          plotCurve((x) => {
            const c = Math.cos(x);
            return Math.abs(c) < 0.04 ? null : Math.sin(x) / c;
          }, '#f472b6');
        }
        if (showQuadratic) {
          plotCurve((x) => quadA * x * x + quadB * x + quadC, '#a78bfa');
        }
        if (showExpDecay) {
          plotCurve((x) => expAmp * Math.exp(-expK * x), '#fb923c', -1.5, xMax);
        }
        if (showGamma) {
          // Highlight [0, 1] DaVinci Resolve normalized luminance box
          const sx0 = toScreenX(0);
          const sx1 = toScreenX(1);
          const sy0 = toScreenY(0);
          const sy1 = toScreenY(1);
          ctx.save();
          ctx.fillStyle = 'rgba(250, 204, 21, 0.08)';
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
          ctx.setLineDash([3, 3]);
          ctx.fillRect(sx0, sy1, sx1 - sx0, sy0 - sy1);
          ctx.strokeRect(sx0, sy1, sx1 - sx0, sy0 - sy1);
          ctx.restore();

          plotCurve((x) => (x >= 0 ? Math.pow(x, gammaVal) : null), '#facc15', 0, 2.2, 3.0);
        }

        // Hint Toggle in Tab 3: Tangent Asymptotes + Gamma Midpoint (0.5, 0.5^gamma)
        if (hintActive) {
          [-Math.PI / 2, Math.PI / 2, (3 * Math.PI) / 2].forEach((asymp) => {
            const sx = toScreenX(asymp);
            ctx.save();
            ctx.setLineDash([5, 4]);
            ctx.strokeStyle = 'rgba(244, 114, 182, 0.65)';
            ctx.beginPath();
            ctx.moveTo(sx, padT);
            ctx.lineTo(sx, height - padB);
            ctx.stroke();
            ctx.restore();
          });

          if (showGamma) {
            const midOut = Math.pow(0.5, gammaVal);
            const mx = toScreenX(0.5);
            const my = toScreenY(midOut);
            ctx.save();
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.arc(mx, my, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillText(
              `Midtone (0.5)^${gammaVal.toFixed(2)} = ${midOut.toFixed(2)}`,
              mx + 8,
              my - 6
            );
            ctx.restore();
          }
        }
      }

      // Hover Cursor Crosshair for Tab 2 & Tab 3
      if (hoverX !== null && hoverX >= xMin && hoverX <= xMax) {
        const sx = toScreenX(hoverX);
        ctx.save();
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.45)';
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(sx, padT);
        ctx.lineTo(sx, height - padB);
        ctx.stroke();
        ctx.restore();
      }
    }
  }, [
    activeTab,
    thetaRad,
    showTanOnCircle,
    hintActive,
    waves,
    activeWave,
    showSin,
    showCos,
    showTan,
    showQuadratic,
    quadA,
    quadB,
    quadC,
    showExpDecay,
    expAmp,
    expK,
    showGamma,
    gammaVal,
    hoverX,
  ]);

  // Mouse interaction on Canvas
  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = (e.clientX - rect.left) * (canvas.width / rect.width);
    const py = (e.clientY - rect.top) * (canvas.height / rect.height);

    if (activeTab === 'unit_circle') {
      if (!draggingCircle) return;
      if (px < 235) {
        const dx = px - 120;
        const dy = canvas.height / 2 - py;
        let angle = Math.atan2(dy, dx);
        if (angle < 0) angle += Math.PI * 2;
        setThetaRad(angle);
      } else {
        const plotLeft = 250;
        const plotWidth = canvas.width - 24 - plotLeft;
        const clamped = Math.max(0, Math.min(1, (px - plotLeft) / plotWidth));
        setThetaRad(clamped * Math.PI * 2);
      }
    } else {
      const padL = 44;
      const padR = 24;
      const plotW = canvas.width - padL - padR;
      const ratio = (px - padL) / plotW;
      if (ratio >= 0 && ratio <= 1) {
        const xVal = -Math.PI + ratio * (3 * Math.PI);
        setHoverX(xVal);
      } else {
        setHoverX(null);
      }
    }
  };

  const updateActiveWave = (patch: Partial<WaveParams>) => {
    setWaves((prev) =>
      prev.map((w, idx) => (idx === selectedWaveIdx ? { ...w, ...patch } : w))
    );
  };

  const degDisplay = ((thetaRad * 180) / Math.PI).toFixed(1);
  const atan2Rad = Math.atan2(Math.sin(thetaRad), Math.cos(thetaRad));

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 lg:p-6 space-y-5">
      {/* Header & 3-Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="text-xs font-mono text-sky-400 uppercase tracking-wider">
            Interactive 60 FPS Function & Trig Lab · Chapter 8
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            Unit Circle Projections, Wave Sliders ($A\sin(Bx+C)+D$), Asymptotes & DaVinci Gamma
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('unit_circle')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'unit_circle'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Tab 1: Unit Circle ↔ Wave</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('same_family')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'same_family'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Tab 2: Same Graph, Different Numbers</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('multi_family')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'multi_family'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Tab 3: Multi-Function & Gamma Overlay</span>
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
            <span>Asymptotes & Period Hint: {hintActive ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Main Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 60 FPS Canvas (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
            <canvas
              ref={canvasRef}
              width={660}
              height={420}
              onMouseDown={(e) => {
                setAutoSpin(false);
                setDraggingCircle(true);
                handleCanvasMouseMove(e);
              }}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={() => setDraggingCircle(false)}
              onMouseLeave={() => {
                setDraggingCircle(false);
                setHoverX(null);
              }}
              className="w-full h-auto block cursor-crosshair"
            />

            {/* Hover Crosshair Readout Pill for Tab 2 & Tab 3 */}
            {activeTab !== 'unit_circle' && hoverX !== null && (
              <div className="absolute top-3 right-3 rounded-lg bg-slate-950/90 border border-slate-800 px-3 py-2 text-xs font-mono text-slate-200 pointer-events-none space-y-0.5">
                <div className="text-slate-400">
                  Cursor x = <span className="text-white">{hoverX.toFixed(3)} rad</span> (
                  {((hoverX / Math.PI) * 180).toFixed(0)}°)
                </div>
                {activeTab === 'same_family' ? (
                  waves
                    .filter((w) => w.enabled)
                    .map((w) => {
                      const val = evalWave(w, hoverX);
                      return (
                        <div key={w.id} style={{ color: w.color }}>
                          {w.label}: {val === null ? 'Asymptote (∞)' : val.toFixed(3)}
                        </div>
                      );
                    })
                ) : (
                  <>
                    {showSin && (
                      <div className="text-sky-400">sin(x) = {Math.sin(hoverX).toFixed(3)}</div>
                    )}
                    {showCos && (
                      <div className="text-emerald-400">
                        cos(x) = {Math.cos(hoverX).toFixed(3)}
                      </div>
                    )}
                    {showGamma && hoverX >= 0 && (
                      <div className="text-yellow-400">
                        x^γ = {Math.pow(hoverX, gammaVal).toFixed(3)}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 px-1">
            <span>
              {activeTab === 'unit_circle'
                ? 'Click & drag anywhere on the Unit Circle or wave plot to scrub angle θ live.'
                : 'Hover over the graph to inspect exact (x, f(x)) coordinates and intersections.'}
            </span>
            <span className="font-mono text-slate-500">π-calibrated radian axes</span>
          </div>
        </div>

        {/* Right: Tab-Specific Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {activeTab === 'unit_circle' && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Unit Circle Angle ($\theta$) & Projections
                </span>
                <button
                  type="button"
                  onClick={() => setAutoSpin((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40 text-xs font-semibold"
                >
                  {autoSpin ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{autoSpin ? 'Pause Spin' : 'Auto-Oscillate'}</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-amber-300">
                    θ = {thetaRad.toFixed(3)} rad ({(thetaRad / Math.PI).toFixed(2)}π)
                  </span>
                  <span className="text-slate-300">{degDisplay}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={Number((Math.PI * 2).toFixed(4))}
                  step={0.01}
                  value={thetaRad}
                  onChange={(e) => {
                    setAutoSpin(false);
                    setThetaRad(Number(e.target.value));
                  }}
                  className="w-full accent-amber-400"
                />
              </div>

              {/* Quick Special-Angle Presets */}
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: '0', rad: 0 },
                  { label: 'π/6 (30°)', rad: Math.PI / 6 },
                  { label: 'π/4 (45°)', rad: Math.PI / 4 },
                  { label: 'π/3 (60°)', rad: Math.PI / 3 },
                  { label: 'π/2 (90°)', rad: Math.PI / 2 },
                  { label: 'π (180°)', rad: Math.PI },
                  { label: '5π/4 (225°)', rad: (5 * Math.PI) / 4 },
                  { label: '3π/2 (270°)', rad: (3 * Math.PI) / 2 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      setAutoSpin(false);
                      setThetaRad(p.rad);
                    }}
                    className="px-2 py-1.5 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] font-mono text-slate-200 transition-colors"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              {/* Live Trig & atan2 Readout Table */}
              <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-emerald-400 font-semibold">cos(θ) = x</div>
                  <div className="text-base font-bold text-white mt-0.5">
                    {Math.cos(thetaRad).toFixed(4)}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-sky-400 font-semibold">sin(θ) = y</div>
                  <div className="text-base font-bold text-white mt-0.5">
                    {Math.sin(thetaRad).toFixed(4)}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-pink-400 font-semibold">tan(θ) = sin/cos</div>
                  <div className="text-base font-bold text-white mt-0.5">
                    {Math.abs(Math.cos(thetaRad)) < 1e-3
                      ? 'UNDEFINED (∞)'
                      : Math.tan(thetaRad).toFixed(4)}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-amber-300 font-semibold">atan2(y, x)</div>
                  <div className="text-base font-bold text-white mt-0.5">
                    {atan2Rad.toFixed(3)} rad
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showTanOnCircle}
                  onChange={(e) => setShowTanOnCircle(e.target.checked)}
                  className="rounded accent-pink-400"
                />
                <span>Overlay pink tan(x) curve & vertical asymptotes (x = π/2, 3π/2)</span>
              </label>

              <MathBlock
                latex={`\\sin^2(\\theta) + \\cos^2(\\theta) = (${Math.sin(thetaRad).toFixed(
                  2
                )})^2 + (${Math.cos(thetaRad).toFixed(2)})^2 = 1.000`}
              />
            </div>
          )}

          {activeTab === 'same_family' && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Compare Up to 3 Waves: f(x) = A · trig(Bx + C) + D
              </div>

              {/* Wave Instance Selector Tabs */}
              <div className="grid grid-cols-3 gap-2">
                {waves.map((w, idx) => (
                  <div
                    key={w.id}
                    onClick={() => setSelectedWaveIdx(idx)}
                    className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                      selectedWaveIdx === idx
                        ? 'bg-slate-950 border-sky-400'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span style={{ color: w.color }}>Wave {w.id}</span>
                      <input
                        type="checkbox"
                        checked={w.enabled}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          setWaves((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, enabled: e.target.checked } : item
                            )
                          )
                        }
                      />
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 mt-1">
                      {w.A}·{w.fnType}({w.B}x+{w.C})+{w.D}
                    </div>
                  </div>
                ))}
              </div>

              {/* Function Type & Sliders for Selected Wave */}
              <div className="space-y-3 pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold" style={{ color: activeWave.color }}>
                    Editing {activeWave.label}
                  </span>
                  <div className="inline-flex rounded-lg border border-slate-800 overflow-hidden text-xs font-mono">
                    {(['sin', 'cos', 'tan'] as const).map((fn) => (
                      <button
                        key={fn}
                        type="button"
                        onClick={() => updateActiveWave({ fnType: fn })}
                        className={`px-2.5 py-1 ${
                          activeWave.fnType === fn
                            ? 'bg-sky-500 text-slate-950 font-bold'
                            : 'bg-slate-950 text-slate-300'
                        }`}
                      >
                        {fn}(x)
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sliders A, B, C, D */}
                <div className="space-y-2.5 text-xs">
                  <div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-300">Amplitude (A)</span>
                      <span className="text-sky-400">{activeWave.A.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={-2.5}
                      max={2.5}
                      step={0.1}
                      value={activeWave.A}
                      onChange={(e) => updateActiveWave({ A: Number(e.target.value) })}
                      className="w-full accent-sky-400"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-300">
                        Frequency (B) · Period T ={' '}
                        {activeWave.fnType === 'tan'
                          ? `π/|B| = ${(Math.PI / Math.max(0.1, Math.abs(activeWave.B))).toFixed(2)}`
                          : `2π/|B| = ${(
                              (2 * Math.PI) /
                              Math.max(0.1, Math.abs(activeWave.B))
                            ).toFixed(2)}`}
                      </span>
                      <span className="text-emerald-400">{activeWave.B.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.25}
                      max={4.0}
                      step={0.25}
                      value={activeWave.B}
                      onChange={(e) => updateActiveWave({ B: Number(e.target.value) })}
                      className="w-full accent-emerald-400"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-300">
                        Phase Shift (C) · Horizontal shift = -C/B
                      </span>
                      <span className="text-amber-300">{activeWave.C.toFixed(2)} rad</span>
                    </div>
                    <input
                      type="range"
                      min={-3.14}
                      max={3.14}
                      step={0.15}
                      value={activeWave.C}
                      onChange={(e) => updateActiveWave({ C: Number(e.target.value) })}
                      className="w-full accent-amber-400"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-300">Vertical Offset Midline (D)</span>
                      <span className="text-pink-400">{activeWave.D.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={-1.5}
                      max={1.5}
                      step={0.1}
                      value={activeWave.D}
                      onChange={(e) => updateActiveWave({ D: Number(e.target.value) })}
                      className="w-full accent-pink-400"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'multi_family' && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Multi-Function & DaVinci Gamma Overlay
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setGammaVal(0.45);
                    setExpK(0.45);
                    setQuadA(0.25);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Function Toggles */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showSin}
                    onChange={(e) => setShowSin(e.target.checked)}
                  />
                  <span className="text-sky-400 font-mono">sin(x)</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showCos}
                    onChange={(e) => setShowCos(e.target.checked)}
                  />
                  <span className="text-emerald-400 font-mono">cos(x)</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showTan}
                    onChange={(e) => setShowTan(e.target.checked)}
                  />
                  <span className="text-pink-400 font-mono">tan(x)</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showQuadratic}
                    onChange={(e) => setShowQuadratic(e.target.checked)}
                  />
                  <span className="text-violet-400 font-mono">ax² + bx + c</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showExpDecay}
                    onChange={(e) => setShowExpDecay(e.target.checked)}
                  />
                  <span className="text-orange-400 font-mono">A·e^(-kx)</span>
                </label>
                <label className="flex items-center gap-2 p-2 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showGamma}
                    onChange={(e) => setShowGamma(e.target.checked)}
                  />
                  <span className="text-yellow-400 font-mono">DaVinci x^γ</span>
                </label>
              </div>

              {/* DaVinci Resolve Gamma Slider */}
              {showGamma && (
                <div className="p-3 rounded-lg bg-yellow-950/20 border border-yellow-500/30 space-y-2 text-xs">
                  <div className="flex justify-between font-mono">
                    <span className="text-yellow-300 font-semibold">
                      DaVinci Resolve Gamma Curve y = x^γ (on [0, 1])
                    </span>
                    <span className="text-white">γ = {gammaVal.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={2.5}
                    step={0.05}
                    value={gammaVal}
                    onChange={(e) => setGammaVal(Number(e.target.value))}
                    className="w-full accent-yellow-400"
                  />
                  <div className="text-[11px] text-slate-300 font-mono">
                    Black 0^γ = 0 · Midgray 0.5^γ ={' '}
                    <span className="text-yellow-300 font-bold">
                      {Math.pow(0.5, gammaVal).toFixed(3)}
                    </span>{' '}
                    · White 1^γ = 1
                  </div>
                </div>
              )}

              {/* Exponential Decay & Quadratic Sliders */}
              {showExpDecay && (
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between font-mono">
                    <span className="text-orange-300">
                      Damped Envelope $A e^{'{-kx}'}$ (Decay Rate $k$)
                    </span>
                    <span className="text-orange-400">k = {expK.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={1.5}
                    step={0.05}
                    value={expK}
                    onChange={(e) => setExpK(Number(e.target.value))}
                    className="w-full accent-orange-400"
                  />
                </div>
              )}

              {showQuadratic && (
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between font-mono">
                    <span className="text-violet-300">Quadratic Curvature ($a$)</span>
                    <span className="text-violet-400">a = {quadA.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min={-1.0}
                    max={1.0}
                    step={0.05}
                    value={quadA}
                    onChange={(e) => setQuadA(Number(e.target.value))}
                    className="w-full accent-violet-400"
                  />
                </div>
              )}
            </div>
          )}

          {/* Hint Explanation Card */}
          {hintActive && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-3.5 text-xs text-amber-200 space-y-1.5">
              <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4" />
                <span>Asymptote, Period & Gamma Visual Guide</span>
              </div>
              <p className="leading-relaxed">
                Because tan(x) = sin(x) / cos(x), whenever cos(x) crosses zero at x = π/2 + kπ, division by zero launches tan(x) along a vertical asymptote (dashed pink/red lines). Notice on Tab 3 how the yellow DaVinci Gamma curve y = x^γ pins black (0,0) and white (1,1) while bending midtones (0.5, 0.5^γ) upward when γ &lt; 1 or downward when γ &gt; 1.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
