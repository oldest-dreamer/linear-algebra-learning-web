import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  HelpCircle,
  Compass,
  Activity,
  Sparkles,
  Zap,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface PhysicsSpringLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type IntegratorType = 'explicit_euler' | 'semi_implicit_euler' | 'rk4';

interface ProjectilePoint {
  t: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

function evalExactDampedSpring(
  t: number,
  x0: number,
  v0: number,
  m: number,
  c: number,
  k: number
): { x: number; v: number } {
  const omega0 = Math.sqrt(k / m);
  const zeta = c / (2 * Math.sqrt(m * k));

  if (zeta < 1 - 1e-5) {
    // Underdamped
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
    const env = Math.exp(-zeta * omega0 * t);
    const A = x0;
    const B = (v0 + zeta * omega0 * x0) / omegaD;
    const cosW = Math.cos(omegaD * t);
    const sinW = Math.sin(omegaD * t);
    const x = env * (A * cosW + B * sinW);
    const v =
      -zeta * omega0 * x + env * (-A * omegaD * sinW + B * omegaD * cosW);
    return { x, v };
  } else if (Math.abs(zeta - 1) <= 1e-5) {
    // Critically damped (zeta = 1)
    const env = Math.exp(-omega0 * t);
    const c1 = x0;
    const c2 = v0 + omega0 * x0;
    const x = (c1 + c2 * t) * env;
    const v = (c2 - omega0 * (c1 + c2 * t)) * env;
    return { x, v };
  } else {
    // Overdamped (zeta > 1)
    const s = Math.sqrt(zeta * zeta - 1);
    const r1 = -omega0 * (zeta - s);
    const r2 = -omega0 * (zeta + s);
    const c1 = (v0 - r2 * x0) / (r1 - r2);
    const c2 = x0 - c1;
    const e1 = Math.exp(r1 * t);
    const e2 = Math.exp(r2 * t);
    return {
      x: c1 * e1 + c2 * e2,
      v: c1 * r1 * e1 + c2 * r2 * e2,
    };
  }
}

export const PhysicsSpringLab: React.FC<PhysicsSpringLabProps> = ({
  onStateChange,
  externalHintToggle = false,
}) => {
  const [activeTab, setActiveTab] = useState<'projectile_drag' | 'damped_spring'>('projectile_drag');
  const [showHints, setShowHints] = useState<boolean>(externalHintToggle);

  useEffect(() => {
    if (externalHintToggle) setShowHints(true);
  }, [externalHintToggle]);

  // ==========================================================================
  // TAB 1 STATE: 2D Projectile Kinematics, Gravity & Quadratic Air Drag
  // ==========================================================================
  const [angleDeg, setAngleDeg] = useState<number>(50);
  const [speedV0, setSpeedV0] = useState<number>(42);
  const [gravityG, setGravityG] = useState<number>(9.81);
  const [dragCd, setDragCd] = useState<number>(0.022);
  const [projIntegrator, setProjIntegrator] = useState<IntegratorType>('rk4');
  const [projDt, setProjDt] = useState<number>(0.08);
  const [projSimTime, setProjSimTime] = useState<number>(2.5);
  const [isPlayingProj, setIsPlayingProj] = useState<boolean>(false);

  const projectileSimulation = useMemo(() => {
    const rad = (angleDeg * Math.PI) / 180;
    const vx0 = speedV0 * Math.cos(rad);
    const vy0 = speedV0 * Math.sin(rad);
    const mass = 1.0;

    // 1. Exact Vacuum Trajectory Metrics
    const vacFlightTime = (2 * vy0) / gravityG;
    const vacRange = vx0 * vacFlightTime;
    const vacApexHeight = (vy0 * vy0) / (2 * gravityG);

    // 2. Numerical Drag Trajectory using selected integrator and step size projDt
    const points: ProjectilePoint[] = [{ t: 0, x: 0, y: 0, vx: vx0, vy: vy0 }];
    let t = 0;
    let x = 0;
    let y = 0;
    let vx = vx0;
    let vy = vy0;
    let dragApex = 0;

    const accel = (cvx: number, cvy: number): [number, number] => {
      const vMag = Math.hypot(cvx, cvy);
      const ax = -(dragCd / mass) * vMag * cvx;
      const ay = -gravityG - (dragCd / mass) * vMag * cvy;
      return [ax, ay];
    };

    const maxSteps = 900;
    for (let step = 0; step < maxSteps; step++) {
      const dt = projDt;
      if (projIntegrator === 'explicit_euler') {
        const [ax, ay] = accel(vx, vy);
        x += vx * dt;
        y += vy * dt;
        vx += ax * dt;
        vy += ay * dt;
      } else if (projIntegrator === 'semi_implicit_euler') {
        const [ax, ay] = accel(vx, vy);
        vx += ax * dt;
        vy += ay * dt;
        x += vx * dt;
        y += vy * dt;
      } else {
        // RK4
        const [ax1, ay1] = accel(vx, vy);
        const k1x = vx,
          k1y = vy,
          k1vx = ax1,
          k1vy = ay1;

        const [ax2, ay2] = accel(vx + 0.5 * dt * k1vx, vy + 0.5 * dt * k1vy);
        const k2x = vx + 0.5 * dt * k1vx,
          k2y = vy + 0.5 * dt * k1vy,
          k2vx = ax2,
          k2vy = ay2;

        const [ax3, ay3] = accel(vx + 0.5 * dt * k2vx, vy + 0.5 * dt * k2vy);
        const k3x = vx + 0.5 * dt * k2vx,
          k3y = vy + 0.5 * dt * k2vy,
          k3vx = ax3,
          k3vy = ay3;

        const [ax4, ay4] = accel(vx + dt * k3vx, vy + dt * k3vy);
        const k4x = vx + dt * k3vx,
          k4y = vy + dt * k3vy,
          k4vx = ax4,
          k4vy = ay4;

        x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
        y += (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
        vx += (dt / 6) * (k1vx + 2 * k2vx + 2 * k3vx + k4vx);
        vy += (dt / 6) * (k1vy + 2 * k2vy + 2 * k3vy + k4vy);
      }

      t += dt;
      if (y > dragApex) dragApex = y;
      if (y <= 0 && step > 0) {
        points.push({ t, x, y: 0, vx, vy });
        break;
      }
      points.push({ t, x, y, vx, vy });
    }

    const dragFlightTime = points[points.length - 1]?.t || 1;
    const dragRange = points[points.length - 1]?.x || 0;
    const terminalVelocity =
      dragCd > 1e-6 ? Math.sqrt((mass * gravityG) / dragCd) : Infinity;

    return {
      points,
      vacFlightTime,
      vacRange,
      vacApexHeight,
      dragFlightTime,
      dragRange,
      dragApex,
      terminalVelocity,
    };
  }, [angleDeg, speedV0, gravityG, dragCd, projIntegrator, projDt]);

  useEffect(() => {
    if (!isPlayingProj) return;
    let rafId: number;
    let last = performance.now();
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setProjSimTime((prev) => {
        const maxT = Math.max(
          projectileSimulation.vacFlightTime,
          projectileSimulation.dragFlightTime
        );
        const next = prev + dt * 1.6;
        return next > maxT ? 0 : next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlayingProj, projectileSimulation]);

  // ==========================================================================
  // TAB 2 STATE: Damped Harmonic Spring & AE Inertial Bounce Lab
  // ==========================================================================
  const [massM, setMassM] = useState<number>(1.0);
  const [stiffnessK, setStiffnessK] = useState<number>(36.0);
  const [dampingC, setDampingC] = useState<number>(2.4);
  const [initialX0, setInitialX0] = useState<number>(120); // px displacement
  const [springIntegrator, setSpringIntegrator] = useState<IntegratorType>('semi_implicit_euler');
  const [springDt, setSpringDt] = useState<number>(0.045);
  const [springPlayTime, setSpringPlayTime] = useState<number>(1.2);
  const [isPlayingSpring, setIsPlayingSpring] = useState<boolean>(false);

  const springMetrics = useMemo(() => {
    const omega0 = Math.sqrt(stiffnessK / massM);
    const cCrit = 2 * Math.sqrt(massM * stiffnessK);
    const zeta = dampingC / cCrit;
    const omegaD = zeta < 1 ? omega0 * Math.sqrt(1 - zeta * zeta) : 0;

    let regime: 'Underdamped (Bouncy Overshoot ζ < 1)' | 'Critically Damped (Fastest Zero-Overshoot ζ = 1)' | 'Overdamped (Sluggish Creep ζ > 1)' | 'Undamped Perpetual Oscillator (ζ = 0)';
    if (zeta < 1e-4) {
      regime = 'Undamped Perpetual Oscillator (ζ = 0)';
    } else if (Math.abs(zeta - 1) < 0.02) {
      regime = 'Critically Damped (Fastest Zero-Overshoot ζ = 1)';
    } else if (zeta < 1) {
      regime = 'Underdamped (Bouncy Overshoot ζ < 1)';
    } else {
      regime = 'Overdamped (Sluggish Creep ζ > 1)';
    }

    // Simulate 5.0 seconds numerically with springIntegrator and step size springDt
    const duration = 5.0;
    const steps = Math.max(10, Math.round(duration / springDt));
    const numSamples: { t: number; x: number; v: number; energy: number }[] = [];

    let x = initialX0;
    let v = 0;
    const accel = (cx: number, cv: number) => (-dampingC * cv - stiffnessK * cx) / massM;

    for (let i = 0; i <= steps; i++) {
      const t = i * springDt;
      const energy = 0.5 * massM * v * v + 0.5 * stiffnessK * x * x;
      numSamples.push({ t, x, v, energy });

      if (springIntegrator === 'explicit_euler') {
        const a = accel(x, v);
        x += v * springDt;
        v += a * springDt;
      } else if (springIntegrator === 'semi_implicit_euler') {
        const a = accel(x, v);
        v += a * springDt;
        x += v * springDt;
      } else {
        // RK4
        const dt = springDt;
        const k1x = v;
        const k1v = accel(x, v);
        const k2x = v + 0.5 * dt * k1v;
        const k2v = accel(x + 0.5 * dt * k1x, v + 0.5 * dt * k1v);
        const k3x = v + 0.5 * dt * k2v;
        const k3v = accel(x + 0.5 * dt * k2x, v + 0.5 * dt * k2v);
        const k4x = v + dt * k3v;
        const k4v = accel(x + dt * k3x, v + dt * k3v);
        x += (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
        v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
      }
    }

    const currentExact = evalExactDampedSpring(
      springPlayTime,
      initialX0,
      0,
      massM,
      dampingC,
      stiffnessK
    );
    const idx = Math.min(
      numSamples.length - 1,
      Math.max(0, Math.round(springPlayTime / springDt))
    );
    const currentNum = numSamples[idx] || { t: 0, x: initialX0, v: 0, energy: 0 };

    return {
      omega0,
      cCrit,
      zeta,
      omegaD,
      regime,
      numSamples,
      currentExact,
      currentNum,
    };
  }, [massM, stiffnessK, dampingC, initialX0, springIntegrator, springDt, springPlayTime]);

  useEffect(() => {
    if (!isPlayingSpring) return;
    let rafId: number;
    let last = performance.now();
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setSpringPlayTime((prev) => {
        const next = prev + dt;
        return next > 5.0 ? 0 : next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlayingSpring]);

  // Report state to AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'projectile_drag') {
      onStateChange(
        `2D Projectile & Drag Lab: angle=${angleDeg}deg, v0=${speedV0}m/s, g=${gravityG}m/s², cd=${dragCd}, integrator=${projIntegrator}, dragRange=${projectileSimulation.dragRange.toFixed(
          1
        )}m vs vacuumRange=${projectileSimulation.vacRange.toFixed(1)}m`
      );
    } else {
      onStateChange(
        `Damped Spring Lab: m=${massM}, k=${stiffnessK}, c=${dampingC}, zeta=${springMetrics.zeta.toFixed(
          2
        )} (${springMetrics.regime}), integrator=${springIntegrator}`
      );
    }
  }, [
    activeTab,
    angleDeg,
    speedV0,
    gravityG,
    dragCd,
    projIntegrator,
    projectileSimulation,
    massM,
    stiffnessK,
    dampingC,
    springMetrics,
    springIntegrator,
    onStateChange,
  ]);

  // ==========================================================================
  // CANVAS 1: 2D Projectile Vacuum Parabola vs. Aerodynamic Drag Trajectory
  // ==========================================================================
  const projCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = projCanvasRef.current;
    if (!canvas || activeTab !== 'projectile_drag') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, W, H);

    const maxRange = Math.max(120, projectileSimulation.vacRange * 1.12);
    const maxHeight = Math.max(55, projectileSimulation.vacApexHeight * 1.25);

    const groundY = H - 36;
    const leftX = 48;
    const toScreenX = (x: number) => leftX + (x / maxRange) * (W - 76);
    const toScreenY = (y: number) => groundY - (y / maxHeight) * (groundY - 26);

    // Coordinate Grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 5; i++) {
      const gy = groundY - (i / 5) * (groundY - 26);
      ctx.beginPath();
      ctx.moveTo(leftX, gy);
      ctx.lineTo(W - 20, gy);
      ctx.stroke();
    }

    // Ground Plane
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, groundY);
    ctx.lineTo(W - 15, groundY);
    ctx.stroke();

    // 1. Ideal Vacuum Parabola (Dashed Amber)
    const rad = (angleDeg * Math.PI) / 180;
    const vx0 = speedV0 * Math.cos(rad);
    const vy0 = speedV0 * Math.sin(rad);

    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const vacSteps = 100;
    for (let i = 0; i <= vacSteps; i++) {
      const tv = (i / vacSteps) * projectileSimulation.vacFlightTime;
      const xv = vx0 * tv;
      const yv = Math.max(0, vy0 * tv - 0.5 * gravityG * tv * tv);
      const sx = toScreenX(xv);
      const sy = toScreenY(yv);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.restore();

    // 2. Real Quadratic-Drag Trajectory (Solid Cyan)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    projectileSimulation.points.forEach((pt, idx) => {
      const sx = toScreenX(pt.x);
      const sy = toScreenY(pt.y);
      if (idx === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.stroke();

    // 3. Active Projectile at projSimTime + Force Vectors (Velocity, Gravity, Quadratic Drag)
    const pts = projectileSimulation.points;
    let activePt = pts[pts.length - 1];
    for (let i = 0; i < pts.length; i++) {
      if (pts[i].t >= projSimTime) {
        activePt = pts[i];
        break;
      }
    }

    if (activePt) {
      const px = toScreenX(activePt.x);
      const py = toScreenY(activePt.y);

      const drawForceArrow = (
        dx: number,
        dy: number,
        color: string,
        label: string
      ) => {
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + dx, py + dy);
        ctx.stroke();
        ctx.font = 'bold 10px JetBrains Mono, monospace';
        ctx.fillText(label, px + dx + 4, py + dy);
      };

      // Velocity vector v (emerald)
      drawForceArrow(activePt.vx * 1.1, -activePt.vy * 1.1, '#34d399', 'v');
      // Gravity force Fg (purple down)
      drawForceArrow(0, gravityG * 2.8, '#c084fc', 'F_g');
      // Quadratic drag force Fd = -cd |v| v (rose opposite to v)
      const vMag = Math.hypot(activePt.vx, activePt.vy);
      const fdx = -dragCd * vMag * activePt.vx * 2.2;
      const fdy = dragCd * vMag * activePt.vy * 2.2;
      if (dragCd > 0.001) {
        drawForceArrow(fdx, fdy, '#f43f5e', 'F_drag');
      }

      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(
      `Cyan = Quadratic Drag (${projIntegrator.toUpperCase()}) | Amber Dashed = Ideal Vacuum Parabola`,
      leftX,
      18
    );
  }, [activeTab, angleDeg, speedV0, gravityG, dragCd, projIntegrator, projectileSimulation, projSimTime]);

  // ==========================================================================
  // CANVAS 2: Damped Harmonic Spring Mass Rig + Oscilloscope (Numerical vs Exact)
  // ==========================================================================
  const springCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = springCanvasRef.current;
    if (!canvas || activeTab !== 'damped_spring') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, W, H);

