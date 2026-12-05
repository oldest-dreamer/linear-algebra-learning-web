import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  HelpCircle,
  Sun,
  Camera,
  Sparkles,
  Eye,
  AlertTriangle,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface OpticsLensLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

export const OpticsLensLab: React.FC<OpticsLensLabProps> = ({
  onStateChange,
  externalHintToggle = false,
}) => {
  const [activeTab, setActiveTab] = useState<'snell_falloff' | 'thin_lens_dof'>('snell_falloff');
  const [showHints, setShowHints] = useState<boolean>(externalHintToggle);

  useEffect(() => {
    if (externalHintToggle) setShowHints(true);
  }, [externalHintToggle]);

  // ==========================================================================
  // TAB 1 STATE: Snell's Law, TIR, Schlick Fresnel & Inverse-Square Falloff
  // ==========================================================================
  const [n1, setN1] = useState<number>(1.0);
  const [n2, setN2] = useState<number>(1.52);
  const [theta1Deg, setTheta1Deg] = useState<number>(42);
  const [showDispersion, setShowDispersion] = useState<boolean>(true);
  const [lightDistM, setLightDistM] = useState<number>(2.0);

  const snellMetrics = useMemo(() => {
    const theta1Rad = (theta1Deg * Math.PI) / 180;
    const sinTheta2 = (n1 / n2) * Math.sin(theta1Rad);
    const hasCriticalAngle = n1 > n2;
    const criticalAngleDeg = hasCriticalAngle
      ? (Math.asin(Math.min(1, n2 / n1)) * 180) / Math.PI
      : null;

    const isTIR = Math.abs(sinTheta2) > 1.0;
    const theta2Rad = isTIR ? Math.PI / 2 : Math.asin(sinTheta2);
    const theta2Deg = (theta2Rad * 180) / Math.PI;

    // Schlick Fresnel Approximation: F(theta) = F0 + (1 - F0)*(1 - cos(theta))^5
    const f0Root = (n1 - n2) / (n1 + n2);
    const F0 = f0Root * f0Root;
    const cosTheta = isTIR ? 0 : Math.cos(n1 <= n2 ? theta1Rad : theta2Rad);
    const fresnelReflectance = isTIR
      ? 1.0
      : F0 + (1 - F0) * Math.pow(1 - cosTheta, 5);

    // Inverse-square light falloff metrics at distance d (relative to d0 = 1.0 m)
    const relIntensityPct = (1 / (lightDistM * lightDistM)) * 100;
    const fStopsLost = Math.log2(lightDistM * lightDistM);

    return {
      theta1Rad,
      sinTheta2,
      criticalAngleDeg,
      isTIR,
      theta2Rad,
      theta2Deg,
      F0,
      fresnelReflectance,
      relIntensityPct,
      fStopsLost,
    };
  }, [n1, n2, theta1Deg, lightDistM]);

  // ==========================================================================
  // TAB 2 STATE: Thin Lens Ray Diagram, Depth of Field & Bokeh Simulator
  // ==========================================================================
  const [focalLengthMm, setFocalLengthMm] = useState<number>(50);
  const [fStopN, setFStopN] = useState<number>(1.8);
  const [subjectDistM, setSubjectDistM] = useState<number>(2.5);
  const [opticalBenchDoCm, setOpticalBenchDoCm] = useState<number>(14); // for ray diagram (f_bench = 5 cm)

  const cameraDofMetrics = useMemo(() => {
    const sensorWidthMm = 36.0; // Full-frame 35mm sensor (36x24 mm)
    const cocLimitMm = 0.03; // Standard full-frame acceptable Circle of Confusion (0.03 mm)

    // 1. Horizontal Field of View (FOV) = 2 * arctan(W / (2f))
    const fovRad = 2 * Math.atan(sensorWidthMm / (2 * focalLengthMm));
    const fovDeg = (fovRad * 180) / Math.PI;

    // 2. Thin lens image distance d_i (in mm) for subject at subjectDistM (in mm)
    const doMm = subjectDistM * 1000;
    const diMm = (focalLengthMm * doMm) / (doMm - focalLengthMm);
    const magnification = -diMm / doMm;

    // 3. Entrance Pupil Diameter D = f / N
    const apertureDiameterMm = focalLengthMm / fStopN;

    // 4. Hyperfocal Distance H = f^2 / (N * c) + f (converted to meters)
    const hyperfocalMm =
      (focalLengthMm * focalLengthMm) / (fStopN * cocLimitMm) + focalLengthMm;
    const hyperfocalM = hyperfocalMm / 1000;

    // 5. Near and Far Depth of Field limits (in meters)
    const nearLimitMm =
      (hyperfocalMm * doMm) / (hyperfocalMm + (doMm - focalLengthMm));
    const farLimitMm =
      doMm < hyperfocalMm
        ? (hyperfocalMm * doMm) / (hyperfocalMm - (doMm - focalLengthMm))
        : Infinity;

    const nearLimitM = nearLimitMm / 1000;
    const farLimitM = Number.isFinite(farLimitMm) ? farLimitMm / 1000 : Infinity;

    // 6. Blur Circle (CoC) diameter on sensor for Foreground (1.2 m) and Background (8.0 m)
    const calcCoCMm = (depthM: number) => {
      const zMm = depthM * 1000;
      return (
        apertureDiameterMm *
        (Math.abs(zMm - doMm) / zMm) *
        (focalLengthMm / (doMm - focalLengthMm))
      );
    };

    const fgCoCMm = calcCoCMm(1.1);
    const bgCoCMm = calcCoCMm(8.0);

    // Optical bench schematic ray-diagram values (using scaled bench f = 5.0 cm)
    const benchF = 5.0;
    const benchDi =
      Math.abs(opticalBenchDoCm - benchF) > 0.2
        ? (benchF * opticalBenchDoCm) / (opticalBenchDoCm - benchF)
        : 999;
    const benchMag = -benchDi / opticalBenchDoCm;

    return {
      fovDeg,
      diMm,
      magnification,
      apertureDiameterMm,
      hyperfocalM,
      nearLimitM,
      farLimitM,
      fgCoCMm,
      bgCoCMm,
      benchF,
      benchDi,
      benchMag,
    };
  }, [focalLengthMm, fStopN, subjectDistM, opticalBenchDoCm]);

  // Report state to AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'snell_falloff') {
      onStateChange(
        `Optics Snell & Falloff Lab: n1=${n1}, n2=${n2}, theta1=${theta1Deg}deg, ${
          snellMetrics.isTIR
            ? 'TOTAL INTERNAL REFLECTION'
            : `theta2=${snellMetrics.theta2Deg.toFixed(1)}deg`
        }, Fresnel=${(snellMetrics.fresnelReflectance * 100).toFixed(
          1
        )}%, LightDist=${lightDistM}m (${snellMetrics.relIntensityPct.toFixed(1)}% intensity, -${snellMetrics.fStopsLost.toFixed(
          2
        )} stops)`
      );
    } else {
      onStateChange(
        `Thin Lens & DoF Lab: f=${focalLengthMm}mm, f/${fStopN}, focusDist=${subjectDistM}m, FOV=${cameraDofMetrics.fovDeg.toFixed(
          1
        )}deg, Hyperfocal=${cameraDofMetrics.hyperfocalM.toFixed(2)}m, bgBokehCoC=${cameraDofMetrics.bgCoCMm.toFixed(
          3
        )}mm`
      );
    }
  }, [
    activeTab,
    n1,
    n2,
    theta1Deg,
    lightDistM,
    snellMetrics,
    focalLengthMm,
    fStopN,
    subjectDistM,
    cameraDofMetrics,
    onStateChange,
  ]);

  // ==========================================================================
  // CANVAS 1: Snell's Law / TIR / Fresnel + Inverse-Square Light Falloff
  // ==========================================================================
  const snellCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = snellCanvasRef.current;
    if (!canvas || activeTab !== 'snell_falloff') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const splitY = 230; // Top 230px = Snell Optical Boundary, Bottom = Inverse-Square Studio Bench

    ctx.clearRect(0, 0, W, H);

    // 1. TOP HALF: Medium 1 (y = 0..115) & Medium 2 (y = 115..230)
    const boundaryY = 118;
    const centerX = W * 0.48;

    ctx.fillStyle = n1 > 1.2 ? 'rgba(14, 165, 233, 0.14)' : '#020617';
    ctx.fillRect(0, 0, W, boundaryY);

    ctx.fillStyle = n2 > 1.2 ? 'rgba(56, 189, 248, 0.18)' : '#090d16';
    ctx.fillRect(0, boundaryY, W, splitY - boundaryY);

    // Interface boundary line
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, boundaryY);
    ctx.lineTo(W, boundaryY);
    ctx.stroke();

    // Surface Normal N (vertical dashed line)
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(centerX, 12);
    ctx.lineTo(centerX, splitY - 12);
    ctx.stroke();
    ctx.restore();

    const rayLen = 102;
    const t1 = snellMetrics.theta1Rad;
    // Incident ray starts in top-left of Medium 1 and hits (centerX, boundaryY)
    const incStartX = centerX - rayLen * Math.sin(t1);
    const incStartY = boundaryY - rayLen * Math.cos(t1);

    // Draw Incident Ray (Bright Yellow-White)
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(incStartX, incStartY);
    ctx.lineTo(centerX, boundaryY);
    ctx.stroke();

    // Draw Reflected Ray in Medium 1 (Angle theta_r = theta_1, opacity = Schlick Fresnel)
    const reflEndX = centerX + rayLen * Math.sin(t1);
    const reflEndY = boundaryY - rayLen * Math.cos(t1);
    const reflAlpha = Math.max(0.18, snellMetrics.fresnelReflectance);
    ctx.strokeStyle = snellMetrics.isTIR
      ? '#f43f5e'
      : `rgba(56, 189, 248, ${reflAlpha.toFixed(2)})`;
    ctx.lineWidth = snellMetrics.isTIR ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(centerX, boundaryY);
    ctx.lineTo(reflEndX, reflEndY);
    ctx.stroke();

    // Draw Refracted Ray(s) in Medium 2 (if not Total Internal Reflection)
    if (!snellMetrics.isTIR) {
      if (showDispersion && Math.abs(n1 - n2) > 0.1) {
        // RGB Chromatic Dispersion split (Red n2 - 0.018, Green n2, Violet n2 + 0.022)
        const channels = [
          { color: '#f43f5e', dn: -0.022 },
          { color: '#34d399', dn: 0.0 },
          { color: '#a855f7', dn: 0.026 },
        ];
        channels.forEach((ch) => {
          const effN2 = Math.max(1.0, n2 + (n2 > n1 ? ch.dn : -ch.dn));
          const s2 = (n1 / effN2) * Math.sin(t1);
          if (Math.abs(s2) <= 1.0) {
            const r2 = Math.asin(s2);
            ctx.strokeStyle = ch.color;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.moveTo(centerX, boundaryY);
            ctx.lineTo(
              centerX + rayLen * Math.sin(r2),
              boundaryY + rayLen * Math.cos(r2)
            );
            ctx.stroke();
          }
        });
      } else {
        const t2 = snellMetrics.theta2Rad;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(centerX, boundaryY);
        ctx.lineTo(
          centerX + rayLen * Math.sin(t2),
          boundaryY + rayLen * Math.cos(t2)
        );
        ctx.stroke();
      }
    } else {
      // Total Internal Reflection Badge on Canvas
      ctx.fillStyle = '#f43f5e';
      ctx.font = 'bold 12px JetBrains Mono, monospace';
      ctx.fillText(
        `TOTAL INTERNAL REFLECTION! (θ₁ = ${theta1Deg}° > θ_c = ${snellMetrics.criticalAngleDeg?.toFixed(
          1
        )}°)`,
        centerX - 170,
        boundaryY + 42
      );
    }

    // Hint: Critical angle cone overlay when n1 > n2
    if (showHints && snellMetrics.criticalAngleDeg !== null) {
      const tcRad = (snellMetrics.criticalAngleDeg * Math.PI) / 180;
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.65)';
      ctx.beginPath();
      ctx.moveTo(centerX, boundaryY);
      ctx.lineTo(
        centerX - rayLen * Math.sin(tcRad),
        boundaryY - rayLen * Math.cos(tcRad)
      );
      ctx.stroke();
      ctx.restore();
    }

    // Labels for Medium 1 & Medium 2
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(`MEDIUM 1 (n₁ = ${n1.toFixed(2)}) | Incident θ₁ = ${theta1Deg}°`, 14, 22);
    ctx.fillText(
      `MEDIUM 2 (n₂ = ${n2.toFixed(2)}) | ${
        snellMetrics.isTIR
          ? 'Refracted Ray = NONE (100% TIR)'
          : `Refracted θ₂ = ${snellMetrics.theta2Deg.toFixed(1)}°`
      }`,
      14,
      boundaryY + 20
    );
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(
      `Schlick Fresnel Reflectance F(θ) = ${(snellMetrics.fresnelReflectance * 100).toFixed(1)}%`,
      W - 295,
      22
    );

    // Divider between Snell Sandbox and Inverse-Square Light Falloff Bench
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, splitY);
    ctx.lineTo(W, splitY);
    ctx.stroke();

    // ========================================================================
    // 2. BOTTOM HALF: Inverse-Square Light Falloff Bench (I = I₀ / d²)
    // ========================================================================
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, splitY + 1, W, H - splitY);

    const lampX = 65;
    const lampY = splitY + 78;
    const maxMeterX = W - 60;
    const meterToScreenX = (dMeters: number) =>
      lampX + (dMeters / 8.0) * (maxMeterX - lampX);

    // Distance track 1m .. 8m
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lampX, lampY);
    ctx.lineTo(maxMeterX, lampY);
    ctx.stroke();

    for (let m = 1; m <= 8; m++) {
      const mx = meterToScreenX(m);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(mx - 1, lampY - 6, 2, 12);
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillText(`${m}m`, mx - 8, lampY + 22);
    }

    const subjX = meterToScreenX(lightDistM);

    // Light cone from Studio Key Light to Subject Card
    const alphaCone = Math.min(0.65, Math.max(0.06, 1 / (lightDistM * lightDistM)));
    const grad = ctx.createLinearGradient(lampX, lampY, subjX, lampY);
    grad.addColorStop(0, 'rgba(253, 224, 71, 0.75)');
    grad.addColorStop(1, `rgba(253, 224, 71, ${alphaCone.toFixed(2)})`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(lampX, lampY);
    ctx.lineTo(subjX, lampY - 34);
    ctx.lineTo(subjX, lampY + 34);
    ctx.closePath();
    ctx.fill();

    // Key Light Emitter Icon
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(lampX, lampY, 10, 0, Math.PI * 2);
    ctx.fill();

    // Illuminated Subject Card at d = lightDistM
    const cardBrightness = Math.round(
      Math.min(255, Math.max(22, 255 / (lightDistM * lightDistM * 0.45)))
    );
    ctx.fillStyle = `rgb(${cardBrightness}, ${cardBrightness}, ${Math.round(
      cardBrightness * 0.92
    )})`;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.fillRect(subjX - 6, lampY - 34, 12, 68);
    ctx.strokeRect(subjX - 6, lampY - 34, 12, 68);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(
      `INVERSE-SQUARE LAW I(d) = I₀ / d² | Distance d = ${lightDistM.toFixed(
        2
      )} m → Intensity = ${snellMetrics.relIntensityPct.toFixed(
        1
      )}% (-${snellMetrics.fStopsLost.toFixed(2)} f-stops)`,
      16,
      splitY + 22
    );
  }, [activeTab, n1, n2, theta1Deg, showDispersion, lightDistM, snellMetrics, showHints]);

  // ==========================================================================
  // CANVAS 2: Thin Lens Principal Ray Diagram & Bokeh Blur Disc Comparison
  // ==========================================================================
  const lensCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = lensCanvasRef.current;
    if (!canvas || activeTab !== 'thin_lens_dof') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, W, H);

    const benchW = Math.floor(W * 0.68);
    const axisY = H * 0.52;
    const lensX = benchW * 0.46;
    const pxPerCm = 14; // 1 cm = 14 px; benchF = 5 cm = 70 px

    // Optical Axis
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(12, axisY);
    ctx.lineTo(benchW - 12, axisY);
    ctx.stroke();

    // Convex Thin Lens at lensX
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(lensX, axisY, 10, 95, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Focal Points F and 2F on both sides
    const fPx = cameraDofMetrics.benchF * pxPerCm;
    [
      { x: lensX - fPx, label: 'F' },
      { x: lensX - 2 * fPx, label: '2F' },
      { x: lensX + fPx, label: "F'" },
      { x: lensX + 2 * fPx, label: "2F'" },
    ].forEach((fp) => {
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(fp.x, axisY, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = 'bold 10px JetBrains Mono, monospace';
      ctx.fillText(fp.label, fp.x - 6, axisY + 16);
    });

    // Object Arrow at d_o (left of lens)
    const objX = lensX - opticalBenchDoCm * pxPerCm;
    const objH = 58;
    const objTopY = axisY - objH;

    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(objX, axisY);
    ctx.lineTo(objX, objTopY);
    ctx.stroke();

    // Real Inverted Image Arrow at d_i (right of lens when d_o > f)
    const diCm = cameraDofMetrics.benchDi;
    const imgX = lensX + diCm * pxPerCm;
    const imgH = objH * cameraDofMetrics.benchMag; // negative = inverted
    const imgTipY = axisY - imgH;

    if (opticalBenchDoCm > cameraDofMetrics.benchF + 0.3 && imgX < benchW + 120) {
      // 3 Principal Thin-Lens Rays:
      // Ray 1: Parallel to axis -> Refracts through far focal point F'
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(objX, objTopY);
      ctx.lineTo(lensX, objTopY);
      ctx.lineTo(imgX, imgTipY);
      ctx.stroke();

      // Ray 2: Straight through optical center (lensX, axisY) undeviated
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(objX, objTopY);
      ctx.lineTo(imgX, imgTipY);
      ctx.stroke();

      // Ray 3: Through near focal point F -> Refracts parallel to axis
      ctx.strokeStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(objX, objTopY);
      ctx.lineTo(lensX, imgTipY);
      ctx.lineTo(imgX, imgTipY);
      ctx.stroke();

      // Image Arrow + Sensor Plane
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(imgX, axisY);
      ctx.lineTo(imgX, imgTipY);
      ctx.stroke();

      if (showHints) {
        ctx.save();
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
        ctx.beginPath();
        ctx.moveTo(imgX, 25);
        ctx.lineTo(imgX, H - 25);
        ctx.stroke();
        ctx.restore();
      }
    }

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(
      `THIN LENS RAY BENCH (1/f = 1/dₒ + 1/dᵢ): dₒ = ${opticalBenchDoCm.toFixed(
        1
      )} cm, f = 5.0 cm → dᵢ = ${diCm.toFixed(2)} cm (M = ${cameraDofMetrics.benchMag.toFixed(2)}×)`,
      14,
      20
    );

    // Divider between Ray Bench and Bokeh Circle of Confusion Preview
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(benchW, 0);
    ctx.lineTo(benchW, H);
    ctx.stroke();

    // Right Panel: Live Bokeh Blur Disc Visualizer (Foreground vs. Subject vs. Background)
    const bokehCenterX = benchW + (W - benchW) / 2;
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(
      `BOKEH BLUR DISCS (${focalLengthMm}mm f/${fStopN})`,
      benchW + 18,
      22
    );

    const discs = [
      {
        label: 'Foreground (1.1m)',
        cocMm: cameraDofMetrics.fgCoCMm,
        y: 88,
        color: 'rgba(251, 191, 36, 0.35)',
        border: '#fbbf24',
      },
      {
        label: `In-Focus (${subjectDistM.toFixed(1)}m)`,
        cocMm: 0.01,
        y: 175,
        color: 'rgba(52, 211, 153, 0.85)',
        border: '#34d399',
      },
      {
        label: 'Background (8.0m)',
        cocMm: cameraDofMetrics.bgCoCMm,
        y: 265,
        color: 'rgba(56, 189, 248, 0.35)',
        border: '#38bdf8',
      },
    ];

    discs.forEach((d) => {
      const radiusPx = Math.min(38, Math.max(3, d.cocMm * 48));
      ctx.fillStyle = d.color;
      ctx.strokeStyle = d.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bokehCenterX, d.y, radiusPx, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillText(
        `${d.label}: CoC = ${d.cocMm.toFixed(2)} mm`,
        benchW + 22,
        d.y + 46
      );
    });
  }, [
    activeTab,
    focalLengthMm,
    fStopN,
    subjectDistM,
    opticalBenchDoCm,
    cameraDofMetrics,
    showHints,
  ]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="text-xs font-mono text-sky-400 font-semibold">
            INTERACTIVE WORKBENCH · SNELL&apos;S LAW, FRESNEL, INVERSE-SQUARE FALLOFF & CINEMA LENSES
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            Refraction / Total Internal Reflection Sandbox & Thin-Lens Bokeh Depth-of-Field Profiler
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('snell_falloff')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              activeTab === 'snell_falloff'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Tab 1: Snell&apos;s Law, TIR, Fresnel & Inverse-Square</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('thin_lens_dof')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              activeTab === 'thin_lens_dof'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Tab 2: Thin Lens Ray Bench, Depth of Field & Bokeh</span>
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
          TAB 1: SNELL'S LAW, TIR, FRESNEL & INVERSE-SQUARE LIGHT FALLOFF
         ==================================================================== */}
      {activeTab === 'snell_falloff' && (
        <div className="space-y-5">
          {/* Material Interface Presets */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/70 p-3.5 rounded-xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-mono text-slate-400 mr-1">OPTICAL INTERFACE:</span>
              {[
                { label: 'Air (1.00) → Water (1.33)', a: 1.0, b: 1.33, angle: 45 },
                { label: 'Air (1.00) → Crown Glass (1.52)', a: 1.0, b: 1.52, angle: 50 },
                { label: 'Glass (1.52) → Air (1.00) [TIR > 41.1°]', a: 1.52, b: 1.0, angle: 48 },
                { label: 'Diamond (2.42) → Air (1.00) [TIR > 24.4°]', a: 2.42, b: 1.0, angle: 30 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setN1(p.a);
                    setN2(p.b);
                    setTheta1Deg(p.angle);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    Math.abs(n1 - p.a) < 0.02 && Math.abs(n2 - p.b) < 0.02
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-mono text-purple-300 cursor-pointer">
              <input
                type="checkbox"
                checked={showDispersion}
                onChange={(e) => setShowDispersion(e.target.checked)}
                className="rounded accent-purple-400"
              />
              <span>RGB Chromatic Dispersion Split</span>
            </label>
          </div>

          {/* Sliders for Incident Angle theta1, Refractive Indices n1/n2, and Light Distance d */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-slate-900/50 p-4 rounded-xl border border-slate-800 text-xs font-mono">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-amber-400">Incident Angle θ₁</span>
                <span className="text-slate-100">{theta1Deg}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={88}
                step={1}
                value={theta1Deg}
                onChange={(e) => setTheta1Deg(parseInt(e.target.value, 10))}
                className="w-full accent-amber-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-sky-400">Medium 1 Index n₁</span>
                <span className="text-slate-100">{n1.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={2.45}
                step={0.02}
                value={n1}
                onChange={(e) => setN1(parseFloat(e.target.value))}
                className="w-full accent-sky-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-emerald-400">Medium 2 Index n₂</span>
                <span className="text-slate-100">{n2.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={2.45}
                step={0.02}
                value={n2}
                onChange={(e) => setN2(parseFloat(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-yellow-300">Key Light Distance d</span>
                <span className="text-slate-100">{lightDistM.toFixed(2)} m</span>
              </div>
              <input
                type="range"
                min={1.0}
                max={8.0}
                step={0.25}
                value={lightDistM}
                onChange={(e) => setLightDistM(parseFloat(e.target.value))}
                className="w-full accent-yellow-400"
              />
            </div>
          </div>

          <canvas
            ref={snellCanvasRef}
            width={760}
            height={360}
            className="w-full rounded-xl border border-slate-800 bg-slate-950"
          />
        </div>
      )}

      {/* ====================================================================
          TAB 2: THIN LENS RAY BENCH, DEPTH OF FIELD & BOKEH SIMULATOR
         ==================================================================== */}
      {activeTab === 'thin_lens_dof' && (
        <div className="space-y-5">
          {/* Focal Length & Aperture f-Stop Quick Selectors */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-900/70 p-4 rounded-xl border border-slate-800">
            <div className="lg:col-span-6 space-y-2">
              <div className="text-xs font-mono text-sky-400 font-semibold">
                1. CINEMA PRIME FOCAL LENGTH f (36mm Full-Frame Sensor):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[24, 35, 50, 85, 135].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFocalLengthMm(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                      focalLengthMm === f
                        ? 'bg-sky-500 text-slate-950 font-bold border-sky-400'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {f}mm
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 space-y-2">
              <div className="text-xs font-mono text-emerald-400 font-semibold">
                2. APERTURE f-STOP N = f / D (Each √2 Step Halves Light):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[1.4, 1.8, 2.0, 2.8, 4.0, 5.6, 8.0, 16.0].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setFStopN(n)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                      fStopN === n
                        ? 'bg-emerald-500 text-slate-950 font-bold border-emerald-400'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    f/{n}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sliders for Optical Bench Object Distance d_o and Cinema Subject Focus Distance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-900/50 p-4 rounded-xl border border-slate-800 text-xs font-mono">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-emerald-400">
                  Optical Bench Object Distance dₒ (f = 5.0 cm)
                </span>
                <span className="text-slate-100">{opticalBenchDoCm.toFixed(1)} cm</span>
              </div>
              <input
                type="range"
                min={6.5}
                max={20.0}
                step={0.5}
                value={opticalBenchDoCm}
                onChange={(e) => setOpticalBenchDoCm(parseFloat(e.target.value))}
                className="w-full accent-emerald-400"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-amber-400">
                  Cinema Camera Subject Focus Distance dₒ
                </span>
                <span className="text-slate-100">{subjectDistM.toFixed(2)} m</span>
              </div>
              <input
                type="range"
                min={1.2}
                max={10.0}
                step={0.1}
                value={subjectDistM}
                onChange={(e) => setSubjectDistM(parseFloat(e.target.value))}
                className="w-full accent-amber-400"
              />
            </div>
          </div>

          <canvas
            ref={lensCanvasRef}
            width={760}
            height={340}
            className="w-full rounded-xl border border-slate-800 bg-slate-950"
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Horizontal FOV (36mm Sensor)</div>
              <div className="text-sm font-bold text-sky-400">
                {cameraDofMetrics.fovDeg.toFixed(1)}°
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Entrance Pupil Diameter D = f/N</div>
              <div className="text-sm font-bold text-emerald-400">
                {cameraDofMetrics.apertureDiameterMm.toFixed(2)} mm
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Hyperfocal Distance H</div>
              <div className="text-sm font-bold text-amber-300">
                {cameraDofMetrics.hyperfocalM.toFixed(2)} m
              </div>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <div className="text-slate-400">Sharp Focus Range [Near .. Far]</div>
              <div className="text-sm font-bold text-purple-300">
                {cameraDofMetrics.nearLimitM.toFixed(2)}m ..{' '}
                {Number.isFinite(cameraDofMetrics.farLimitM)
                  ? `${cameraDofMetrics.farLimitM.toFixed(2)}m`
                  : '∞'}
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
            <span>CHAPTER 27 OPTICS, SNELL&apos;S LAW & THIN-LENS CAMERA CHEAT SHEET</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-200">
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-amber-300">
                1. Snell&apos;s Law & TIR Critical Angle
              </div>
              <MathBlock latex="n_1\sin\theta_1 = n_2\sin\theta_2, \quad \theta_c = \arcsin\left(\frac{n_2}{n_1}\right)" />
              <p className="text-slate-300">
                When light travels from a denser medium (n₁ &gt; n₂) at θ₁ &gt; θ_c, refraction is
                impossible and 100% of the ray undergoes Total Internal Reflection.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-sky-300">
                2. Inverse-Square Law & Exposure Stops
              </div>
              <MathBlock latex="I(d) = \frac{I_0}{d^2}, \quad \Delta\text{Stops} = -\log_2\left(\frac{d_2^2}{d_1^2}\right)" />
              <p className="text-slate-300">
                Doubling light distance drops intensity to 1/4 (-2 f-stops); each √2 f-stop step
                (f/1.4 → f/2 → f/2.8 → f/4) halves aperture area.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-emerald-300">
                3. Thin Lens, FOV & Hyperfocal Distance
              </div>
              <MathBlock latex="\frac{1}{f} = \frac{1}{d_o} + \frac{1}{d_i}, \quad H = \frac{f^2}{N \cdot c} + f" />
              <p className="text-slate-300">
                Focusing at the Hyperfocal Distance H keeps everything from H/2 out to infinity
                within acceptable sharpness (CoC ≤ c).
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
