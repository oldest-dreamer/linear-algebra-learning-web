import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Activity,
  Waves,
  Sliders,
  AlertTriangle,
  Cpu,
  HelpCircle,
  Sparkles,
  CheckCircle2,
  GitBranch,
  Zap,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface FftSignalLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type TabMode = 'nyquist_fft' | 'butterfly_conv';
type SignalPreset = 'clean_chord' | 'hiss_noise' | 'square_pulse' | 'chirp_impulse';
type FilterMode = 'low_pass' | 'high_pass' | 'band_pass' | 'notch_hum';

interface ComplexNum {
  re: number;
  im: number;
}

// In-place Radix-2 Cooley-Tukey FFT / IFFT
function radix2FFT(input: ComplexNum[], inverse: boolean): ComplexNum[] {
  const N = input.length;
  const a: ComplexNum[] = input.map((c) => ({ re: c.re, im: c.im }));

  // Bit-reversal permutation
  let j = 0;
  for (let i = 1; i < N; i++) {
    let bit = N >> 1;
    while (j & bit) {
      j ^= bit;
      bit >>= 1;
    }
    j ^= bit;
    if (i < j) {
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
  }

  // Butterfly stages
  for (let len = 2; len <= N; len <<= 1) {
    const halfLen = len >> 1;
    const angle = ((inverse ? 2 : -2) * Math.PI) / len;
    const wLen: ComplexNum = { re: Math.cos(angle), im: Math.sin(angle) };

    for (let i = 0; i < N; i += len) {
      let w: ComplexNum = { re: 1, im: 0 };
      for (let k = 0; k < halfLen; k++) {
        const u = a[i + k];
        const vOrig = a[i + k + halfLen];
        const v: ComplexNum = {
          re: vOrig.re * w.re - vOrig.im * w.im,
          im: vOrig.re * w.im + vOrig.im * w.re,
        };
        a[i + k] = { re: u.re + v.re, im: u.im + v.im };
        a[i + k + halfLen] = { re: u.re - v.re, im: u.im - v.im };

        const nextWRe = w.re * wLen.re - w.im * wLen.im;
        const nextWIm = w.re * wLen.im + w.im * wLen.re;
        w = { re: nextWRe, im: nextWIm };
      }
    }
  }

  if (inverse) {
    for (let i = 0; i < N; i++) {
      a[i].re /= N;
      a[i].im /= N;
    }
  }
  return a;
}

export const FftSignalLab: React.FC<FftSignalLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<TabMode>('nyquist_fft');
  const [showHints, setShowHints] = useState<boolean>(false);

  // ============================================================================
  // TAB 1 STATE: Nyquist Sampling & 64-Point Radix-2 FFT Filter Equalizer
  // ============================================================================
  const [fSig, setFSig] = useState<number>(5.0);
  const [fSample, setFSample] = useState<number>(14.0);
  const [signalPreset, setSignalPreset] = useState<SignalPreset>('hiss_noise');
  const [hannWindowOn, setHannWindowOn] = useState<boolean>(true);
  const [filterMode, setFilterMode] = useState<FilterMode>('low_pass');
  const [cutoffBin, setCutoffBin] = useState<number>(10);
  const [animPhase, setAnimPhase] = useState<number>(0);

  const nyquistCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fftSuiteCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // ============================================================================
  // TAB 2 STATE: 8-Point Cooley-Tukey Butterfly & Convolution Benchmark
  // ============================================================================
  const [selectedStage, setSelectedStage] = useState<1 | 2 | 3>(3);
  const [selectedWing, setSelectedWing] = useState<number>(0);
  const [convLogN, setConvLogN] = useState<number>(10); // 2^10 = 1024 up to 2^16 = 65536
  const butterflyCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHints(externalHintToggle);
    }
  }, [externalHintToggle]);

  // Compute Nyquist status & folded alias frequency
  const nyquistInfo = useMemo(() => {
    const isAliased = fSample < 2 * fSig;
    // Folded frequency into [-fs/2, fs/2]
    const kNearest = Math.round(fSig / fSample);
    const fAliasSigned = fSig - kNearest * fSample;
    const fAlias = Math.abs(fAliasSigned);
    const phaseInvert = fAliasSigned < 0 ? -1 : 1;
    return {
      isAliased,
      nyquistLimit: fSample / 2,
      minRequiredFs: 2 * fSig,
      fAlias,
      phaseInvert,
    };
  }, [fSig, fSample]);

  useEffect(() => {
    onStateChange?.(
      `FftSignalLab tab=${activeTab} fSig=${fSig}Hz fs=${fSample}Hz aliased=${nyquistInfo.isAliased} preset=${signalPreset} filter=${filterMode} cutoff=${cutoffBin}`
    );
  }, [activeTab, fSig, fSample, nyquistInfo.isAliased, signalPreset, filterMode, cutoffBin, onStateChange]);

  // 60 FPS continuous animation phase for live waveforms
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setAnimPhase((p) => (p + dt * 1.4) % (Math.PI * 2));
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Compute 64-point FFT, Frequency Filter Mask, and IFFT Reconstruction
  const fftData = useMemo(() => {
    const N = 64;
    const rawSignal: number[] = [];
    const windowedInput: ComplexNum[] = [];

    for (let n = 0; n < N; n++) {
      const t = n / N; // 1 second normalized window
      let val = 0;
      if (signalPreset === 'clean_chord') {
        val =
          1.0 * Math.sin(2 * Math.PI * 2 * t) +
          0.7 * Math.sin(2 * Math.PI * 6 * t) +
          0.5 * Math.sin(2 * Math.PI * 14 * t);
      } else if (signalPreset === 'hiss_noise') {
        val =
          1.1 * Math.sin(2 * Math.PI * 3 * t) +
          0.6 * Math.cos(2 * Math.PI * 7 * t) +
          0.65 * Math.sin(2 * Math.PI * 19 * t) +
          0.55 * Math.cos(2 * Math.PI * 25 * t);
      } else if (signalPreset === 'square_pulse') {
        val = Math.sin(2 * Math.PI * 3.35 * t) >= 0 ? 1.2 : -1.2;
      } else {
        // chirp_impulse: sweeping tone + sharp spike
        val =
          Math.sin(2 * Math.PI * (2 + 16 * t) * t) + (n === 16 || n === 17 ? 1.6 : 0);
      }
      rawSignal.push(val);

      const hann = hannWindowOn
        ? 0.5 * (1 - Math.cos((2 * Math.PI * n) / (N - 1)))
        : 1.0;
      windowedInput.push({ re: val * hann, im: 0 });
    }

    const spectrum = radix2FFT(windowedInput, false);

    // Build filter mask across k = 0..N-1 (symmetric for real conjugate frequencies)
    const mask: number[] = new Array(N).fill(1);
    const halfN = N / 2;
    for (let k = 0; k < N; k++) {
      const freqIdx = k <= halfN ? k : N - k;
      let pass = 1;
      if (filterMode === 'low_pass') {
        pass = freqIdx <= cutoffBin ? 1 : 0;
      } else if (filterMode === 'high_pass') {
        pass = freqIdx >= cutoffBin ? 1 : 0;
      } else if (filterMode === 'band_pass') {
        pass = Math.abs(freqIdx - cutoffBin) <= 3 ? 1 : 0;
      } else if (filterMode === 'notch_hum') {
        pass = Math.abs(freqIdx - cutoffBin) <= 2 ? 0 : 1;
      }
      mask[k] = pass;
    }

    const filteredSpectrum: ComplexNum[] = spectrum.map((c, k) => ({
      re: c.re * mask[k],
      im: c.im * mask[k],
    }));

    const reconstructed = radix2FFT(filteredSpectrum, true).map((c) => c.re);

    // Magnitudes for bins 0..31 (one-sided Nyquist spectrum)
    const magnitudes: number[] = [];
    for (let k = 0; k <= halfN; k++) {
      const mag = (Math.hypot(spectrum[k].re, spectrum[k].im) * 2) / N;
      magnitudes.push(mag);
    }

    return {
      N,
      rawSignal,
      windowedSignal: windowedInput.map((c) => c.re),
      magnitudes,
      mask,
      reconstructed,
    };
  }, [signalPreset, hannWindowOn, filterMode, cutoffBin]);

  // Render Tab 1 Top Canvas: Nyquist Sampling & Aliasing Sandbox
  useEffect(() => {
    if (activeTab !== 'nyquist_fft') return;
    const canvas = nyquistCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.fillStyle = '#060a12';
    ctx.fillRect(0, 0, W, H);

    const padX = 36;
    const plotW = W - padX * 2;
    const cy = H / 2 + 8;
    const amp = (H - 52) * 0.4;

    // Grid
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padX, cy);
    ctx.lineTo(W - padX, cy);
    ctx.stroke();

    // 1. True continuous analog wave sin(2*pi*fSig*t) (dim cyan dashed)
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (let px = 0; px <= plotW; px++) {
      const t = px / plotW;
      const y = cy - Math.sin(2 * Math.PI * fSig * t - animPhase * 0.5) * amp;
      if (px === 0) ctx.moveTo(padX + px, y);
      else ctx.lineTo(padX + px, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Reconstructed wave (emerald if Nyquist satisfied, rose red ghost wave if aliased)
    ctx.strokeStyle = nyquistInfo.isAliased ? '#f43f5e' : '#10b981';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let px = 0; px <= plotW; px++) {
      const t = px / plotW;
      const reconVal = nyquistInfo.isAliased
        ? nyquistInfo.phaseInvert *
          Math.sin(2 * Math.PI * nyquistInfo.fAlias * t - animPhase * 0.5)
        : Math.sin(2 * Math.PI * fSig * t - animPhase * 0.5);
      const y = cy - reconVal * amp;
      if (px === 0) ctx.moveTo(padX + px, y);
      else ctx.lineTo(padX + px, y);
    }
    ctx.stroke();

    // 3. Discrete Sample Dots at t = n / fSample
    const numSamples = Math.floor(fSample);
    for (let n = 0; n <= numSamples; n++) {
      const t = n / fSample;
      if (t > 1) break;
      const px = padX + t * plotW;
      const val = Math.sin(2 * Math.PI * fSig * t - animPhase * 0.5);
      const py = cy - val * amp;

      // Sample stem
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px, cy);
      ctx.lineTo(px, py);
      ctx.stroke();

      // Sample dot
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Legend labels
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillStyle = '#22d3ee';
    ctx.fillText(`True Analog Wave: f_sig = ${fSig.toFixed(1)} Hz`, padX, 18);
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`Sample Rate: f_s = ${fSample.toFixed(1)} Hz (Nyquist f_s/2 = ${nyquistInfo.nyquistLimit.toFixed(1)} Hz)`, padX + 235, 18);
    ctx.fillStyle = nyquistInfo.isAliased ? '#fb7185' : '#34d399';
    ctx.fillText(
      nyquistInfo.isAliased
        ? `Folded Alias Ghost Wave: f_alias = ${nyquistInfo.fAlias.toFixed(1)} Hz`
        : `Exact Whittaker-Shannon Reconstruction (${fSig.toFixed(1)} Hz)`,
      padX + 610,
      18
    );
  }, [activeTab, fSig, fSample, nyquistInfo, animPhase]);

  // Render Tab 1 Bottom Canvas: 3-Panel Synchronized Time Input -> FFT Spectrum |X[k]| -> IFFT Output
  useEffect(() => {
    if (activeTab !== 'nyquist_fft') return;
    const canvas = fftSuiteCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.fillStyle = '#060a12';
    ctx.fillRect(0, 0, W, H);

    const panelGap = 18;
    const panelW = (W - panelGap * 4) / 3;
    const panelH = H - 36;
    const topY = 24;

    const drawPanelFrame = (x0: number, title: string, accent: string) => {
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.7)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x0, topY, panelW, panelH);
      ctx.fillStyle = accent;
      ctx.font = 'bold 11px ui-monospace, monospace';
      ctx.fillText(title, x0 + 8, topY - 6);
    };

    // Panel 1: Input Signal x[n] (Windowed vs Raw)
    const p1X = panelGap;
    drawPanelFrame(
      p1X,
      `1. Input Signal x[n] (${hannWindowOn ? 'Hann Windowed' : 'Rectangular'})`,
      '#22d3ee'
    );
    const p1Cy = topY + panelH / 2;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.beginPath();
    ctx.moveTo(p1X, p1Cy);
    ctx.lineTo(p1X + panelW, p1Cy);
    ctx.stroke();

    // Hann envelope curve if enabled
    if (hannWindowOn) {
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      for (let n = 0; n < fftData.N; n++) {
        const px = p1X + 10 + (n / (fftData.N - 1)) * (panelW - 20);
        const env = 0.5 * (1 - Math.cos((2 * Math.PI * n) / (fftData.N - 1)));
        const py = p1Cy - env * (panelH * 0.38);
        if (n === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let n = 0; n < fftData.N; n++) {
      const px = p1X + 10 + (n / (fftData.N - 1)) * (panelW - 20);
      const py = p1Cy - fftData.windowedSignal[n] * (panelH * 0.22);
      if (n === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Panel 2: FFT Magnitude Spectrum |X[k]| + Active Filter Mask
    const p2X = panelGap * 2 + panelW;
    drawPanelFrame(
      p2X,
      `2. 64-Pt FFT Spectrum |X[k]| & ${filterMode.toUpperCase()} Mask`,
      '#c084fc'
    );
    const numBins = 32;
    const barSlotW = (panelW - 20) / numBins;
    const baseLineY = topY + panelH - 18;

    for (let k = 0; k < numBins; k++) {
      const bx = p2X + 10 + k * barSlotW;
      const isPassed = fftData.mask[k] > 0.5;

      // Shaded filter passband background
      if (isPassed) {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.10)';
        ctx.fillRect(bx, topY + 6, barSlotW - 1, panelH - 24);
      } else {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.08)';
        ctx.fillRect(bx, topY + 6, barSlotW - 1, panelH - 24);
      }

      const mag = fftData.magnitudes[k];
      const barH = Math.min(panelH - 30, mag * (panelH * 0.72));
      ctx.fillStyle = isPassed ? '#c084fc' : 'rgba(148, 163, 184, 0.3)';
      ctx.fillRect(bx + 1, baseLineY - barH, Math.max(2, barSlotW - 2.5), barH);
    }

    // Cutoff line indicator
    const cutoffX = p2X + 10 + cutoffBin * barSlotW;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cutoffX, topY + 4);
    ctx.lineTo(cutoffX, baseLineY);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.font = '10px ui-monospace, monospace';
    ctx.fillText(`k=${cutoffBin}Hz`, Math.min(p2X + panelW - 44, cutoffX + 3), topY + 15);

    // Panel 3: Inverse-FFT Filtered Output y[n]
    const p3X = panelGap * 3 + panelW * 2;
    drawPanelFrame(p3X, '3. Inverse-FFT Filtered Output y[n]', '#10b981');
    const p3Cy = topY + panelH / 2;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.beginPath();
    ctx.moveTo(p3X, p3Cy);
    ctx.lineTo(p3X + panelW, p3Cy);
    ctx.stroke();

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let n = 0; n < fftData.N; n++) {
      const px = p3X + 10 + (n / (fftData.N - 1)) * (panelW - 20);
      const py = p3Cy - fftData.reconstructed[n] * (panelH * 0.22);
      if (n === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }, [activeTab, fftData, hannWindowOn, filterMode, cutoffBin]);

  // Render Tab 2 Canvas: 8-Point Radix-2 Cooley-Tukey Butterfly Diagram
  useEffect(() => {
    if (activeTab !== 'butterfly_conv') return;
    const canvas = butterflyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.fillStyle = '#060a12';
    ctx.fillRect(0, 0, W, H);

    const bitReversedIndices = [0, 4, 2, 6, 1, 5, 3, 7];
    const colX = [85, 235, 395, 555];
    const rowY = (r: number) => 42 + r * 36;

    // Column titles
    ctx.font = 'bold 11px ui-monospace, monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('Bit-Rev Input', colX[0] - 42, 20);
    ctx.fillStyle = selectedStage === 1 ? '#22d3ee' : '#94a3b8';
    ctx.fillText('Stage 1 (2-pt)', colX[1] - 38, 20);
    ctx.fillStyle = selectedStage === 2 ? '#c084fc' : '#94a3b8';
    ctx.fillText('Stage 2 (4-pt)', colX[2] - 38, 20);
    ctx.fillStyle = selectedStage === 3 ? '#10b981' : '#94a3b8';
    ctx.fillText('Stage 3 (8-pt X[k])', colX[3] - 45, 20);

    // Draw Butterfly Connections for Stages 1, 2, 3
    for (let stage = 1; stage <= 3; stage++) {
      const len = 1 << stage;
      const half = len >> 1;
      const xLeft = colX[stage - 1];
      const xRight = colX[stage];

      let wingCounter = 0;
      for (let groupStart = 0; groupStart < 8; groupStart += len) {
        for (let k = 0; k < half; k++) {
          const rTop = groupStart + k;
          const rBot = groupStart + k + half;
          const isHighlighted =
            selectedStage === stage && selectedWing === wingCounter;

          // Horizontal pass wires
          ctx.strokeStyle = isHighlighted
            ? '#fbbf24'
            : 'rgba(100, 116, 139, 0.35)';
          ctx.lineWidth = isHighlighted ? 2.4 : 1.2;

          // Top horizontal
          ctx.beginPath();
          ctx.moveTo(xLeft, rowY(rTop));
          ctx.lineTo(xRight, rowY(rTop));
          ctx.stroke();

          // Bottom horizontal
          ctx.beginPath();
          ctx.moveTo(xLeft, rowY(rBot));
          ctx.lineTo(xRight, rowY(rBot));
          ctx.stroke();

          // Diagonal cross wires of the butterfly
          ctx.beginPath();
          ctx.moveTo(xLeft, rowY(rTop));
          ctx.lineTo(xRight, rowY(rBot));
          ctx.moveTo(xLeft, rowY(rBot));
          ctx.lineTo(xRight, rowY(rTop));
          ctx.stroke();

          if (isHighlighted) {
            const twiddleExp = k * (8 / len);
            ctx.fillStyle = '#fbbf24';
            ctx.font = 'bold 11px ui-monospace, monospace';
            ctx.fillText(
              `+W₈^${twiddleExp}`,
              (xLeft + xRight) / 2 - 14,
              rowY(rTop) - 6
            );
            ctx.fillStyle = '#fb7185';
            ctx.fillText(
              `-W₈^${twiddleExp}`,
              (xLeft + xRight) / 2 - 14,
              rowY(rBot) + 14
            );
          }

          wingCounter++;
        }
      }
    }

    // Draw Nodes & Labels
    for (let r = 0; r < 8; r++) {
      const y = rowY(r);
      const bitRev = bitReversedIndices[r];
      const binStr = r.toString(2).padStart(3, '0');
      const revStr = bitRev.toString(2).padStart(3, '0');

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '11px ui-monospace, monospace';
      ctx.fillText(`x[${bitRev}] (${binStr}→${revStr})`, 6, y + 4);
      ctx.fillStyle = '#34d399';
      ctx.fillText(`X[${r}]`, colX[3] + 14, y + 4);

      for (let c = 0; c < 4; c++) {
        ctx.fillStyle = c === selectedStage ? '#22d3ee' : '#475569';
        ctx.beginPath();
        ctx.arc(colX[c], y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [activeTab, selectedStage, selectedWing]);

  // Convolution Theorem Benchmark numbers
  const convBench = useMemo(() => {
    const N = 1 << convLogN;
    const directOps = N * N;
    // FFT forward + FFT kernel + pointwise complex mult + IFFT ~ 3 * (N/2 * log2(N)) + N
    const fftOps = Math.round(1.5 * N * convLogN + N);
    const speedup = directOps / fftOps;
    return { N, directOps, fftOps, speedup };
  }, [convLogN]);

  const activeTwiddleExp = useMemo(() => {
    const len = 1 << selectedStage;
    const half = len >> 1;
    const k = selectedWing % half;
    return k * (8 / len);
  }, [selectedStage, selectedWing]);

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Waves className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-100">
              Nyquist Aliasing, 64-Point Radix-2 FFT Filter &amp; Cooley-Tukey Butterfly Lab
            </h3>
            <p className="text-xs text-slate-400">
              Ch. 35 Interactive DSP Workbench • Sampling Theorem, Spectral Leakage &amp; O(N log₂ N) Fast Convolution
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-950 p-1 border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('nyquist_fft')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'nyquist_fft'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              Tab 1: Nyquist Aliasing &amp; FFT Equalizer
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('butterfly_conv')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'butterfly_conv'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              Tab 2: Cooley-Tukey Butterfly &amp; Convolution Speed
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowHints((s) => !s)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
              showHints
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-600'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {showHints ? 'Hide DSP Hints' : 'Hint Toggle'}
          </button>
        </div>
      </div>

      {/* Hint Overlay */}
      {showHints && (
        <div className="bg-amber-950/30 border-b border-amber-500/30 px-6 py-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <div className="text-amber-300 font-semibold mb-1">1. Nyquist-Shannon Criterion</div>
            <p className="text-slate-300 mb-1">
              To avoid frequency folding (aliasing), sample rate must exceed twice the highest frequency:
            </p>
            <MathBlock latex="f_s > 2 f_{\max}, \quad f_{\text{alias}} = |f_{\text{sig}} - k f_s|" />
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <div className="text-cyan-300 font-semibold mb-1">2. Orthogonal DFT Matrix F_N</div>
            <p className="text-slate-300 mb-1">
              The DFT multiplies signal vector x by a symmetric Vandermonde matrix of roots of unity:
            </p>
            <MathBlock latex="X = F_N x, \quad F_N^{-1} = \frac{1}{N} F_N^*" />
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <div className="text-purple-300 font-semibold mb-1">3. Cooley-Tukey Half-Turn Symmetry</div>
            <p className="text-slate-300 mb-1">
              Twiddle factors flip sign halfway around the unit circle, halving butterfly multiplies:
            </p>
            <MathBlock latex="W_N^{k + N/2} = -W_N^k \implies \mathcal{O}(N \log_2 N)" />
          </div>
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <div className="text-emerald-300 font-semibold mb-1">4. Convolution Theorem</div>
            <p className="text-slate-300 mb-1">
              Spatial/time convolution equals element-wise multiplication in the FFT frequency domain:
            </p>
            <MathBlock latex="\mathcal{F}(f * g) = \mathcal{F}(f) \cdot \mathcal{F}(g)" />
          </div>
        </div>
      )}

      {/* TAB 1: Nyquist Sampling, Aliasing & 64-Point FFT Frequency Filter */}
      {activeTab === 'nyquist_fft' && (
        <div className="p-6 space-y-6">
          {/* Upper Section: Nyquist & Aliasing Sandbox */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  Nyquist-Shannon Sampling &amp; Wagon-Wheel Aliasing Sandbox
                </h4>
                <p className="text-xs text-slate-400">
                  Drag Signal Frequency f_sig above f_s / 2 to watch high frequencies fold into a false low-frequency ghost wave
                </p>
              </div>

              {nyquistInfo.isAliased ? (
                <div className="px-3.5 py-1.5 rounded-xl bg-rose-500/20 border border-rose-500/50 text-rose-200 text-xs font-bold flex items-center gap-2 animate-pulse">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  <span>
                    ALIASING VIOLATION (f_s &lt; 2·f_sig) — Wagon-Wheel Ghost Frequency: f_alias ={' '}
                    {nyquistInfo.fAlias.toFixed(1)} Hz!
                  </span>
                </div>
              ) : (
                <div className="px-3.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    Nyquist Satisfied (f_s = {fSample.toFixed(1)} Hz ≥ 2·f_sig ={' '}
                    {nyquistInfo.minRequiredFs.toFixed(1)} Hz)
                  </span>
                </div>
              )}
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
              <canvas
                ref={nyquistCanvasRef}
                width={920}
                height={155}
                className="w-full h-auto"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 flex items-center gap-4 text-xs">
                <span className="text-cyan-300 font-semibold w-44">
                  Signal Freq f_sig: {fSig.toFixed(1)} Hz
                </span>
                <input
                  type="range"
                  min="1"
                  max="15"
                  step="0.5"
                  value={fSig}
                  onChange={(e) => setFSig(parseFloat(e.target.value))}
                  className="flex-1 accent-cyan-400"
                />
              </div>
              <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 flex items-center gap-4 text-xs">
                <span className="text-amber-300 font-semibold w-44">
                  Sample Rate f_s: {fSample.toFixed(1)} Hz
                </span>
                <input
                  type="range"
                  min="4"
                  max="32"
                  step="1"
                  value={fSample}
                  onChange={(e) => setFSample(parseFloat(e.target.value))}
                  className="flex-1 accent-amber-400"
                />
              </div>
            </div>
          </div>

          {/* Lower Section: Live 64-Point Radix-2 FFT Equalizer & Filter Lab */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-300 mr-1">Signal Preset:</span>
                {(
                  [
                    { id: 'clean_chord', label: 'Clean Chord (2+6+14Hz)' },
                    { id: 'hiss_noise', label: 'Audio + High-Freq Hiss' },
                    { id: 'square_pulse', label: 'Sharp Square Pulse' },
                    { id: 'chirp_impulse', label: 'Chirp + Impulse' },
                  ] as { id: SignalPreset; label: string }[]
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSignalPreset(p.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      signalPreset === p.id
                        ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setHannWindowOn((h) => !h)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                  hannWindowOn
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                Hann Windowing: {hannWindowOn ? 'ON (No Leakage)' : 'OFF (Spectral Leakage)'}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-950/90 border border-slate-800 rounded-xl p-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-300 mr-1">FFT Filter Mode:</span>
                {(
                  [
                    { id: 'low_pass', label: 'Low-Pass (Denoise)' },
                    { id: 'high_pass', label: 'High-Pass (Edge/Transient)' },
                    { id: 'band_pass', label: 'Band-Pass (Isolate Tone)' },
                    { id: 'notch_hum', label: 'Notch Hum Remover' },
                  ] as { id: FilterMode; label: string }[]
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setFilterMode(m.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
                      filterMode === m.id
                        ? 'bg-purple-500/20 border-purple-500/50 text-purple-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3 text-xs min-w-[240px]">
                <span className="text-amber-300 font-mono font-semibold">
                  Cutoff Bin k = {cutoffBin} Hz
                </span>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="1"
                  value={cutoffBin}
                  onChange={(e) => setCutoffBin(parseInt(e.target.value, 10))}
                  className="flex-1 accent-amber-400"
                />
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
              <canvas
                ref={fftSuiteCanvasRef}
                width={940}
                height={220}
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Cooley-Tukey Butterfly Visualizer & Convolution Theorem Speed Comparator */}
      {activeTab === 'butterfly_conv' && (
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: 8-Point Radix-2 Cooley-Tukey Butterfly Diagram */}
          <div className="lg:col-span-7 bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-slate-100">
                  8-Point Radix-2 Cooley-Tukey FFT Butterfly Diagram
                </h4>
                <p className="text-xs text-slate-400">
                  Bit-Reversal Permutation (0,4,2,6,1,5,3,7) → 3 log₂(8) In-Place Butterfly Stages
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {([1, 2, 3] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setSelectedStage(st);
                      setSelectedWing(0);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      selectedStage === st
                        ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Stage {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex items-center justify-center">
              <canvas
                ref={butterflyCanvasRef}
                width={650}
                height={325}
                className="w-full h-auto"
              />
            </div>

            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-400 font-semibold">Inspect Butterfly Wing (0..3):</span>
                {[0, 1, 2, 3].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setSelectedWing(w)}
                    className={`px-2.5 py-1 rounded-md font-mono font-bold border ${
                      selectedWing === w
                        ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    Wing #{w}
                  </button>
                ))}
              </div>
              <div className="font-mono text-amber-300">
                Twiddle W₈^{activeTwiddleExp} = e^(-i·2π·{activeTwiddleExp}/8) ={' '}
                {Math.cos((-2 * Math.PI * activeTwiddleExp) / 8).toFixed(3)} +{' '}
                {Math.sin((-2 * Math.PI * activeTwiddleExp) / 8).toFixed(3)}i
              </div>
            </div>
          </div>

          {/* Right: Live Flop Cost & Convolution Theorem Benchmark */}
          <div className="lg:col-span-5 bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" />
                  Convolution Theorem &amp; FLOP Speed Comparator
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Direct Spatial Convolution O(N²) vs. FFT → Pointwise Multiply → IFFT O(N log₂ N)
                </p>
              </div>

              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-semibold">
                    Signal / Kernel Samples N = 2^{convLogN}
                  </span>
                  <span className="font-mono font-bold text-cyan-300">
                    {convBench.N.toLocaleString()} samples
                  </span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="16"
                  step="1"
                  value={convLogN}
                  onChange={(e) => setConvLogN(parseInt(e.target.value, 10))}
                  className="w-full accent-cyan-400"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-500">
                  <span>N=16</span>
                  <span>N=1,024</span>
                  <span>N=16,384</span>
                  <span>N=65,536</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="bg-slate-950/90 border border-rose-500/30 rounded-xl p-3">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-rose-300 font-semibold">
                      Direct Spatial Convolution O(N²)
                    </span>
                    <span className="font-mono font-bold text-rose-300">
                      {convBench.directOps.toLocaleString()} ops
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden">
                    <div className="h-full bg-rose-500 rounded-full" style={{ width: '100%' }} />
                  </div>
                </div>

                <div className="bg-slate-950/90 border border-emerald-500/30 rounded-xl p-3">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-emerald-300 font-semibold">
                      Cooley-Tukey FFT Convolution O(N log₂ N)
                    </span>
                    <span className="font-mono font-bold text-emerald-300">
                      {convBench.fftOps.toLocaleString()} ops
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 rounded-full transition-all"
                      style={{
                        width: `${Math.max(2, Math.min(100, (convBench.fftOps / convBench.directOps) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-emerald-500/15 to-cyan-500/15 border border-emerald-500/40 rounded-xl p-4 text-center">
                <div className="text-xs text-slate-300 uppercase tracking-wider font-semibold">
                  FFT Algorithmic Speedup Factor
                </div>
                <div className="text-2xl font-black font-mono text-emerald-300 mt-1">
                  {convBench.speedup.toFixed(1)}× Faster
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Saves {(convBench.directOps - convBench.fftOps).toLocaleString()} multiply-adds per frame!
                </div>
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 leading-relaxed">
              <strong className="text-cyan-300">Why Zero-Padding Is Mandatory:</strong> Raw FFT multiplication{' '}
              <span className="font-mono text-slate-200">IFFT(FFT(f) · FFT(g))</span> computes{' '}
              <em>circular</em> (modulo-N) convolution. Zero-padding both arrays to length{' '}
              <span className="font-mono text-emerald-300">N ≥ L₁ + L₂ - 1</span> prevents wrap-around edge aliasing!
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