    // Top Physical Coiled Spring + Glowing Mass Card (y = 12..105)
    const wallX = 45;
    const eqX = 360;
    const massY = 56;
    const curDisp = springMetrics.currentNum.x;
    const clampedDisp = Math.max(-240, Math.min(280, curDisp));
    const massX = eqX + clampedDisp;

    // Wall anchor
    ctx.fillStyle = '#334155';
    ctx.fillRect(wallX - 8, 22, 8, 68);

    // Equilibrium dashed line
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(eqX, 14);
    ctx.lineTo(eqX, 98);
    ctx.stroke();
    ctx.restore();

    // Coiled spring zig-zag from wallX to massX - 28
    const coils = 16;
    const springEnd = massX - 28;
    const span = Math.max(30, springEnd - wallX);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(wallX, massY);
    for (let i = 1; i < coils; i++) {
      const cx = wallX + (i / coils) * span;
      const cy = massY + (i % 2 === 1 ? -14 : 14);
      ctx.lineTo(cx, cy);
    }
    ctx.lineTo(springEnd, massY);
    ctx.stroke();

    // Glowing Mass / UI Card
    ctx.fillStyle = '#0ea5e9';
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(massX - 28, massY - 22, 56, 44, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#020617';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(`m=${massM}`, massX - 18, massY + 4);

    // Bottom Oscilloscope Graph (y = 120..375)
    const gLeft = 55;
    const gRight = W - 25;
    const gTop = 125;
    const gBot = H - 20;
    const gMidY = 0.5 * (gTop + gBot);

    ctx.strokeStyle = '#1e293b';
    ctx.strokeRect(gLeft, gTop, gRight - gLeft, gBot - gTop);

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(gLeft, gMidY);
    ctx.lineTo(gRight, gMidY);
    ctx.stroke();

    const toGraphX = (t: number) => gLeft + (t / 5.0) * (gRight - gLeft);
    const yScale = (gBot - gTop) / 360; // +/- 180 px range
    const toGraphY = (xVal: number) =>
      Math.max(gTop, Math.min(gBot, gMidY - xVal * yScale));

    // Hint: Exponential decay envelope +/- x0 * exp(-zeta * omega0 * t)
    if (showHints && springMetrics.zeta < 1) {
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = 1.6;
      for (const sign of [1, -1]) {
        ctx.beginPath();
        for (let i = 0; i <= 120; i++) {
          const t = (i / 120) * 5.0;
          const env =
            sign * initialX0 * Math.exp(-springMetrics.zeta * springMetrics.omega0 * t);
          const sx = toGraphX(t);
          const sy = toGraphY(env);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // 1. Plot Exact Analytical ODE Solution (Emerald Dashed)
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const t = (i / 200) * 5.0;
      const ex = evalExactDampedSpring(t, initialX0, 0, massM, dampingC, stiffnessK);
      const sx = toGraphX(t);
      const sy = toGraphY(ex.x);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    ctx.restore();

    // 2. Plot Numerical Integrator Solution (Cyan Solid)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    springMetrics.numSamples.forEach((s, idx) => {
      const sx = toGraphX(s.t);
      const sy = toGraphY(s.x);
      if (idx === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.stroke();

    // Playhead vertical line
    const playX = toGraphX(springPlayTime);
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(playX, gTop);
    ctx.lineTo(playX, gBot);
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(
      `OSCILLOSCOPE: Cyan = Numerical (${springIntegrator.toUpperCase()}) | Emerald Dashed = Exact Analytical ODE`,
      gLeft + 8,
      gTop + 16
    );
  }, [
    activeTab,
    massM,
    stiffnessK,
    dampingC,
    initialX0,
    springIntegrator,
    springMetrics,
    springPlayTime,
    showHints,
  ]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="text-xs font-mono text-sky-400 font-semibold">
            INTERACTIVE WORKBENCH · 2D PROJECTILE DRAG, HOOKE&apos;S LAW SPRINGS & ODE INTEGRATORS
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            Gravity & Quadratic Drag Ballistics + Damped Harmonic Spring Simulator (ζ &lt; 1, = 1, &gt; 1)
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('projectile_drag')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              activeTab === 'projectile_drag'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Tab 1: 2D Projectile, Gravity & Quadratic Air Drag</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('damped_spring')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              activeTab === 'damped_spring'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Tab 2: Damped Harmonic Spring & AE Inertial Bounce</span>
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
          TAB 1: 2D PROJECTILE KINEMATICS, GRAVITY & QUADRATIC AIR DRAG
         ==================================================================== */}
      {activeTab === 'projectile_drag' && (
        <div className="space-y-5">
          {/* Gravity Presets & Integrator Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/70 p-3.5 rounded-xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-mono text-slate-400 mr-1">GRAVITY g:</span>
              {[
                { label: 'Earth (9.81 m/s²)', g: 9.81 },
                { label: 'Moon (1.62 m/s²)', g: 1.62 },
                { label: 'Mars (3.72 m/s²)', g: 3.72 },
                { label: 'Jupiter (24.8 m/s²)', g: 24.8 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setGravityG(p.g)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    Math.abs(gravityG - p.g) < 0.05
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-slate-400">INTEGRATOR:</span>
              {(
                [
                  { id: 'explicit_euler', label: 'Explicit Euler' },
                  { id: 'semi_implicit_euler', label: 'Semi-Implicit Euler' },
                  { id: 'rk4', label: 'RK4 (4th Order)' },
                ] as const
              ).map((ig) => (
                <button
                  key={ig.id}
                  type="button"
                  onClick={() => setProjIntegrator(ig.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    projIntegrator === ig.id
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  {ig.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setIsPlayingProj((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500 text-slate-950 font-semibold text-xs"
              >
                {isPlayingProj ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>{isPlayingProj ? 'Pause' : 'Launch'}</span>
              </button>
            </div>
          </div>

          {/* Sliders for Angle, Speed, Drag Coefficient, and Timestep dt */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-900/50 p-4 rounded-xl border border-slate-800 text-xs font-mono">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-sky-400">Launch Angle θ</span>
                <span className="text-slate-200">{angleDeg}°</span>
              </div>
              <input
                type="range"
                min={5}
                max={85}
                step={1}
                value={angleDeg}
                onChange={(e) => setAngleDeg(parseInt(e.target.value, 10))}
                className="w-full accent-sky-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-emerald-400">Launch Speed v₀</span>
                <span className="text-slate-200">{speedV0} m/s</span>
              </div>
              <input
                type="range"
                min={10}
                max={80}
                step={1}
                value={speedV0}
                onChange={(e) => setSpeedV0(parseInt(e.target.value, 10))}
                className="w-full accent-emerald-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-rose-400">Quadratic Drag c_d</span>
                <span className="text-slate-200">{dragCd.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min={0.0}
                max={0.08}
                step={0.002}
                value={dragCd}
                onChange={(e) => setDragCd(parseFloat(e.target.value))}
                className="w-full accent-rose-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-amber-400">Timestep Δt</span>
                <span className="text-slate-200">{projDt.toFixed(2)} s</span>
              </div>
              <input
                type="range"
                min={0.01}
                max={0.35}
                step={0.01}
                value={projDt}
                onChange={(e) => setProjDt(parseFloat(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>
          </div>

          <canvas
            ref={projCanvasRef}
            width={760}
            height={330}
            className="w-full rounded-xl border border-slate-800 bg-slate-950"
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Vacuum Range vs. Drag Range</div>
              <div className="text-sm font-bold text-amber-300">
                {projectileSimulation.vacRange.toFixed(1)} m →{' '}
                <span className="text-sky-400">
                  {projectileSimulation.dragRange.toFixed(1)} m
                </span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Vacuum Apex vs. Drag Apex</div>
              <div className="text-sm font-bold text-amber-300">
                {projectileSimulation.vacApexHeight.toFixed(1)} m →{' '}
                <span className="text-sky-400">
                  {projectileSimulation.dragApex.toFixed(1)} m
                </span>
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Terminal Velocity v_t = √(mg/c_d)</div>
              <div className="text-sm font-bold text-emerald-400">
                {Number.isFinite(projectileSimulation.terminalVelocity)
                  ? `${projectileSimulation.terminalVelocity.toFixed(2)} m/s`
                  : '∞ (Vacuum)'}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Flight Time (Drag / Vacuum)</div>
              <div className="text-sm font-bold text-purple-300">
                {projectileSimulation.dragFlightTime.toFixed(2)} s /{' '}
                {projectileSimulation.vacFlightTime.toFixed(2)} s
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: DAMPED HARMONIC SPRING & AE INERTIAL BOUNCE LAB
         ==================================================================== */}
      {activeTab === 'damped_spring' && (
        <div className="space-y-5">
          {/* 1-Click Damping Regime Presets & Integrator Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/70 p-3.5 rounded-xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setMassM(1.0);
                  setStiffnessK(36.0);
                  setDampingC(2.4); // zeta = 0.2
                  setSpringPlayTime(0);
                  setIsPlayingSpring(true);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-xs font-semibold"
              >
                1. Underdamped Bounce (ζ = 0.20)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMassM(1.0);
                  setStiffnessK(36.0);
                  setDampingC(12.0); // c_crit = 2*sqrt(36) = 12 => zeta = 1.0
                  setSpringPlayTime(0);
                  setIsPlayingSpring(true);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-semibold"
              >
                2. Critically Damped UI Snap (ζ = 1.00)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMassM(1.0);
                  setStiffnessK(36.0);
                  setDampingC(24.0); // zeta = 2.0
                  setSpringPlayTime(0);
                  setIsPlayingSpring(true);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-semibold"
              >
                3. Overdamped Heavy Fluid (ζ = 2.00)
              </button>
              <button
                type="button"
                onClick={() => {
                  setMassM(1.0);
                  setStiffnessK(36.0);
                  setDampingC(0.0); // zeta = 0 => test Explicit Euler blowup!
                  setSpringIntegrator('explicit_euler');
                  setSpringPlayTime(0);
                  setIsPlayingSpring(true);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-semibold"
              >
                4. Undamped (ζ = 0 · Test Explicit Euler Blowup!)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'explicit_euler', label: 'Explicit Euler' },
                  { id: 'semi_implicit_euler', label: 'Semi-Implicit Euler' },
                  { id: 'rk4', label: 'RK4' },
                ] as const
              ).map((ig) => (
                <button
                  key={ig.id}
                  type="button"
                  onClick={() => setSpringIntegrator(ig.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    springIntegrator === ig.id
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}
                >
                  {ig.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => {
                  if (springPlayTime >= 4.9) setSpringPlayTime(0);
                  setIsPlayingSpring((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-500 text-slate-950 font-semibold text-xs"
              >
                {isPlayingSpring ? (
                  <Pause className="w-3.5 h-3.5" />
                ) : (
                  <Play className="w-3.5 h-3.5" />
                )}
                <span>{isPlayingSpring ? 'Pause' : 'Pull & Release'}</span>
              </button>
            </div>
          </div>

          {/* Sliders for Mass m, Stiffness k, Damping c, and Timestep dt */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-900/50 p-4 rounded-xl border border-slate-800 text-xs font-mono">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-sky-400">Mass m</span>
                <span className="text-slate-200">{massM.toFixed(1)} kg</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={5.0}
                step={0.5}
                value={massM}
                onChange={(e) => setMassM(parseFloat(e.target.value))}
                className="w-full accent-sky-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-emerald-400">Stiffness k</span>
                <span className="text-slate-200">{stiffnessK.toFixed(0)} N/m</span>
              </div>
              <input
                type="range"
                min={9}
                max={100}
                step={1}
                value={stiffnessK}
                onChange={(e) => setStiffnessK(parseFloat(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-amber-400">
                  Damping c (c_crit={springMetrics.cCrit.toFixed(1)})
                </span>
                <span className="text-slate-200">{dampingC.toFixed(1)} N·s/m</span>
              </div>
              <input
                type="range"
                min={0.0}
                max={30.0}
                step={0.2}
                value={dampingC}
                onChange={(e) => setDampingC(parseFloat(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-rose-400">Step Size Δt</span>
                <span className="text-slate-200">{springDt.toFixed(3)} s</span>
              </div>
              <input
                type="range"
                min={0.01}
                max={0.12}
                step={0.005}
                value={springDt}
                onChange={(e) => setSpringDt(parseFloat(e.target.value))}
                className="w-full accent-rose-400"
              />
            </div>
          </div>

          <canvas
            ref={springCanvasRef}
            width={760}
            height={380}
            className="w-full rounded-xl border border-slate-800 bg-slate-950"
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Damping Ratio ζ = c / (2√(mk))</div>
              <div className="text-sm font-bold text-emerald-400">
                ζ = {springMetrics.zeta.toFixed(3)}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">{springMetrics.regime}</div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Natural Freq ω₀ = √(k/m)</div>
              <div className="text-sm font-bold text-sky-400">
                {springMetrics.omega0.toFixed(2)} rad/s
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                Critical Damping c_crit = {springMetrics.cCrit.toFixed(2)}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Numerical x(t) vs. Exact x(t)</div>
              <div className="text-sm font-bold text-amber-300">
                {springMetrics.currentNum.x.toFixed(1)} px /{' '}
                {springMetrics.currentExact.x.toFixed(1)} px
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Mechanical Energy ½mv² + ½kx²</div>
              <div className="text-sm font-bold text-rose-300">
                {(springMetrics.currentNum.energy / 1000).toFixed(1)} kJ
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
            <span>CHAPTER 26 KINEMATICS, DAMPED SPRINGS & ODE INTEGRATOR CHEAT SHEET</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-200">
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-amber-300">
                1. Quadratic Drag & Terminal Velocity
              </div>
              <MathBlock latex="F_{\text{net}} = mg - c_d v^2 = 0 \implies v_t = \sqrt{\frac{mg}{c_d}}" />
              <p className="text-slate-300">
                At high speeds, aerodynamic drag grows with v² and opposes the velocity vector:
                F_d = -c_d |v| v.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-sky-300">
                2. Damped Spring Regimes (ζ = c / 2√(mk))
              </div>
              <MathBlock latex="m\ddot{x} + c\dot{x} + kx = 0, \quad c_{\text{crit}} = 2\sqrt{mk}" />
              <p className="text-slate-300">
                ζ &lt; 1 bounces (After Effects elastic overshoot); ζ = 1 snaps to target in minimum
                time with zero overshoot (iOS / React Spring UIs); ζ &gt; 1 creeps sluggishly.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-emerald-300">
                3. Explicit vs. Semi-Implicit Euler
              </div>
              <p className="text-slate-300 leading-relaxed">
                Explicit Euler uses old v_n to update x_(n+1), multiplying energy by (1 + ω₀²Δt²)
                every step and exploding! Semi-Implicit (Symplectic) Euler updates v_(n+1) FIRST and
                uses v_(n+1) to update x_(n+1), conserving oscillatory energy.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
