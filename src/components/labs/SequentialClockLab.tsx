import React, { useState, useEffect, useRef } from 'react';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Eye,
  Play,
  Pause,
  RotateCcw,
  Zap,
  Clock,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface SequentialClockLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type PresetMode = 'latch_compare' | 'd_flipflop' | 'reg_counter';

interface WaveformSample {
  tick: number;
  clk: number;
  d: number;
  s: number;
  r: number;
  we: number;
  qLatch: number;
  qFF: number;
  regVal: number;
  risingEdge: boolean;
  metastable: boolean;
}

export const SequentialClockLab: React.FC<SequentialClockLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [preset, setPreset] = useState<PresetMode>('d_flipflop');
  const [showHint, setShowHint] = useState<boolean>(false);

  // Inputs & Clock state
  const [clk, setClk] = useState<number>(0);
  const [inputD, setInputD] = useState<number>(1);
  const [inputS, setInputS] = useState<number>(0);
  const [inputR, setInputR] = useState<number>(0);

  // Outputs for Mode 1 & 2
  const [srQ, setSrQ] = useState<number>(0);
  const [latchQ, setLatchQ] = useState<number>(0);
  const [ffQ, setFfQ] = useState<number>(0);

  // Mode 3: 4-bit Parallel Load Register / Synchronous Counter
  const [regMode, setRegMode] = useState<'parallel' | 'counter'>('parallel');
  const [regInput, setRegInput] = useState<number>(0b1010);
  const [writeEnable, setWriteEnable] = useState<number>(1);
  const [resetActive, setResetActive] = useState<number>(0);
  const [regValue, setRegValue] = useState<number>(0b0000);

  // Timing constraints (in picoseconds, displayed & converted to GHz)
  const [tClkQ, setTClkQ] = useState<number>(40); // ps
  const [tComb, setTComb] = useState<number>(180); // ps
  const [tSetup, setTSetup] = useState<number>(30); // ps
  const [tHold, setTHold] = useState<number>(25); // ps
  const [targetClockGHz, setTargetClockGHz] = useState<number>(3.2); // GHz

  // Auto-clock
  const [autoClock, setAutoClock] = useState<boolean>(false);
  const [autoIntervalMs, setAutoIntervalMs] = useState<number>(750);

  // Waveform history (up to 32 half-cycles)
  const [history, setHistory] = useState<WaveformSample[]>([
    {
      tick: 0,
      clk: 0,
      d: 1,
      s: 0,
      r: 0,
      we: 1,
      qLatch: 0,
      qFF: 0,
      regVal: 0,
      risingEdge: false,
      metastable: false,
    },
  ]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHint(externalHintToggle);
    }
  }, [externalHintToggle]);

  // Derived timing metrics
  const tMinPs = tClkQ + tComb + tSetup; // picoseconds
  const fMaxGHz = Number((1000 / tMinPs).toFixed(2)); // 1000 ps = 1 ns -> GHz
  const targetPeriodPs = Math.round(1000 / targetClockGHz);
  const setupSlackPs = targetPeriodPs - tMinPs;
  const setupViolation = setupSlackPs < 0;
  const holdSafetyMarginPs = tClkQ + Math.round(tComb * 0.25) - tHold;
  const holdViolation = holdSafetyMarginPs < 0;

  // Immediate level-sensitive evaluation when inputs change while CLK is high
  useEffect(() => {
    // SR Latch evaluation
    if (inputS === 1 && inputR === 0) {
      setSrQ(1);
    } else if (inputS === 0 && inputR === 1) {
      setSrQ(0);
    } else if (inputS === 1 && inputR === 1) {
      // Forbidden state (both NOR outputs forced to 0)
      setSrQ(0);
    }

    // Gated D-Latch is transparent whenever CLK === 1
    if (clk === 1) {
      setLatchQ(inputD);
    }
  }, [inputS, inputR, inputD, clk]);

  // Step a half clock cycle (or pulse rising edge)
  const stepHalfCycle = (targetClk?: number) => {
    setClk((prevClk) => {
      const nextClk = targetClk !== undefined ? targetClk : prevClk === 0 ? 1 : 0;
      const isRising = prevClk === 0 && nextClk === 1;

      let nextLatchQ = latchQ;
      let nextFfQ = ffQ;
      let nextRegVal = regValue;

      if (nextClk === 1) {
        // Transparent D-Latch follows D immediately when CLK=1
        nextLatchQ = inputD;
      }

      if (isRising) {
        // Rising-edge D Flip-Flop samples D ONLY on 0 -> 1 transition
        nextFfQ = inputD;

        // 4-Bit Register / Counter updates ONLY on rising edge
        if (resetActive === 1) {
          nextRegVal = 0;
        } else if (regMode === 'counter') {
          if (writeEnable === 1) {
            nextRegVal = (regValue + 1) & 0x0f;
          }
        } else {
          if (writeEnable === 1) {
            nextRegVal = regInput & 0x0f;
          }
        }
      }

      setLatchQ(nextLatchQ);
      setFfQ(nextFfQ);
      setRegValue(nextRegVal);

      setHistory((prev) => {
        const nextTick = prev.length > 0 ? prev[prev.length - 1].tick + 1 : 1;
        const sample: WaveformSample = {
          tick: nextTick,
          clk: nextClk,
          d: inputD,
          s: inputS,
          r: inputR,
          we: writeEnable,
          qLatch: nextLatchQ,
          qFF: nextFfQ,
          regVal: nextRegVal,
          risingEdge: isRising,
          metastable: inputS === 1 && inputR === 1,
        };
        return [...prev.slice(-27), sample];
      });

      return nextClk;
    });
  };

  // Pulse full rising-edge cycle: if currently CLK=1, drop to 0 first then rise to 1
  const pulseRisingEdge = () => {
    if (clk === 1) {
      // Drop to 0 then immediately sample rising edge 0 -> 1
      const midSampleTick = history.length > 0 ? history[history.length - 1].tick + 1 : 1;
      const nextFfQ = inputD;
      const nextLatchQ = inputD;
      let nextRegVal = regValue;

      if (resetActive === 1) {
        nextRegVal = 0;
      } else if (regMode === 'counter') {
        if (writeEnable === 1) {
          nextRegVal = (regValue + 1) & 0x0f;
        }
      } else if (writeEnable === 1) {
        nextRegVal = regInput & 0x0f;
      }

      setLatchQ(nextLatchQ);
      setFfQ(nextFfQ);
      setRegValue(nextRegVal);
      setClk(1);

      setHistory((prev) => {
        const lowSample: WaveformSample = {
          tick: midSampleTick,
          clk: 0,
          d: inputD,
          s: inputS,
          r: inputR,
          we: writeEnable,
          qLatch: latchQ,
          qFF: ffQ,
          regVal: regValue,
          risingEdge: false,
          metastable: inputS === 1 && inputR === 1,
        };
        const highSample: WaveformSample = {
          tick: midSampleTick + 1,
          clk: 1,
          d: inputD,
          s: inputS,
          r: inputR,
          we: writeEnable,
          qLatch: nextLatchQ,
          qFF: nextFfQ,
          regVal: nextRegVal,
          risingEdge: true,
          metastable: inputS === 1 && inputR === 1,
        };
        return [...prev.slice(-26), lowSample, highSample];
      });
    } else {
      stepHalfCycle(1);
    }
  };

  // Auto-clock effect
  useEffect(() => {
    if (!autoClock) return;
    const timer = setInterval(() => {
      stepHalfCycle();
    }, autoIntervalMs);
    return () => clearInterval(timer);
  });

  // Notify AI Tutor of live sequential state
  useEffect(() => {
    if (onStateChange) {
      onStateChange(
        `SequentialClockLab [${preset}]: CLK=${clk}, D=${inputD}, S=${inputS}, R=${inputR}, Q_Latch=${latchQ}, Q_FF=${ffQ}, Reg4Bit=${regValue
          .toString(2)
          .padStart(4, '0')} (${regValue}), WE=${writeEnable}, T_min=${tMinPs}ps, f_max=${fMaxGHz}GHz, SetupViolation=${setupViolation}`
      );
    }
  }, [
    preset,
    clk,
    inputD,
    inputS,
    inputR,
    latchQ,
    ffQ,
    regValue,
    writeEnable,
    tMinPs,
    fMaxGHz,
    setupViolation,
    onStateChange,
  ]);

  // Draw HTML5 Canvas Oscilloscope Timing Diagram
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 720;
    const height = 250;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Background
    ctx.fillStyle = '#070B14';
    ctx.fillRect(0, 0, width, height);

    const leftLabelWidth = 105;
    const plotWidth = width - leftLabelWidth - 16;
    const maxSamples = 24;
    const samples = history.slice(-maxSamples);
    const stepW = plotWidth / Math.max(maxSamples - 1, 1);

    // Channels based on preset
    const channels: {
      label: string;
      color: string;
      getVal: (s: WaveformSample) => number;
      isBus?: boolean;
    }[] =
      preset === 'latch_compare'
        ? [
            { label: 'CLK (En)', color: '#38BDF8', getVal: (s) => s.clk },
            { label: 'Input D', color: '#FACC15', getVal: (s) => s.d },
            { label: 'Q (D-Latch)', color: '#F472B6', getVal: (s) => s.qLatch },
            { label: 'Q (D-FF ↑)', color: '#34D399', getVal: (s) => s.qFF },
          ]
        : preset === 'd_flipflop'
        ? [
            { label: 'CLK', color: '#38BDF8', getVal: (s) => s.clk },
            { label: 'Input D', color: '#FACC15', getVal: (s) => s.d },
            { label: 'Q (Latch)', color: '#F472B6', getVal: (s) => s.qLatch },
            { label: 'Q (Edge FF)', color: '#34D399', getVal: (s) => s.qFF },
          ]
        : [
            { label: 'CLK', color: '#38BDF8', getVal: (s) => s.clk },
            { label: 'Write En', color: '#FACC15', getVal: (s) => s.we },
            { label: 'Q (Edge FF)', color: '#34D399', getVal: (s) => s.qFF },
            {
              label: 'REG[3:0]',
              color: '#A78BFA',
              getVal: (s) => s.regVal,
              isBus: true,
            },
          ];

    const rowHeight = height / channels.length;

    // Vertical grid & Hint rising-edge markers
    samples.forEach((s, idx) => {
      const x = leftLabelWidth + idx * stepW;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();

      if (s.risingEdge) {
        // Highlight rising edge
        ctx.strokeStyle = showHint
          ? 'rgba(52, 211, 153, 0.65)'
          : 'rgba(56, 189, 248, 0.25)';
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = showHint ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(x, 6);
        ctx.lineTo(x, height - 6);
        ctx.stroke();
        ctx.setLineDash([]);

        if (showHint) {
          // Draw Setup/Hold window box around rising edge
          ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
          ctx.fillRect(x - 7, 4, 14, height - 8);
          ctx.fillStyle = '#34D399';
          ctx.font = 'bold 10px JetBrains Mono, monospace';
          ctx.fillText('↑', x - 3, 13);
        }
      }
    });

    // Draw each channel trace
    channels.forEach((ch, cIdx) => {
      const topY = cIdx * rowHeight;
      const highY = topY + 16;
      const lowY = topY + rowHeight - 14;

      // Separator line
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.9)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, topY + rowHeight);
      ctx.lineTo(width, topY + rowHeight);
      ctx.stroke();

      // Channel label
      ctx.fillStyle = ch.color;
      ctx.font = 'bold 11px JetBrains Mono, monospace';
      ctx.fillText(ch.label, 10, topY + rowHeight / 2 + 4);

      if (samples.length === 0) return;

      if (ch.isBus) {
        // Draw bus hex pockets
        samples.forEach((s, idx) => {
          const x = leftLabelWidth + idx * stepW;
          const nextX = leftLabelWidth + (idx + 1) * stepW;
          ctx.strokeStyle = ch.color;
          ctx.lineWidth = 1.8;
          ctx.strokeRect(x, highY, Math.max(stepW - 2, 16), lowY - highY);
          ctx.fillStyle = '#E2E8F0';
          ctx.font = '10px JetBrains Mono, monospace';
          ctx.fillText(
            `0x${s.regVal.toString(16).toUpperCase()}`,
            x + 3,
            (highY + lowY) / 2 + 3
          );
          if (idx === samples.length - 1) {
            ctx.fillStyle = ch.color;
            ctx.fillText(
              `(${s.regVal.toString(2).padStart(4, '0')})`,
              nextX + 4,
              (highY + lowY) / 2 + 3
            );
          }
        });
      } else {
        // Square digital waveform
        ctx.strokeStyle = ch.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath();

        samples.forEach((s, idx) => {
          const x = leftLabelWidth + idx * stepW;
          const nextX = leftLabelWidth + (idx + 1) * stepW;
          const val = ch.getVal(s);
          const y = val === 1 ? highY : lowY;

          if (idx === 0) {
            ctx.moveTo(x, y);
          } else {
            const prevVal = ch.getVal(samples[idx - 1]);
            const prevY = prevVal === 1 ? highY : lowY;
            if (prevY !== y) {
              ctx.lineTo(x, prevY);
              ctx.lineTo(x, y);
            }
          }
          ctx.lineTo(nextX, y);
        });
        ctx.stroke();
      }
    });
  }, [history, preset, showHint]);

  const toggleRegBit = (bitIndex: number) => {
    setRegInput((prev) => prev ^ (1 << bitIndex));
  };

  return (
    <div className="space-y-5 text-slate-200">
      {/* Top Toolbar: Presets & Hint Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/90 border border-slate-800 p-3 rounded-lg">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setPreset('latch_compare')}
            className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors ${
              preset === 'latch_compare'
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            1. SR Latch vs. Gated D-Latch
          </button>
          <button
            onClick={() => setPreset('d_flipflop')}
            className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors ${
              preset === 'd_flipflop'
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            2. Rising-Edge D Flip-Flop (↑)
          </button>
          <button
            onClick={() => setPreset('reg_counter')}
            className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors ${
              preset === 'reg_counter'
                ? 'bg-purple-500/20 border-purple-400 text-purple-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            3. 4-Bit CPU Register & Counter
          </button>
        </div>

        <button
          onClick={() => setShowHint((h) => !h)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono border transition-colors ${
            showHint
              ? 'bg-amber-500/20 border-amber-400 text-amber-200'
              : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-600'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          {showHint ? 'Hide Timing Window Hints' : 'Hint Toggle (Setup/Hold & Edges)'}
        </button>
      </div>

      {/* Clock Control Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-slate-900/70 border border-slate-800 p-4 rounded-lg">
        <div className="lg:col-span-5 flex flex-wrap items-center gap-2.5">
          <button
            onClick={pulseRisingEdge}
            className="flex items-center gap-2 px-3.5 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-semibold shadow-sm transition-colors cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            Pulse Rising Edge (CLK ↑)
          </button>

          <button
            onClick={() => stepHalfCycle()}
            className="flex items-center gap-1.5 px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono text-xs transition-colors cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            Toggle Half-Cycle (CLK={clk ? '1→0' : '0→1'})
          </button>

          <button
            onClick={() => setAutoClock((a) => !a)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded font-mono text-xs border transition-colors cursor-pointer ${
              autoClock
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-slate-800 border-slate-700 text-slate-300'
            }`}
          >
            {autoClock ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {autoClock ? 'Pause Auto-CLK' : 'Auto-CLK'}
          </button>

          <button
            onClick={() => {
              setAutoClock(false);
              setClk(0);
              setLatchQ(0);
              setFfQ(0);
              setRegValue(0);
              setHistory([
                {
                  tick: 0,
                  clk: 0,
                  d: inputD,
                  s: inputS,
                  r: inputR,
                  we: writeEnable,
                  qLatch: 0,
                  qFF: 0,
                  regVal: 0,
                  risingEdge: false,
                  metastable: false,
                },
              ]);
            }}
            className="p-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-400 hover:text-slate-200"
            title="Reset Waveform & State"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Live Clock Status & Speed */}
        <div className="lg:col-span-7 flex flex-wrap items-center justify-between gap-4 border-t lg:border-t-0 lg:border-l border-slate-800 pt-3 lg:pt-0 lg:pl-4">
          <div className="flex items-center gap-3">
            <div
              className={`px-3 py-1.5 rounded border font-mono text-xs flex items-center gap-2 ${
                clk === 1
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  clk === 1 ? 'bg-cyan-400 animate-pulse' : 'bg-slate-600'
                }`}
              />
              CLK = {clk} ({clk === 1 ? 'HIGH / Transparent Latch' : 'LOW / Latch Hold'})
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <span>Oscillator Speed:</span>
            <input
              type="range"
              min={250}
              max={1500}
              step={50}
              value={1750 - autoIntervalMs}
              onChange={(e) => setAutoIntervalMs(1750 - Number(e.target.value))}
              className="w-24 accent-cyan-400"
            />
          </div>
        </div>
      </div>

      {/* Interactive Hardware Stage (Changes by Preset) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left 7 Cols: Interactive Switches & Hardware State */}
        <div className="lg:col-span-7 bg-slate-950/90 border border-slate-800 p-4 rounded-lg space-y-4">
          {preset === 'latch_compare' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                  <Cpu className="w-4 h-4" />
                  SR Latch vs. Level-Sensitive Gated D-Latch
                </h4>
                <span className="text-xs font-mono text-slate-400">
                  Change inputs while CLK=1 vs. CLK=0
                </span>
              </div>

              {/* SR Latch Controls */}
              <div className="p-3 rounded bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setInputS((s) => (s ? 0 : 1))}
                      className={`px-3 py-1.5 rounded font-mono text-xs border cursor-pointer ${
                        inputS === 1
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-slate-950 border-slate-700 text-slate-400'
                      }`}
                    >
                      Set (S) = {inputS}
                    </button>
                    <button
                      onClick={() => setInputR((r) => (r ? 0 : 1))}
                      className={`px-3 py-1.5 rounded font-mono text-xs border cursor-pointer ${
                        inputR === 1
                          ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                          : 'bg-slate-950 border-slate-700 text-slate-400'
                      }`}
                    >
                      Reset (R) = {inputR}
                    </button>
                  </div>

                  <div className="font-mono text-xs flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800">
                      SR Output Q = <strong className="text-cyan-300">{srQ}</strong>
                    </span>
                    <span className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800">
                      Q̅ ={' '}
                      <strong className="text-slate-300">
                        {inputS === 1 && inputR === 1 ? 0 : 1 - srQ}
                      </strong>
                    </span>
                  </div>
                </div>

                {inputS === 1 && inputR === 1 && (
                  <div className="flex items-start gap-2.5 p-2.5 rounded bg-rose-950/60 border border-rose-500/60 text-rose-200 text-xs">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-mono uppercase">
                        Forbidden State (S=1, R=1) — Metastability Hazard!
                      </strong>{' '}
                      Both cross-coupled NOR gates are forced to 0 (violating Q̅ ≠ Q). If S and R drop to 0 simultaneously, thermal transistor noise triggers a race condition and metastable oscillation.
                    </div>
                  </div>
                )}
              </div>

              {/* Gated D-Latch vs Edge D-FF side-by-side */}
              <div className="p-3 rounded bg-slate-900/90 border border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={() => setInputD((d) => (d ? 0 : 1))}
                    className={`px-3.5 py-2 rounded font-mono text-xs font-semibold border cursor-pointer ${
                      inputD === 1
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-950 border-slate-700 text-slate-300'
                    }`}
                  >
                    Data Input (D) = {inputD} (Click to Toggle)
                  </button>

                  <div className="flex items-center gap-3 text-xs font-mono">
                    <div className="px-3 py-1.5 rounded bg-pink-500/10 border border-pink-500/40 text-pink-200">
                      D-Latch Q = <strong>{latchQ}</strong>{' '}
                      <span className="text-[11px] opacity-80">
                        ({clk === 1 ? 'Transparent' : 'Latched'})
                      </span>
                    </div>
                    <div className="px-3 py-1.5 rounded bg-emerald-500/10 border border-emerald-500/40 text-emerald-200">
                      D Flip-Flop Q = <strong>{ffQ}</strong>{' '}
                      <span className="text-[11px] opacity-80">(Edge ↑ Only)</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-400">
                  Notice how the Gated D-Latch guarantees S and R are never both 1 by feeding D and D̅ into the latch gates—yet whenever CLK=1, any glitch on D leaks straight through to Q_Latch!
                </p>
              </div>
            </div>
          )}

          {preset === 'd_flipflop' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                  <Cpu className="w-4 h-4" />
                  Master-Slave Rising-Edge D Flip-Flop Architecture
                </h4>
                <span className="text-xs font-mono text-slate-400">
                  Samples D strictly on CLK 0 → 1 (↑)
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded bg-slate-900/90 border border-slate-800">
                <button
                  onClick={() => setInputD((d) => (d ? 0 : 1))}
                  className={`px-4 py-2 rounded font-mono text-xs font-semibold border cursor-pointer ${
                    inputD === 1
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-950 border-slate-700 text-slate-300'
                  }`}
                >
                  Toggle Data Input D = {inputD}
                </button>

                <div className="flex items-center gap-3 font-mono text-xs">
                  <div className="px-3 py-1.5 rounded bg-slate-950 border border-slate-800 text-slate-300">
                    Master Latch (CLK=0):{' '}
                    <strong className="text-amber-300">
                      {clk === 0 ? `${inputD} (Tracking D)` : 'Locked'}
                    </strong>
                  </div>
                  <div className="px-3 py-1.5 rounded bg-emerald-500/15 border border-emerald-500/40 text-emerald-200">
                    Slave Output Q: <strong>{ffQ}</strong>
                  </div>
                </div>
              </div>

              {/* Master-Slave Signal Flow Diagram */}
              <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs p-3 rounded bg-slate-900/50 border border-slate-800">
                <div
                  className={`p-2.5 rounded border ${
                    clk === 0
                      ? 'bg-amber-500/15 border-amber-400/60 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="font-bold">1. Master D-Latch</div>
                  <div className="text-[11px] mt-1">Enabled by CLK̅ (CLK=0)</div>
                  <div className="mt-1 text-slate-300">
                    {clk === 0 ? `Transparent (Qm = ${inputD})` : 'Frozen on Rising Edge'}
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center p-2">
                  <span className="text-emerald-400 font-bold">Rising Edge ↑</span>
                  <span className="text-[11px] text-slate-400 mt-1">
                    Master locks & transfers Qm → Slave
                  </span>
                </div>

                <div
                  className={`p-2.5 rounded border ${
                    clk === 1
                      ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="font-bold">2. Slave D-Latch</div>
                  <div className="text-[11px] mt-1">Enabled by CLK (CLK=1)</div>
                  <div className="mt-1 text-emerald-300 font-bold">Output Q = {ffQ}</div>
                </div>
              </div>
            </div>
          )}

          {preset === 'reg_counter' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-mono uppercase tracking-wider text-purple-400 flex items-center gap-2">
                  <Cpu className="w-4 h-4" />
                  4-Bit Synchronous CPU Register (With Write-Enable MUX)
                </h4>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setRegMode('parallel')}
                    className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                      regMode === 'parallel'
                        ? 'bg-purple-500/20 border-purple-400 text-purple-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    Parallel Load Mode
                  </button>
                  <button
                    onClick={() => setRegMode('counter')}
                    className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                      regMode === 'counter'
                        ? 'bg-purple-500/20 border-purple-400 text-purple-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    4-Bit Binary Counter (+1)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Input Bits or Counter Feedback */}
                <div className="p-3 rounded bg-slate-900/90 border border-slate-800 space-y-2.5">
                  <div className="text-xs font-mono text-slate-400 flex items-center justify-between">
                    <span>
                      {regMode === 'parallel'
                        ? 'Parallel Input Bus D[3:0]:'
                        : 'Next Counter State (Q + 1):'}
                    </span>
                    <span className="text-amber-300 font-bold">
                      0x
                      {(regMode === 'parallel' ? regInput : (regValue + 1) & 0x0f)
                        .toString(16)
                        .toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {[3, 2, 1, 0].map((bit) => {
                      const nextBus =
                        regMode === 'parallel' ? regInput : (regValue + 1) & 0x0f;
                      const bitVal = (nextBus >> bit) & 1;
                      return (
                        <button
                          key={bit}
                          disabled={regMode === 'counter'}
                          onClick={() => toggleRegBit(bit)}
                          className={`py-2 rounded font-mono text-xs border transition-colors ${
                            bitVal === 1
                              ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                              : 'bg-slate-950 border-slate-800 text-slate-400'
                          } ${
                            regMode === 'parallel'
                              ? 'cursor-pointer hover:border-amber-300'
                              : 'opacity-80 cursor-not-allowed'
                          }`}
                        >
                          D{bit}: <strong>{bitVal}</strong>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => setWriteEnable((w) => (w ? 0 : 1))}
                      className={`flex-1 py-1.5 rounded font-mono text-xs border cursor-pointer ${
                        writeEnable === 1
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-slate-950 border-slate-700 text-slate-400'
                      }`}
                    >
                      Write Enable (WE) = {writeEnable}
                    </button>
                    <button
                      onClick={() => setResetActive((r) => (r ? 0 : 1))}
                      className={`px-3 py-1.5 rounded font-mono text-xs border cursor-pointer ${
                        resetActive === 1
                          ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                          : 'bg-slate-950 border-slate-700 text-slate-400'
                      }`}
                    >
                      Sync Reset = {resetActive}
                    </button>
                  </div>
                </div>

                {/* Register Stored Value */}
                <div className="p-3 rounded bg-slate-900/90 border border-slate-800 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Stored Register Q[3:0]:</span>
                    <span className="text-purple-300 font-bold">
                      DEC {regValue} | HEX 0x{regValue.toString(16).toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2 my-2">
                    {[3, 2, 1, 0].map((bit) => {
                      const bVal = (regValue >> bit) & 1;
                      return (
                        <div
                          key={bit}
                          className={`py-2.5 rounded text-center font-mono text-sm font-bold border ${
                            bVal === 1
                              ? 'bg-purple-500/25 border-purple-400 text-purple-200'
                              : 'bg-slate-950 border-slate-800 text-slate-500'
                          }`}
                        >
                          {bVal}
                        </div>
                      );
                    })}
                  </div>

                  <div className="text-[11px] font-mono text-slate-400">
                    MUX Equation:{' '}
                    <span className="text-cyan-300">
                      D_ff = WE ? D_in : Q_old
                    </span>{' '}
                    (Never gate the clock wire directly!)
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right 5 Cols: Critical Path & Clock Frequency Analyzer */}
        <div className="lg:col-span-5 bg-slate-950/90 border border-slate-800 p-4 rounded-lg space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-mono uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Activity className="w-4 h-4" />
              Clock Timing & Overclocking Analyzer
            </h4>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold ${
                setupViolation || holdViolation
                  ? 'bg-rose-500/20 border border-rose-500 text-rose-300'
                  : 'bg-emerald-500/20 border border-emerald-500 text-emerald-300'
              }`}
            >
              {setupViolation
                ? 'SETUP VIOLATION (CRASH!)'
                : holdViolation
                ? 'HOLD VIOLATION!'
                : 'TIMING SAFE'}
            </span>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Clk-to-Q Delay (t_clk-q):</span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={20}
                  max={100}
                  step={5}
                  value={tClkQ}
                  onChange={(e) => setTClkQ(Number(e.target.value))}
                  className="w-24 accent-cyan-400"
                />
                <span className="w-14 text-right text-cyan-300">{tClkQ} ps</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400">ALU Comb Delay (t_comb):</span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={80}
                  max={400}
                  step={10}
                  value={tComb}
                  onChange={(e) => setTComb(Number(e.target.value))}
                  className="w-24 accent-amber-400"
                />
                <span className="w-14 text-right text-amber-300">{tComb} ps</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400">Setup Time (t_setup):</span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={15}
                  max={80}
                  step={5}
                  value={tSetup}
                  onChange={(e) => setTSetup(Number(e.target.value))}
                  className="w-24 accent-emerald-400"
                />
                <span className="w-14 text-right text-emerald-300">{tSetup} ps</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400">Target CPU Clock (GHz):</span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={1.5}
                  max={6.0}
                  step={0.1}
                  value={targetClockGHz}
                  onChange={(e) => setTargetClockGHz(Number(e.target.value))}
                  className="w-24 accent-purple-400"
                />
                <span className="w-14 text-right text-purple-300">
                  {targetClockGHz.toFixed(1)} GHz
                </span>
              </div>
            </div>
          </div>

          {/* Timing Readout Card */}
          <div className="p-2.5 rounded bg-slate-900 border border-slate-800 grid grid-cols-2 gap-2 text-xs font-mono">
            <div>
              <div className="text-slate-400 text-[11px]">Min Clock Period (T_min)</div>
              <div className="text-sm font-bold text-slate-100">
                {tMinPs} ps ({(tMinPs / 1000).toFixed(3)} ns)
              </div>
            </div>
            <div>
              <div className="text-slate-400 text-[11px]">Max Safe Clock (f_max)</div>
              <div className="text-sm font-bold text-emerald-400">{fMaxGHz} GHz</div>
            </div>
            <div className="col-span-2 pt-1 border-t border-slate-800 flex items-center justify-between">
              <span className="text-slate-400">
                Target Period: {targetPeriodPs} ps
              </span>
              <span
                className={
                  setupViolation ? 'text-rose-400 font-bold' : 'text-emerald-300'
                }
              >
                Slack: {setupSlackPs >= 0 ? `+${setupSlackPs}` : setupSlackPs} ps
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Live HTML5 Canvas Timing Diagram (Oscilloscope) */}
      <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span className="text-slate-300 font-semibold uppercase tracking-wider">
            Live Logic Analyzer / Timing Waveform Oscilloscope
          </span>
          <span className="text-slate-400">
            {showHint
              ? 'Dashed Green (↑) = Rising Clock Edge | Yellow Window = Setup & Hold Sampling Window'
              : 'Toggle D between clock pulses to verify edge-triggered immunity'}
          </span>
        </div>
        <canvas
          ref={canvasRef}
          className="w-full h-[250px] rounded border border-slate-800/90 block"
        />
      </div>

      {/* Hint Formula Panel */}
      {showHint && (
        <div className="p-4 rounded-lg bg-amber-950/30 border border-amber-500/40 space-y-2">
          <div className="text-xs font-mono uppercase tracking-wider text-amber-300 font-semibold">
            Hardware Timing Law & Edge-Triggered Pipeline Guarantee
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="text-xs text-slate-300 space-y-1.5">
              <p>
                <strong>Why CPUs Use Edge-Triggered Flip-Flops:</strong> In a feedback path like{' '}
                <code>R1 ← R1 + R2</code>, a level-sensitive latch stays transparent for the entire half-cycle (CLK=1), allowing the adder output to race back through the latch multiple times in a single clock tick.
              </p>
              <p>
                <strong>Setup Time Constraint:</strong> Before the rising clock edge (↑) arrives, the combinational ALU output must settle at least <code>t_setup</code> picoseconds early.
              </p>
            </div>
            <div className="bg-slate-950/80 p-3 rounded border border-slate-800">
              <MathBlock
                latex="T_{\min} = t_{\text{clk-q}} + t_{\text{comb}} + t_{\text{setup}}, \quad f_{\max} = \frac{1}{T_{\min}}"
                displayMode={true}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SequentialClockLab;
