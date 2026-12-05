import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  HelpCircle,
  Sliders,
  Layers,
  Eye,
  Sparkles,
  Grid,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface SvdColorKernelLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

interface Matrix2x2 {
  a: number;
  b: number;
  c: number;
  d: number;
}

interface Svd2x2Result {
  U: [[number, number], [number, number]];
  sigma1: number;
  sigma2: number;
  V: [[number, number], [number, number]]; // Columns are v1, v2; V^T has rows v1^T, v2^T
  lambda1_ATA: number;
  lambda2_ATA: number;
  detA: number;
  isSymmetric: boolean;
  pdClass: 'Positive Definite (Bowl)' | 'Positive Semidefinite (Trough)' | 'Indefinite (Saddle)' | 'Negative Definite (Inverted Bowl)' | 'Non-Symmetric';
}

function compute2x2SVD(m: Matrix2x2): Svd2x2Result {
  const { a, b, c, d } = m;
  // A^T A = [[a^2 + c^2, ab + cd], [ab + cd, b^2 + d^2]]
  const p = a * a + c * c;
  const q = a * b + c * d;
  const r = b * b + d * d;

  const trace = p + r;
  const diff = p - r;
  const disc = Math.sqrt(Math.max(0, diff * diff + 4 * q * q));
  const lambda1 = Math.max(0, (trace + disc) / 2);
  const lambda2 = Math.max(0, (trace - disc) / 2);

  const sigma1 = Math.sqrt(lambda1);
  const sigma2 = Math.sqrt(lambda2);

  // Eigenvector v1 of A^T A for lambda1
  let v1x = 1;
  let v1y = 0;
  if (Math.abs(q) > 1e-8) {
    v1x = lambda1 - r;
    v1y = q;
    const len = Math.hypot(v1x, v1y) || 1;
    v1x /= len;
    v1y /= len;
  } else if (p < r) {
    v1x = 0;
    v1y = 1;
  }
  // v2 orthogonal to v1 (right-handed so V is pure rotation)
  const v2x = -v1y;
  const v2y = v1x;

  // Compute u1 = A v1 / sigma1
  let u1x = 1;
  let u1y = 0;
  if (sigma1 > 1e-7) {
    u1x = (a * v1x + b * v1y) / sigma1;
    u1y = (c * v1x + d * v1y) / sigma1;
    const l1 = Math.hypot(u1x, u1y) || 1;
    u1x /= l1;
    u1y /= l1;
  }

  let u2x = -u1y;
  let u2y = u1x;
  if (sigma2 > 1e-7) {
    u2x = (a * v2x + b * v2y) / sigma2;
    u2y = (c * v2x + d * v2y) / sigma2;
    const l2 = Math.hypot(u2x, u2y) || 1;
    u2x /= l2;
    u2y /= l2;
  }

  const detA = a * d - b * c;
  const isSymmetric = Math.abs(b - c) < 1e-6;

  // Symmetric matrix classification via eigenvalues of symmetric part S = (A + A^T)/2
  const symB = (b + c) / 2;
  const symTr = a + d;
  const symDet = a * d - symB * symB;
  let pdClass: Svd2x2Result['pdClass'] = 'Non-Symmetric';
  if (isSymmetric) {
    if (a > 1e-6 && symDet > 1e-6) {
      pdClass = 'Positive Definite (Bowl)';
    } else if (a < -1e-6 && symDet > 1e-6) {
      pdClass = 'Negative Definite (Inverted Bowl)';
    } else if (Math.abs(symDet) <= 1e-6 && symTr >= 0) {
      pdClass = 'Positive Semidefinite (Trough)';
    } else {
      pdClass = 'Indefinite (Saddle)';
    }
  }

  return {
    U: [
      [u1x, u2x],
      [u1y, u2y],
    ],
    sigma1,
    sigma2,
    V: [
      [v1x, v2x],
      [v1y, v2y],
    ],
    lambda1_ATA: lambda1,
    lambda2_ATA: lambda2,
    detA,
    isSymmetric,
    pdClass,
  };
}

// Built-in 16x16 grayscale geometric icon with rich singular spectrum for Rank-k compression demo
function build16x16IconAndSVD() {
  const N = 16;
  const img: number[][] = [];
  for (let r = 0; r < N; r++) {
    const row: number[] = [];
    for (let c = 0; c < N; c++) {
      // Combine concentric frame, diagonal gradient, and circular highlight so 8 singular modes exist
      const cx = (c - 7.5) / 7.5;
      const cy = (r - 7.5) / 7.5;
      const rad = Math.hypot(cx, cy);
      const ring = Math.exp(-Math.pow((rad - 0.62) * 4.2, 2)) * 180;
      const cross = (r === 7 || r === 8 || c === 7 || c === 8 ? 55 : 0);
      const diag = ((r + c) / 30) * 35;
      const corner = (r < 4 && c < 4) || (r > 11 && c > 11) ? 45 : 0;
      const val = Math.min(255, Math.max(0, Math.round(20 + ring + cross + diag + corner)));
      row.push(val);
    }
    img.push(row);
  }

  // Jacobi / deflated power iteration on A^T A to extract top 8 singular triplets (sigma_i, u_i, v_i)
  const residual = img.map((r) => [...r]);
  const modes: { sigma: number; u: number[]; v: number[] }[] = [];

  for (let mode = 0; mode < 8; mode++) {
    let v = Array.from({ length: N }, (_, idx) => Math.cos((idx + 1) * (mode + 1) * 0.7) + 0.5);
    let normV = Math.hypot(...v) || 1;
    v = v.map((x) => x / normV);

    for (let iter = 0; iter < 40; iter++) {
      // u_raw = R * v
      const uRaw = Array(N).fill(0);
      for (let r = 0; r < N; r++) {
        let sum = 0;
        for (let c = 0; c < N; c++) sum += residual[r][c] * v[c];
        uRaw[r] = sum;
      }
      // v_raw = R^T * uRaw
      const vRaw = Array(N).fill(0);
      for (let c = 0; c < N; c++) {
        let sum = 0;
        for (let r = 0; r < N; r++) sum += residual[r][c] * uRaw[r];
        vRaw[c] = sum;
      }
      const nv = Math.hypot(...vRaw) || 1;
      v = vRaw.map((x) => x / nv);
    }

    const uVec = Array(N).fill(0);
    for (let r = 0; r < N; r++) {
      let sum = 0;
      for (let c = 0; c < N; c++) sum += residual[r][c] * v[c];
      uVec[r] = sum;
    }
    const sigma = Math.hypot(...uVec);
    const u = sigma > 1e-8 ? uVec.map((x) => x / sigma) : Array(N).fill(0);

    // Deflate residual: R <- R - sigma * u * v^T
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        residual[r][c] -= sigma * u[r] * v[c];
      }
    }

    modes.push({ sigma, u, v });
  }

  let totalFrobeniusSq = 0;
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      totalFrobeniusSq += img[r][c] * img[r][c];
    }
  }

  return { original: img, modes, totalFrobeniusSq };
}

export const SvdColorKernelLab: React.FC<SvdColorKernelLabProps> = ({
  onStateChange,
  externalHintToggle = false,
}) => {
  const [activeTab, setActiveTab] = useState<'svd_pd' | 'color_kernel'>('svd_pd');
  const [showHints, setShowHints] = useState<boolean>(externalHintToggle);

  useEffect(() => {
    if (externalHintToggle) setShowHints(true);
  }, [externalHintToggle]);

  // ==========================================================================
  // TAB 1 STATE: 2D SVD Geometric Stepper, Positive Definite Bowl & Rank-k
  // ==========================================================================
  const [matA, setMatA] = useState<Matrix2x2>({ a: 2, b: 1, c: 1, d: 2 });
  const [svdStage, setSvdStage] = useState<number>(3); // 0..3 continuous
  const [isPlayingSvd, setIsPlayingSvd] = useState<boolean>(false);
  const [rankK, setRankK] = useState<number>(3);

  const svdResult = useMemo(() => compute2x2SVD(matA), [matA]);
  const iconSvd = useMemo(() => build16x16IconAndSVD(), []);

  // Reconstruct 16x16 image from top-k singular modes
  const rankKReconstruction = useMemo(() => {
    const N = 16;
    const recon: number[][] = Array.from({ length: N }, () => Array(N).fill(0));
    let retainedEnergySq = 0;

    for (let i = 0; i < rankK; i++) {
      const m = iconSvd.modes[i];
      if (!m) continue;
      retainedEnergySq += m.sigma * m.sigma;
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          recon[r][c] += m.sigma * m.u[r] * m.v[c];
        }
      }
    }

    const totalModeEnergy = iconSvd.modes.reduce((acc, m) => acc + m.sigma * m.sigma, 0) || 1;
    const energyPct = Math.min(100, (retainedEnergySq / totalModeEnergy) * 100);
    // For a 16x16 image (256 floats), storing k modes in compact rank-k factor form or for a reference 512x512 frame:
    // Show both 16x16 and reference 1080p / 256x256 ratio, plus exact parameter count k*(16+16+1) vs 256
    const rawParams = 256;
    const rankKParams = rankK * (16 + 16 + 1);
    const storageSaved16 = Math.max(0, Math.round((1 - rankKParams / rawParams) * 100));

    return { recon, energyPct, rankKParams, rawParams, storageSaved16 };
  }, [iconSvd, rankK]);

  // Animation loop for SVD 3-stage scrubber
  useEffect(() => {
    if (!isPlayingSvd) return;
    let rafId: number;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setSvdStage((prev) => {
        const next = prev + dt * 0.75;
        if (next >= 3) {
          setIsPlayingSvd(false);
          return 3;
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isPlayingSvd]);

  // ==========================================================================
  // TAB 2 STATE: DaVinci 3x3 Color Matrix & 3x3 Spatial Convolution Kernel
  // ==========================================================================
  const [pipelineMode, setPipelineMode] = useState<'color_matrix' | 'convolution'>('color_matrix');
  const [colorMatrix, setColorMatrix] = useState<number[][]>([
    [1.15, -0.1, -0.05],
    [-0.05, 1.0, 0.05],
    [-0.15, 0.15, 1.15],
  ]);
  const [convKernel, setConvKernel] = useState<number[][]>([
    [0, -1, 0],
    [-1, 5, -1],
    [0, -1, 0],
  ]);
  const [probePos, setProbePos] = useState<{ x: number; y: number }>({ x: 16, y: 12 });
  const [hoverRgb, setHoverRgb] = useState<{
    x: number;
    y: number;
    inR: number;
    inG: number;
    inB: number;
    outR: number;
    outG: number;
    outB: number;
  } | null>(null);

  // Built-in 32x24 procedural color test image (sky, sun, foliage, skin-tone chart, crisp geometric edge)
  const testImage32x24 = useMemo(() => {
    const W = 32;
    const H = 24;
    const pixels: { r: number; g: number; b: number; luma: number }[][] = [];
    for (let y = 0; y < H; y++) {
      const row: { r: number; g: number; b: number; luma: number }[] = [];
      for (let x = 0; x < W; x++) {
        let r = 40;
        let g = 75;
        let b = 155;

        // Sun disc around (9, 7)
        const dSun = Math.hypot(x - 9, y - 7);
        if (dSun < 4.5) {
          r = 250;
          g = 205;
          b = 70;
        } else if (y > 14) {
          // Foreground terrain & foliage
          r = 50 + ((x * 3) % 40);
          g = 150 + ((y * 5) % 45);
          b = 65;
        }

        // Sharp architectural pillar x in [19..24], y in [5..19] for crisp edge-detection
        if (x >= 19 && x <= 24 && y >= 5 && y <= 19) {
          r = 225;
          g = 110;
          b = 85;
        }

        // Color checker patches on right edge x >= 27
        if (x >= 27) {
          if (y < 8) {
            r = 230;
            g = 50;
            b = 50;
          } else if (y < 16) {
            r = 45;
            g = 210;
            b = 90;
          } else {
            r = 55;
            g = 115;
            b = 240;
          }
        }

        const luma = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
        row.push({ r, g, b, luma });
      }
      pixels.push(row);
    }
    return { W, H, pixels };
  }, []);

  // Report state changes to AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'svd_pd') {
      onStateChange(
        `SVD & Positive Definite Lab: A=[${matA.a},${matA.b};${matA.c},${matA.d}], sigma1=${svdResult.sigma1.toFixed(
          2
        )}, sigma2=${svdResult.sigma2.toFixed(2)}, class=${svdResult.pdClass}, Rank-k=${rankK} (${rankKReconstruction.energyPct.toFixed(
          1
        )}% energy)`
      );
    } else {
      const kSum = convKernel.flat().reduce((a, b) => a + b, 0);
      onStateChange(
        `Color Matrix & Convolution Kernel Lab: mode=${pipelineMode}, kernelWeightSum=${kSum.toFixed(
          2
        )}, probe=(${probePos.x},${probePos.y})`
      );
    }
  }, [activeTab, matA, svdResult, rankK, rankKReconstruction, pipelineMode, convKernel, probePos, onStateChange]);

  // ==========================================================================
  // CANVAS 1A: 2D SVD 3-Stage Geometric Transformation Canvas
  // ==========================================================================
  const svdCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = svdCanvasRef.current;
    if (!canvas || activeTab !== 'svd_pd') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const scale = 54;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, W, H);

    // Coordinate grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * scale, 0);
      ctx.lineTo(cx + i * scale, H);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, cy + i * scale);
      ctx.lineTo(W, cy + i * scale);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(W, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, H);
    ctx.stroke();

    // Interpolate matrix M(t) across SVD stages t in [0, 3]:
    // Stage 0 -> 1: I -> V^T
    // Stage 1 -> 2: V^T -> Sigma * V^T
    // Stage 2 -> 3: Sigma * V^T -> U * Sigma * V^T = A
    const v1x = svdResult.V[0][0];
    const v1y = svdResult.V[1][0];
    const v2x = svdResult.V[0][1];
    const v2y = svdResult.V[1][1];

    const u1x = svdResult.U[0][0];
    const u1y = svdResult.U[1][0];
    const u2x = svdResult.U[0][1];
    const u2y = svdResult.U[1][1];

    const transformPoint = (x: number, y: number, stage: number): [number, number] => {
      // Stage 1 target: V^T * [x, y] = [v1 . x_vec, v2 . x_vec]
      const vtX = v1x * x + v1y * y;
      const vtY = v2x * x + v2y * y;
      if (stage <= 1) {
        const t = stage;
        return [(1 - t) * x + t * vtX, (1 - t) * y + t * vtY];
      }

      // Stage 2 target: Sigma * V^T * [x, y]
      const sigX = svdResult.sigma1 * vtX;
      const sigY = svdResult.sigma2 * vtY;
      if (stage <= 2) {
        const t = stage - 1;
        return [(1 - t) * vtX + t * sigX, (1 - t) * vtY + t * sigY];
      }

      // Stage 3 target: U * Sigma * V^T * [x, y]
      const finalX = u1x * sigX + u2x * sigY;
      const finalY = u1y * sigX + u2y * sigY;
      const t = stage - 2;
      return [(1 - t) * sigX + t * finalX, (1 - t) * sigY + t * finalY];
    };

    // Draw reference unit circle (dashed slate)
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(cx, cy, scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Draw transformed unit circle (ellipse at current stage)
    ctx.strokeStyle = '#38bdf8';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    const steps = 96;
    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * Math.PI * 2;
      const [tx, ty] = transformPoint(Math.cos(theta), Math.sin(theta), svdStage);
      const px = cx + tx * scale;
      const py = cy - ty * scale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Helper to draw vector arrow
    const drawArrow = (x: number, y: number, color: string, label: string) => {
      const px = cx + x * scale;
      const py = cy - y * scale;
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(px, py);
      ctx.stroke();

      const angle = Math.atan2(cy - py, px - cx);
      const headLen = 8;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(
        px - headLen * Math.cos(angle - Math.PI / 6),
        py + headLen * Math.sin(angle - Math.PI / 6)
      );
      ctx.lineTo(
        px - headLen * Math.cos(angle + Math.PI / 6),
        py + headLen * Math.sin(angle + Math.PI / 6)
      );
      ctx.closePath();
      ctx.fill();

      ctx.font = 'bold 11px JetBrains Mono, monospace';
      ctx.fillText(label, px + 6, py - 6);
    };

    // Draw transformed right singular vectors v1 (emerald) and v2 (amber)
    const [tv1x, tv1y] = transformPoint(v1x, v1y, svdStage);
    const [tv2x, tv2y] = transformPoint(v2x, v2y, svdStage);

    drawArrow(
      tv1x,
      tv1y,
      '#34d399',
      svdStage >= 2.5
        ? `σ₁u₁ (σ₁=${svdResult.sigma1.toFixed(2)})`
        : `v₁ → (${tv1x.toFixed(2)}, ${tv1y.toFixed(2)})`
    );
    drawArrow(
      tv2x,
      tv2y,
      '#fbbf24',
      svdStage >= 2.5
        ? `σ₂u₂ (σ₂=${svdResult.sigma2.toFixed(2)})`
        : `v₂ → (${tv2x.toFixed(2)}, ${tv2y.toFixed(2)})`
    );

    if (showHints) {
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '11px JetBrains Mono, monospace';
      ctx.fillText(
        `Semi-axes: σ₁ = ${svdResult.sigma1.toFixed(3)}, σ₂ = ${svdResult.sigma2.toFixed(3)} | Area scale = σ₁·σ₂ = ${(
          svdResult.sigma1 * svdResult.sigma2
        ).toFixed(2)}`,
        12,
        20
      );
    }
  }, [activeTab, matA, svdResult, svdStage, showHints]);

  // ==========================================================================
  // CANVAS 1B: Positive Definite Quadratic Energy Bowl f(x, y) = x^T A x
  // ==========================================================================
  const pdCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = pdCanvasRef.current;
    if (!canvas || activeTab !== 'svd_pd') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const range = 2.5; // x, y in [-2.5, 2.5]

    const imgData = ctx.createImageData(W, H);
    const data = imgData.data;

    for (let py = 0; py < H; py++) {
      const y = ((cy - py) / (H / 2)) * range;
      for (let px = 0; px < W; px++) {
        const x = ((px - cx) / (W / 2)) * range;
        // Quadratic energy E(x, y) = a x^2 + (b + c) x y + d y^2
        const energy = matA.a * x * x + (matA.b + matA.c) * x * y + matA.d * y * y;

        // Contour line bands
        const contourMod = Math.abs((energy * 1.5) % 1);
        const isContourLine = contourMod < 0.08 || contourMod > 0.92;

        let r = 10;
        let g = 20;
        let b = 38;

        if (energy >= 0) {
          const intensity = Math.min(1, energy / 14);
          r = Math.round(12 + intensity * 20);
          g = Math.round(35 + intensity * 165);
          b = Math.round(60 + intensity * 175);
        } else {
          const intensity = Math.min(1, -energy / 14);
          r = Math.round(65 + intensity * 175);
          g = Math.round(20 + intensity * 35);
          b = Math.round(45 + intensity * 75);
        }

        if (isContourLine) {
          r = Math.min(255, r + 55);
          g = Math.min(255, g + 55);
          b = Math.min(255, b + 55);
        }

        const idx = (py * W + px) * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);

    // Axes overlay
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(W, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, H);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText(`f(x,y) = ${matA.a}x² + ${matA.b + matA.c}xy + ${matA.d}y²`, 10, 18);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Cyan = f(x)>0 | Rose = f(x)<0', 10, H - 10);
  }, [activeTab, matA]);

  // ==========================================================================
  // CANVAS 2: DaVinci Color Matrix & 3x3 Convolution Kernel Preview Canvas
  // ==========================================================================
  const imageCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const processedImage32x24 = useMemo(() => {
    const { W, H, pixels } = testImage32x24;
    const out: { r: number; g: number; b: number }[][] = [];

    for (let y = 0; y < H; y++) {
      const row: { r: number; g: number; b: number }[] = [];
      for (let x = 0; x < W; x++) {
        if (pipelineMode === 'color_matrix') {
          const p = pixels[y][x];
          const nr =
            colorMatrix[0][0] * p.r + colorMatrix[0][1] * p.g + colorMatrix[0][2] * p.b;
          const ng =
            colorMatrix[1][0] * p.r + colorMatrix[1][1] * p.g + colorMatrix[1][2] * p.b;
          const nb =
            colorMatrix[2][0] * p.r + colorMatrix[2][1] * p.g + colorMatrix[2][2] * p.b;
          row.push({
            r: Math.min(255, Math.max(0, Math.round(nr))),
            g: Math.min(255, Math.max(0, Math.round(ng))),
            b: Math.min(255, Math.max(0, Math.round(nb))),
          });
        } else {
          // 3x3 spatial convolution on RGB channels
          let sumR = 0;
          let sumG = 0;
          let sumB = 0;
          for (let ky = -1; ky <= 1; ky++) {
            const sy = Math.min(H - 1, Math.max(0, y + ky));
            for (let kx = -1; kx <= 1; kx++) {
              const sx = Math.min(W - 1, Math.max(0, x + kx));
              const weight = convKernel[ky + 1][kx + 1];
              const p = pixels[sy][sx];
              sumR += weight * p.r;
              sumG += weight * p.g;
              sumB += weight * p.b;
            }
          }
          row.push({
            r: Math.min(255, Math.max(0, Math.round(sumR))),
            g: Math.min(255, Math.max(0, Math.round(sumG))),
            b: Math.min(255, Math.max(0, Math.round(sumB))),
          });
        }
      }
      out.push(row);
    }
    return out;
  }, [testImage32x24, pipelineMode, colorMatrix, convKernel]);

  useEffect(() => {
    const canvas = imageCanvasRef.current;
    if (!canvas || activeTab !== 'color_kernel') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { W, H, pixels } = testImage32x24;
    const cellSize = 11;
    const offsetOrigX = 12;
    const offsetOutX = offsetOrigX + W * cellSize + 24;
    const offsetY = 26;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Titles
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 11px JetBrains Mono, monospace';
    ctx.fillText('INPUT FRAME P(x,y) [32×24 RGB]', offsetOrigX, 16);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(
      pipelineMode === 'color_matrix'
        ? "OUTPUT FRAME P'(x,y) = M_3×3 · [R,G,B]ᵀ"
        : "OUTPUT FRAME (K * P)(x,y) [3×3 CONVOLUTION]",
      offsetOutX,
      16
    );

    // Draw original and processed frames
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const inp = pixels[y][x];
        ctx.fillStyle = `rgb(${inp.r},${inp.g},${inp.b})`;
        ctx.fillRect(offsetOrigX + x * cellSize, offsetY + y * cellSize, cellSize, cellSize);

        const outp = processedImage32x24[y][x];
        ctx.fillStyle = `rgb(${outp.r},${outp.g},${outp.b})`;
        ctx.fillRect(offsetOutX + x * cellSize, offsetY + y * cellSize, cellSize, cellSize);
      }
    }

    // Highlight 3x3 probe neighborhood on both frames
    const px = probePos.x;
    const py = probePos.y;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(
      offsetOrigX + (px - 1) * cellSize,
      offsetY + (py - 1) * cellSize,
      cellSize * 3,
      cellSize * 3
    );
    ctx.strokeStyle = '#34d399';
    ctx.strokeRect(
      offsetOutX + px * cellSize,
      offsetY + py * cellSize,
      cellSize,
      cellSize
    );
  }, [activeTab, testImage32x24, processedImage32x24, pipelineMode, probePos]);

  const handleImageCanvasMouse = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = imageCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    const { W, H, pixels } = testImage32x24;
    const cellSize = 11;
    const offsetOrigX = 12;
    const offsetOutX = offsetOrigX + W * cellSize + 24;
    const offsetY = 26;

    let gx = -1;
    let gy = -1;
    if (mx >= offsetOrigX && mx < offsetOrigX + W * cellSize) {
      gx = Math.floor((mx - offsetOrigX) / cellSize);
    } else if (mx >= offsetOutX && mx < offsetOutX + W * cellSize) {
      gx = Math.floor((mx - offsetOutX) / cellSize);
    }
    if (my >= offsetY && my < offsetY + H * cellSize) {
      gy = Math.floor((my - offsetY) / cellSize);
    }

    if (gx >= 1 && gx < W - 1 && gy >= 1 && gy < H - 1) {
      const inp = pixels[gy][gx];
      const outp = processedImage32x24[gy][gx];
      setHoverRgb({
        x: gx,
        y: gy,
        inR: inp.r,
        inG: inp.g,
        inB: inp.b,
        outR: outp.r,
        outG: outp.g,
        outB: outp.b,
      });
      if (e.buttons === 1 || e.type === 'click') {
        setProbePos({ x: gx, y: gy });
      }
    }
  };

  const kernelSum = useMemo(
    () => convKernel.flat().reduce((acc, v) => acc + v, 0),
    [convKernel]
  );

  // 3x3 pixel patch calculation for probePos
  const probePatchDetails = useMemo(() => {
    const { pixels } = testImage32x24;
    const cells: { ky: number; kx: number; luma: number; weight: number; prod: number }[] = [];
    let totalSum = 0;
    for (let ky = -1; ky <= 1; ky++) {
      for (let kx = -1; kx <= 1; kx++) {
        const p = pixels[probePos.y + ky]?.[probePos.x + kx] || { luma: 0 };
        const w = convKernel[ky + 1][kx + 1];
        const prod = p.luma * w;
        totalSum += prod;
        cells.push({ ky, kx, luma: p.luma, weight: w, prod });
      }
    }
    return { cells, totalSum, clampedSum: Math.min(255, Math.max(0, Math.round(totalSum))) };
  }, [testImage32x24, probePos, convKernel]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Top Header & Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="text-xs font-mono text-sky-400 font-semibold">
            INTERACTIVE WORKBENCH · SVD, POSITIVE DEFINITE MATRICES, DAVINCI COLOR & 2D CONVOLUTION
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            Symmetric/PD Energy Bowl, SVD Rank-k Compression & GPU Pixel Kernels
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('svd_pd')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              activeTab === 'svd_pd'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Tab 1: 2D SVD, Positive Definite Bowl & Rank-k</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('color_kernel')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              activeTab === 'color_kernel'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Tab 2: DaVinci 3×3 Color Matrix & Convolution Kernel</span>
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
          TAB 1: 2D SVD STEPPER, POSITIVE DEFINITE BOWL & RANK-K COMPRESSION
         ==================================================================== */}
      {activeTab === 'svd_pd' && (
        <div className="space-y-6">
          {/* Matrix Presets & Editable 2x2 Inputs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-slate-900/70 p-4 rounded-xl border border-slate-800">
            <div className="lg:col-span-5 space-y-2">
              <div className="text-xs font-mono text-slate-400">
                EDIT 2×2 MATRIX A & ONE-CLICK PRESETS:
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setMatA({ a: 2, b: 1, c: 1, d: 2 });
                    setSvdStage(3);
                  }}
                  className="px-2.5 py-1.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-medium"
                >
                  Symmetric PD Bowl [2,1; 1,2]
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMatA({ a: 2, b: 2, c: -1, d: 1 });
                    setSvdStage(3);
                  }}
                  className="px-2.5 py-1.5 rounded bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-xs font-medium"
                >
                  Non-Symmetric Shear [2,2; -1,1]
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMatA({ a: 2, b: 3, c: 3, d: 1 });
                    setSvdStage(3);
                  }}
                  className="px-2.5 py-1.5 rounded bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-medium"
                >
                  Indefinite Saddle [2,3; 3,1]
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMatA({ a: 2, b: 4, c: 1, d: 2 });
                    setSvdStage(3);
                  }}
                  className="px-2.5 py-1.5 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 text-xs font-medium"
                >
                  Rank-1 Collapse (σ₂ = 0)
                </button>
              </div>
            </div>

            <div className="lg:col-span-3 flex items-center justify-center gap-2">
              <span className="text-xs font-mono text-slate-400">A =</span>
              <div className="grid grid-cols-2 gap-1.5 p-2 rounded-lg bg-slate-950 border border-slate-800">
                {(['a', 'b', 'c', 'd'] as const).map((k) => (
                  <input
                    key={k}
                    type="number"
                    step="0.5"
                    value={matA[k]}
                    onChange={(e) =>
                      setMatA((prev) => ({ ...prev, [k]: parseFloat(e.target.value) || 0 }))
                    }
                    className="w-16 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-center text-slate-100"
                  />
                ))}
              </div>
            </div>

            {/* 3-Stage SVD Geometric Scrubber */}
            <div className="lg:col-span-4 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-sky-400 font-semibold">
                  3-STAGE SVD SCRUBBER (A = U Σ Vᵀ)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (svdStage >= 2.95) setSvdStage(0);
                    setIsPlayingSvd((p) => !p);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-sky-500 text-slate-950 font-semibold text-xs"
                >
                  {isPlayingSvd ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{isPlayingSvd ? 'Pause' : 'Animate 1→2→3'}</span>
                </button>
              </div>
              <input
                type="range"
                min={0}
                max={3}
                step={0.02}
                value={svdStage}
                onChange={(e) => {
                  setIsPlayingSvd(false);
                  setSvdStage(parseFloat(e.target.value));
                }}
                className="w-full accent-sky-400"
              />
              <div className="grid grid-cols-4 gap-1 text-[10px] font-mono">
                {[
                  { s: 0, label: '0. Unit Circle' },
                  { s: 1, label: '1. Rotate Vᵀ' },
                  { s: 2, label: '2. Stretch Σ' },
                  { s: 3, label: '3. Rotate U' },
                ].map((item) => (
                  <button
                    key={item.s}
                    type="button"
                    onClick={() => {
                      setIsPlayingSvd(false);
                      setSvdStage(item.s);
                    }}
                    className={`py-1 px-1 rounded border text-center ${
                      Math.abs(svdStage - item.s) < 0.35
                        ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Dual Canvas Row: Left = SVD Geometric Stepper, Right = Positive Definite Energy Bowl */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-sky-400 font-semibold">
                  SVD GEOMETRY: A·v₁ = σ₁u₁ AND A·v₂ = σ₂u₂
                </span>
                <span className="text-xs font-mono text-slate-400">
                  Stage: {svdStage.toFixed(2)} / 3.00
                </span>
              </div>
              <canvas
                ref={svdCanvasRef}
                width={380}
                height={290}
                className="w-full rounded-lg border border-slate-800 bg-slate-950"
              />
              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <div className="text-slate-400 text-[10px]">U (Left Singular)</div>
                  <div className="text-slate-200">
                    [{svdResult.U[0][0].toFixed(2)}, {svdResult.U[0][1].toFixed(2)}]
                  </div>
                  <div className="text-slate-200">
                    [{svdResult.U[1][0].toFixed(2)}, {svdResult.U[1][1].toFixed(2)}]
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-sky-500/40">
                  <div className="text-sky-400 text-[10px]">Σ (Singular Values)</div>
                  <div className="text-emerald-300 font-bold">
                    σ₁ = {svdResult.sigma1.toFixed(3)}
                  </div>
                  <div className="text-amber-300 font-bold">
                    σ₂ = {svdResult.sigma2.toFixed(3)}
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <div className="text-slate-400 text-[10px]">Vᵀ (Right Singular)</div>
                  <div className="text-slate-200">
                    [{svdResult.V[0][0].toFixed(2)}, {svdResult.V[1][0].toFixed(2)}]
                  </div>
                  <div className="text-slate-200">
                    [{svdResult.V[0][1].toFixed(2)}, {svdResult.V[1][1].toFixed(2)}]
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Positive Definite Energy Meter & Contour Bowl */}
            <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-slate-900/50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-emerald-400 font-semibold">
                  QUADRATIC ENERGY SURFACE f(x, y) = xᵀ A x
                </span>
                <span
                  className={`text-xs font-mono px-2 py-0.5 rounded ${
                    svdResult.pdClass.includes('Positive Definite')
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : svdResult.pdClass.includes('Saddle')
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  }`}
                >
                  {svdResult.pdClass}
                </span>
              </div>
              <canvas
                ref={pdCanvasRef}
                width={380}
                height={220}
                className="w-full rounded-lg border border-slate-800 bg-slate-950"
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Symmetric A = Aᵀ?</div>
                  <div className={svdResult.isSymmetric ? 'text-emerald-400' : 'text-amber-400'}>
                    {svdResult.isSymmetric ? 'YES (b = c)' : 'NO (b ≠ c)'}
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">1st Pivot d₁ = a</div>
                  <div className={matA.a > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {matA.a.toFixed(2)} {matA.a > 0 ? '(> 0)' : '(≤ 0)'}
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">det(A) = ad - bc</div>
                  <div className={svdResult.detA > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                    {svdResult.detA.toFixed(2)} {svdResult.detA > 0 ? '(> 0)' : '(≤ 0)'}
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">AᵀA Eigenvalues</div>
                  <div className="text-sky-300">
                    λ₁={svdResult.lambda1_ATA.toFixed(1)}, λ₂={svdResult.lambda2_ATA.toFixed(1)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Rank-k Image Compression Workbench (16x16 Geometric Icon) */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-amber-400 font-semibold">
                  ECKART–YOUNG LOW-RANK APPROXIMATION · A_k = Σ (i=1..k) σᵢ uᵢ vᵢᵀ
                </div>
                <h4 className="text-sm font-bold text-slate-100">
                  Interactive Rank-k Image Compression Slider (k = {rankK} of 8 Singular Modes)
                </h4>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono">
                <span className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300">
                  Frobenius Energy Retained: {rankKReconstruction.energyPct.toFixed(2)}%
                </span>
                <span className="px-3 py-1.5 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-300">
                  1080p Equiv. Storage Saved: {((1 - (rankK * (1920 + 1080 + 1)) / (1920 * 1080)) * 100).toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-xs font-mono text-slate-300 shrink-0">Rank k = {rankK}</span>
              <input
                type="range"
                min={1}
                max={8}
                step={1}
                value={rankK}
                onChange={(e) => setRankK(parseInt(e.target.value, 10))}
                className="w-full accent-amber-400"
              />
              <span className="text-xs font-mono text-slate-400 shrink-0">k = 1..8</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              {/* Original 16x16 Icon */}
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="text-xs font-mono text-slate-400">
                  Original 16×16 Matrix A (Full Rank)
                </div>
                <div
                  className="grid gap-[1px] bg-slate-900 p-1 rounded mx-auto"
                  style={{
                    gridTemplateColumns: 'repeat(16, minmax(0, 1fr))',
                    width: '176px',
                    height: '176px',
                  }}
                >
                  {iconSvd.original.flatMap((row, rIdx) =>
                    row.map((val, cIdx) => (
                      <div
                        key={`orig-${rIdx}-${cIdx}`}
                        style={{ backgroundColor: `rgb(${val},${val},${val})` }}
                      />
                    ))
                  )}
                </div>
              </div>

              {/* Rank-k Reconstructed 16x16 Icon */}
              <div className="p-3 rounded-lg bg-slate-950 border border-sky-500/40 space-y-2">
                <div className="text-xs font-mono text-sky-400">
                  Rank-{rankK} Reconstruction A_{rankK}
                </div>
                <div
                  className="grid gap-[1px] bg-slate-900 p-1 rounded mx-auto"
                  style={{
                    gridTemplateColumns: 'repeat(16, minmax(0, 1fr))',
                    width: '176px',
                    height: '176px',
                  }}
                >
                  {rankKReconstruction.recon.flatMap((row, rIdx) =>
                    row.map((val, cIdx) => {
                      const clamped = Math.min(255, Math.max(0, Math.round(val)));
                      return (
                        <div
                          key={`rec-${rIdx}-${cIdx}`}
                          style={{ backgroundColor: `rgb(${clamped},${clamped},${clamped})` }}
                        />
                      );
                    })
                  )}
                </div>
              </div>

              {/* Singular Value Spectrum Bars */}
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                <div className="text-xs font-mono text-slate-400">
                  Singular Spectrum σ₁ ≥ σ₂ ≥ … ≥ σ₈
                </div>
                <div className="space-y-1.5">
                  {iconSvd.modes.map((m, idx) => {
                    const maxSig = iconSvd.modes[0]?.sigma || 1;
                    const widthPct = Math.max(3, (m.sigma / maxSig) * 100);
                    const active = idx < rankK;
                    return (
                      <div key={idx} className="flex items-center gap-2 text-[11px] font-mono">
                        <span className={active ? 'text-amber-300 font-bold' : 'text-slate-500'}>
                          σ_{idx + 1}
                        </span>
                        <div className="flex-1 h-2.5 rounded bg-slate-900 overflow-hidden">
                          <div
                            className={`h-full ${active ? 'bg-amber-400' : 'bg-slate-700'}`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                        <span className={active ? 'text-slate-200' : 'text-slate-600'}>
                          {m.sigma.toFixed(0)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: DAVINCI 3×3 COLOR MATRIX & 3×3 PIXEL CONVOLUTION KERNEL LAB
         ==================================================================== */}
      {activeTab === 'color_kernel' && (
        <div className="space-y-5">
          {/* Pipeline Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/70 p-3.5 rounded-xl border border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPipelineMode('color_matrix')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  pipelineMode === 'color_matrix'
                    ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                    : 'bg-slate-950 text-slate-300 border-slate-800'
                }`}
              >
                1. DaVinci 3×3 RGB Color Mixer (M · [R, G, B]ᵀ)
              </button>
              <button
                type="button"
                onClick={() => setPipelineMode('convolution')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  pipelineMode === 'convolution'
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : 'bg-slate-950 text-slate-300 border-slate-800'
                }`}
              >
                2. 2D Spatial Convolution Kernel (3×3 Filter K * P)
              </button>
            </div>

            {hoverRgb && (
              <div className="text-xs font-mono text-slate-300 flex items-center gap-3">
                <span>
                  Pixel ({hoverRgb.x}, {hoverRgb.y})
                </span>
                <span className="text-slate-400">
                  In: RGB({hoverRgb.inR}, {hoverRgb.inG}, {hoverRgb.inB})
                </span>
                <span className="text-sky-300 font-semibold">
                  Out: RGB({hoverRgb.outR}, {hoverRgb.outG}, {hoverRgb.outB})
                </span>
              </div>
            )}
          </div>

          {/* Preset Bar + Matrix Editor */}
          {pipelineMode === 'color_matrix' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
              <div className="lg:col-span-7 space-y-2">
                <div className="text-xs font-mono text-emerald-400 font-semibold">
                  DAVINCI RESOLVE 3×3 RGB CHANNEL MIXER PRESETS:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    {
                      label: 'Identity (No Grade)',
                      m: [
                        [1, 0, 0],
                        [0, 1, 0],
                        [0, 0, 1],
                      ],
                    },
                    {
                      label: 'Rec.709 Luma Grayscale',
                      m: [
                        [0.2126, 0.7152, 0.0722],
                        [0.2126, 0.7152, 0.0722],
                        [0.2126, 0.7152, 0.0722],
                      ],
                    },
                    {
                      label: 'Cinematic Teal-Orange',
                      m: [
                        [1.25, 0.1, -0.25],
                        [-0.05, 1.0, 0.05],
                        [-0.25, 0.2, 1.25],
                      ],
                    },
                    {
                      label: 'Vintage Sepia',
                      m: [
                        [0.393, 0.769, 0.189],
                        [0.349, 0.686, 0.168],
                        [0.272, 0.534, 0.131],
                      ],
                    },
                    {
                      label: 'Saturation Boost (1.4×)',
                      m: [
                        [1.315, -0.286, -0.029],
                        [-0.085, 1.114, -0.029],
                        [-0.085, -0.286, 1.371],
                      ],
                    },
                    {
                      label: 'Red-Blue Channel Swap',
                      m: [
                        [0, 0, 1],
                        [0, 1, 0],
                        [1, 0, 0],
                      ],
                    },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setColorMatrix(p.m)}
                      className="px-2.5 py-1.5 rounded bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-400 pt-1">
                  Each output pixel multiplies the 3×3 matrix by the column vector [R, G, B]ᵀ. Notice
                  that when each row sums to 1.0, neutral gray (R=G=B) stays neutral without color casts!
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col items-center justify-center">
                <div className="text-xs font-mono text-slate-400 mb-1.5">
                  3×3 RGB MIXER MATRIX (Rows: R&apos;, G&apos;, B&apos;)
                </div>
                <div className="grid grid-cols-3 gap-1.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  {colorMatrix.map((row, rIdx) =>
                    row.map((val, cIdx) => (
                      <input
                        key={`cm-${rIdx}-${cIdx}`}
                        type="number"
                        step="0.05"
                        value={val}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value) || 0;
                          setColorMatrix((prev) => {
                            const copy = prev.map((r) => [...r]);
                            copy[rIdx][cIdx] = v;
                            return copy;
                          });
                        }}
                        className="w-20 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-center text-slate-100"
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
              <div className="lg:col-span-7 space-y-2">
                <div className="text-xs font-mono text-amber-400 font-semibold">
                  2D SPATIAL CONVOLUTION KERNEL (3×3) PRESETS:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    {
                      label: 'Identity',
                      k: [
                        [0, 0, 0],
                        [0, 1, 0],
                        [0, 0, 0],
                      ],
                    },
                    {
                      label: 'Box Blur (1/9)',
                      k: [
                        [0.111, 0.111, 0.111],
                        [0.111, 0.112, 0.111],
                        [0.111, 0.111, 0.111],
                      ],
                    },
                    {
                      label: 'Gaussian Blur (1/16)',
                      k: [
                        [0.0625, 0.125, 0.0625],
                        [0.125, 0.25, 0.125],
                        [0.0625, 0.125, 0.0625],
                      ],
                    },
                    {
                      label: 'Unsharp Sharpen',
                      k: [
                        [0, -1, 0],
                        [-1, 5, -1],
                        [0, -1, 0],
                      ],
                    },
                    {
                      label: 'Sobel Vertical Edge (Gx)',
                      k: [
                        [-1, 0, 1],
                        [-2, 0, 2],
                        [-1, 0, 1],
                      ],
                    },
                    {
                      label: 'Sobel Horizontal Edge (Gy)',
                      k: [
                        [-1, -2, -1],
                        [0, 0, 0],
                        [1, 2, 1],
                      ],
                    },
                    {
                      label: '3D Emboss',
                      k: [
                        [-2, -1, 0],
                        [-1, 1, 1],
                        [0, 1, 2],
                      ],
                    },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setConvKernel(p.k)}
                      className="px-2.5 py-1.5 rounded bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-medium"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
                <div className="pt-1 flex items-center gap-3 text-xs font-mono">
                  <span
                    className={`px-2.5 py-1 rounded border ${
                      Math.abs(kernelSum - 1) < 0.05
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                        : Math.abs(kernelSum) < 0.05
                        ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                        : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                    }`}
                  >
                    Kernel Weight Sum Σ K_ij = {kernelSum.toFixed(2)}{' '}
                    {Math.abs(kernelSum - 1) < 0.05
                      ? '(Energy-Preserving = 1)'
                      : Math.abs(kernelSum) < 0.05
                      ? '(Zero-DC Edge Detector = 0)'
                      : '(WARNING: Brightness Drift!)'}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col items-center justify-center">
                <div className="text-xs font-mono text-slate-400 mb-1.5">
                  3×3 CONVOLUTION KERNEL K
                </div>
                <div className="grid grid-cols-3 gap-1.5 p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  {convKernel.map((row, rIdx) =>
                    row.map((val, cIdx) => (
                      <input
                        key={`ck-${rIdx}-${cIdx}`}
                        type="number"
                        step="0.25"
                        value={val}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value) || 0;
                          setConvKernel((prev) => {
                            const copy = prev.map((r) => [...r]);
                            copy[rIdx][cIdx] = v;
                            return copy;
                          });
                        }}
                        className="w-20 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-xs font-mono text-center text-slate-100"
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Dual Canvas + 3x3 Pixel Magnifier Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 rounded-xl border border-slate-800 bg-slate-900/50 p-3 space-y-2">
              <div className="text-xs font-mono text-slate-400">
                CLICK OR DRAG ANY PIXEL TO MOVE THE 3×3 KERNEL PROBE MAGNIFIER (Currently at x=
                {probePos.x}, y={probePos.y}):
              </div>
              <canvas
                ref={imageCanvasRef}
                width={740}
                height={300}
                onMouseMove={handleImageCanvasMouse}
                onClick={handleImageCanvasMouse}
                className="w-full rounded-lg border border-slate-800 bg-slate-950 cursor-crosshair"
              />
            </div>

            {/* 3x3 Pixel Magnifier Inspector */}
            <div className="lg:col-span-4 rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="text-xs font-mono text-amber-400 font-semibold">
                3×3 PIXEL PROBE MAGNIFIER AT ({probePos.x}, {probePos.y})
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {probePatchDetails.cells.map((cell, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded bg-slate-950 border border-slate-800 text-center font-mono text-[11px]"
                  >
                    <div className="text-slate-400">P={cell.luma}</div>
                    <div className="text-sky-400">× {cell.weight.toFixed(2)}</div>
                    <div className="text-emerald-300 font-bold">={cell.prod.toFixed(1)}</div>
                  </div>
                ))}
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono space-y-1">
                <div className="text-slate-400">
                  Raw Weighted Sum Σ K_ij · P_ij ={' '}
                  <span className="text-slate-100 font-bold">
                    {probePatchDetails.totalSum.toFixed(1)}
                  </span>
                </div>
                <div className="text-emerald-400">
                  Clamped [0..255] Output Luma ={' '}
                  <span className="font-bold">{probePatchDetails.clampedSum}</span>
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
            <span>CHAPTER 23 VISUAL & MATHEMATICAL CHEAT SHEET</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-slate-200">
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-amber-300">
                1. The 4 Positive Definite Tests (A = Aᵀ)
              </div>
              <p className="text-slate-300 leading-relaxed">
                A symmetric matrix A is Positive Definite iff: (1) All eigenvalues λᵢ &gt; 0; (2)
                Energy xᵀAx &gt; 0 for all nonzero x; (3) All elimination pivots dᵢ &gt; 0; (4) All
                upper-left determinants det(A_k) &gt; 0.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-sky-300">
                2. SVD Geometry (A = U Σ Vᵀ)
              </div>
              <div className="py-1">
                <MathBlock latex="A \vec{v}_i = \sigma_i \vec{u}_i, \quad A^T A \vec{v}_i = \sigma_i^2 \vec{v}_i" />
              </div>
              <p className="text-slate-300 leading-relaxed">
                Every matrix maps the orthogonal right singular vectors v₁, v₂ on the unit circle to
                the orthogonal semi-axes σ₁u₁, σ₂u₂ of an ellipse.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
              <div className="font-semibold text-emerald-300">
                3. Convolution Kernel Sum Rule
              </div>
              <p className="text-slate-300 leading-relaxed">
                Blur & sharpen filters have weights summing to 1.0 so flat brightness stays
                unchanged. Edge detectors (Sobel, Laplacian) sum to 0.0 so flat regions cancel to
                black (0) and only gradients light up!
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
