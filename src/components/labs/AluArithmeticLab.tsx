import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Zap,
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Lightbulb,
  AlertTriangle,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface AluArithmeticLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type AluOp = 'ADD' | 'SUB' | 'AND' | 'OR' | 'XOR' | 'SLT' | 'SHL' | 'SHR';

export const AluArithmeticLab: React.FC<AluArithmeticLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<'alu' | 'multiplier'>('alu');
  const [hintActive, setHintActive] = useState<boolean>(false);

  // Tab 1 State: 8-bit Operands A and B (0..255) & ALUOp
  const [opA, setOpA] = useState<number>(127); // 0x7F
  const [opB, setOpB] = useState<number>(1); // 0x01
  const [aluOp, setAluOp] = useState<AluOp>('ADD');

  // Tab 2 State: 4-bit x 4-bit Shift-and-Add Binary Multiplier (0..15)
  const [multM, setMultM] = useState<number>(11); // 1011_2 = 11
  const [multQ, setMultQ] = useState<number>(13); // 1101_2 = 13
  const [multStepIdx, setMultStepIdx] = useState<number>(0); // 0..4
  const [autoPlayMult, setAutoPlayMult] = useState<boolean>(false);

  useEffect(() => {
    if (externalHintToggle) {
      setHintActive(true);
    }
  }, [externalHintToggle]);

  // Tab 2 Auto-Play Timer
  useEffect(() => {
    if (!autoPlayMult || activeTab !== 'multiplier') return;
    const timer = setInterval(() => {
      setMultStepIdx((prev) => {
        if (prev >= 4) {
          setAutoPlayMult(false);
          return 4;
        }
        return prev + 1;
      });
    }, 950);
    return () => clearInterval(timer);
  }, [autoPlayMult, activeTab]);

  // Gate-level 8-bit Adder/Subtractor evaluation for ADD, SUB, and SLT
  const isSubtractPath = aluOp === 'SUB' || aluOp === 'SLT';
  const subBit = isSubtractPath ? 1 : 0;
  const effectiveB = isSubtractPath ? (~opB & 0xff) : opB;

  // Bit-by-bit Full-Adder trace to extract exact C7 (carry into MSB) and C8 (carry out of MSB)
  const carries: number[] = [subBit];
  let sumBits = 0;
  for (let i = 0; i < 8; i++) {
    const ai = (opA >> i) & 1;
    const bi = (effectiveB >> i) & 1;
    const cin = carries[i];
    const p = ai ^ bi;
    const g = ai & bi;
    const s = p ^ cin;
    const cout = g | (p & cin);
    sumBits |= s << i;
    carries.push(cout);
  }

  const cInMSB = carries[7]; // C7
  const cOutMSB = carries[8]; // C8

  // Compute Output MUX Result
  let result8 = 0;
  if (aluOp === 'ADD' || aluOp === 'SUB') {
    result8 = sumBits & 0xff;
  } else if (aluOp === 'AND') {
    result8 = (opA & opB) & 0xff;
  } else if (aluOp === 'OR') {
    result8 = (opA | opB) & 0xff;
  } else if (aluOp === 'XOR') {
    result8 = (opA ^ opB) & 0xff;
  } else if (aluOp === 'SLT') {
    // Signed Set-Less-Than uses overflow-corrected sign of (A - B): N_sub ^ V_sub
    const nSub = (sumBits >> 7) & 1;
    const vSub = cInMSB ^ cOutMSB;
    result8 = nSub ^ vSub;
  } else if (aluOp === 'SHL') {
    const shiftAmt = opB & 0x07;
    result8 = (opA << shiftAmt) & 0xff;
  } else if (aluOp === 'SHR') {
    const shiftAmt = opB & 0x07;
    result8 = (opA >>> shiftAmt) & 0xff;
  }

  // 4 Hardware Status Flags: Z, N, C, V
  const flagZ = result8 === 0 ? 1 : 0;
  const flagN = (result8 >> 7) & 1;
  const flagC =
    aluOp === 'ADD' || aluOp === 'SUB' || aluOp === 'SLT'
      ? cOutMSB
      : aluOp === 'SHL' && (opB & 7) > 0
      ? (opA >> (8 - (opB & 7))) & 1
      : 0;
  const flagV =
    aluOp === 'ADD' || aluOp === 'SUB' || aluOp === 'SLT' ? cInMSB ^ cOutMSB : 0;

  const toSigned8 = (u: number) => (u >= 128 ? u - 256 : u);
  const toHex8 = (u: number) =>
    '0x' + (u & 0xff).toString(16).toUpperCase().padStart(2, '0');
  const toBin8 = (u: number) => (u & 0xff).toString(2).padStart(8, '0');

  // Precompute all 5 states (Step 0..4) of the 4-bit Shift-and-Add Multiplier
  const buildMultiplierTrace = () => {
    const steps: {
      step: number;
      qBitTested: number | null;
      addedM: boolean;
      shiftedM: number;
      accBefore: number;
      accAfter: number;
      explanation: string;
    }[] = [
      {
        step: 0,
        qBitTested: null,
        addedM: false,
        shiftedM: multM,
        accBefore: 0,
        accAfter: 0,
        explanation: `Initialize 8-bit Accumulator = 00000000₂ (0), Multiplicand M = ${multM.toString(
          2
        ).padStart(4, '0')}₂ (${multM}), Multiplier Q = ${multQ
          .toString(2)
          .padStart(4, '0')}₂ (${multQ}).`,
      },
    ];

    let acc = 0;
    for (let i = 0; i < 4; i++) {
      const qBit = (multQ >> i) & 1;
      const shiftedM = multM << i;
      const before = acc;
      if (qBit === 1) {
        acc += shiftedM;
      }
      steps.push({
        step: i + 1,
        qBitTested: qBit,
        addedM: qBit === 1,
        shiftedM,
        accBefore: before,
        accAfter: acc,
        explanation:
          qBit === 1
            ? `Cycle ${i + 1} (Bit Q_${i} = 1): Add (M << ${i}) = ${shiftedM} (${shiftedM
                .toString(2)
                .padStart(8, '0')}₂) to Accumulator -> ${before} + ${shiftedM} = ${acc}.`
            : `Cycle ${i + 1} (Bit Q_${i} = 0): Skip addition (add 0); shift Multiplicand left for next cycle -> Accumulator stays ${acc}.`,
      });
    }
    return steps;
  };

  const multSteps = buildMultiplierTrace();
  const activeMultStep = multSteps[multStepIdx] || multSteps[0];

  // Report state summary for AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'alu') {
      onStateChange(
        `AluArithmeticLab [Tab 1 8-Bit ALU]: Op=${aluOp}, A=${opA} (signed ${toSigned8(
          opA
        )}, ${toHex8(opA)}), B=${opB} (signed ${toSigned8(opB)}, ${toHex8(
          opB
        )}) -> Result=${result8} (signed ${toSigned8(result8)}, ${toHex8(
          result8
        )}), Flags: Z=${flagZ}, N=${flagN}, C=${flagC}, V=${flagV} (C7=${cInMSB}, C8=${cOutMSB})`
      );
    } else {
      onStateChange(
        `AluArithmeticLab [Tab 2 Shift-and-Add Multiplier]: M=${multM} * Q=${multQ}, Cycle=${multStepIdx}/4, Accumulator=${activeMultStep.accAfter} (Final=${
          multM * multQ
        })`
      );
    }
  }, [
    activeTab,
    aluOp,
    opA,
    opB,
    result8,
    flagZ,
    flagN,
    flagC,
    flagV,
    cInMSB,
    cOutMSB,
    multM,
    multQ,
    multStepIdx,
    activeMultStep.accAfter,
    onStateChange,
  ]);

  const toggleBit = (val: number, bitIdx: number) => val ^ (1 << bitIdx);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 lg:p-6 space-y-5">
      {/* Header & Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="text-xs font-mono text-sky-400 uppercase tracking-wider">
            Interactive Silicon ALU & Hardware Multiplier Lab · Chapter 11
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            8-Bit CPU ALU, Two's Complement Subtraction, Status Flags (Z/N/C/V) & Shift-and-Add Multiplier
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('alu')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'alu'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Tab 1: 8-Bit ALU & Status Flags</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('multiplier')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === 'multiplier'
                ? 'bg-sky-500 text-slate-950'
                : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Tab 2: Shift-and-Add Multiplier</span>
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
            <span>Flag & Carry Hint: {hintActive ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {activeTab === 'alu' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Interactive 8-Bit Switches, Presets & ALU Schematic (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Quick Edge-Case Presets */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                One-Click Hardware Flag Edge-Case Presets
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpA(127);
                    setOpB(1);
                    setAluOp('ADD');
                  }}
                  className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs transition-colors"
                >
                  <div className="font-semibold text-rose-400">Signed Overflow</div>
                  <div className="font-mono text-[11px] text-slate-400">127 + 1 (V=1, N=1)</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpA(42);
                    setOpB(42);
                    setAluOp('SUB');
                  }}
                  className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs transition-colors"
                >
                  <div className="font-semibold text-emerald-400">Zero Result</div>
                  <div className="font-mono text-[11px] text-slate-400">42 - 42 (Z=1, C=1)</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpA(255);
                    setOpB(1);
                    setAluOp('ADD');
                  }}
                  className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs transition-colors"
                >
                  <div className="font-semibold text-amber-400">Unsigned Carry</div>
                  <div className="font-mono text-[11px] text-slate-400">255 + 1 (C=1, V=0)</div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpA(5);
                    setOpB(12);
                    setAluOp('SLT');
                  }}
                  className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-left text-xs transition-colors"
                >
                  <div className="font-semibold text-sky-400">Negative Compare</div>
                  <div className="font-mono text-[11px] text-slate-400">SLT: 5 &lt; 12 → 1</div>
                </button>
              </div>
            </div>

            {/* Operand A & Operand B 8-Bit Switch Banks */}
            {[
              {
                label: 'Operand A (8-Bit Input Bus)',
                val: opA,
                setter: setOpA,
                accent: 'emerald',
              },
              {
                label: 'Operand B (8-Bit Input Bus)',
                val: opB,
                setter: setOpB,
                accent: 'sky',
              },
            ].map((bus) => (
              <div
                key={bus.label}
                className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-200">{bus.label}</span>
                  <div className="font-mono text-slate-300 space-x-2">
                    <span>
                      Unsigned: <strong className="text-white">{bus.val}</strong>
                    </span>
                    <span>·</span>
                    <span>
                      Signed: <strong className="text-amber-300">{toSigned8(bus.val)}</strong>
                    </span>
                    <span>·</span>
                    <span>
                      Hex: <strong className="text-sky-400">{toHex8(bus.val)}</strong>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-8 gap-1.5">
                  {[7, 6, 5, 4, 3, 2, 1, 0].map((bitIdx) => {
                    const bitVal = (bus.val >> bitIdx) & 1;
                    return (
                      <button
                        key={bitIdx}
                        type="button"
                        onClick={() => bus.setter(toggleBit(bus.val, bitIdx))}
                        className={`py-2 rounded-lg border font-mono text-center transition-colors ${
                          bitVal === 1
                            ? 'bg-sky-500/20 border-sky-400 text-white font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-700'
                        }`}
                      >
                        <div className="text-[10px] text-slate-400">b{bitIdx}</div>
                        <div className="text-sm">{bitVal}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Internal ALU Datapath Block Diagram SVG */}
            <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4">
              <div className="text-xs font-mono text-slate-400 mb-2 flex items-center justify-between">
                <span>Internal ALU Silicon Datapath (Active Signal Path Highlighted)</span>
                <span className="text-sky-400 font-bold">ALUOp = {aluOp}</span>
              </div>
              <svg viewBox="0 0 620 220" className="w-full h-auto">
                {/* Operand A Wire */}
                <rect x={15} y={30} width={85} height={34} rx={6} fill="#0f172a" stroke="#34d399" strokeWidth={1.8} />
                <text x={57} y={51} textAnchor="middle" fill="#34d399" className="font-mono text-xs font-bold">
                  A = {toHex8(opA)}
                </text>
                <line x1={100} y1={47} x2={265} y2={47} stroke="#34d399" strokeWidth={2.5} />

                {/* Operand B Wire into B-Inverter XOR MUX */}
                <rect x={15} y={135} width={85} height={34} rx={6} fill="#0f172a" stroke="#38bdf8" strokeWidth={1.8} />
                <text x={57} y={156} textAnchor="middle" fill="#38bdf8" className="font-mono text-xs font-bold">
                  B = {toHex8(opB)}
                </text>
                <line x1={100} y1={152} x2={135} y2={152} stroke="#38bdf8" strokeWidth={2.5} />

                {/* B-Inverter XOR Block (Controlled by Sub = 1 for SUB & SLT) */}
                <rect
                  x={135}
                  y={122}
                  width={105}
                  height={60}
                  rx={8}
                  fill={isSubtractPath ? '#451a03' : '#0f172a'}
                  stroke={isSubtractPath ? '#fbbf24' : '#334155'}
                  strokeWidth={2}
                />
                <text x={187} y={145} textAnchor="middle" fill="#fbbf24" className="font-mono text-[11px] font-bold">
                  B ⊕ Sub ({subBit})
                </text>
                <text x={187} y={162} textAnchor="middle" fill="#e2e8f0" className="font-mono text-[11px]">
                  {isSubtractPath ? `~B = ${toHex8(effectiveB)}` : `B = ${toHex8(effectiveB)}`}
                </text>
                <text x={187} y={176} textAnchor="middle" fill="#94a3b8" className="font-mono text-[10px]">
                  Cin = {subBit}
                </text>

                <line
                  x1={240}
                  y1={152}
                  x2={265}
                  y2={80}
                  stroke={isSubtractPath ? '#fbbf24' : '#38bdf8'}
                  strokeWidth={2.5}
                />

                {/* Parallel Functional Units inside ALU */}
                {/* 1. 8-Bit Adder Unit */}
                <rect
                  x={265}
                  y={25}
                  width={145}
                  height={70}
                  rx={8}
                  fill={aluOp === 'ADD' || aluOp === 'SUB' || aluOp === 'SLT' ? '#082f49' : '#0f172a'}
                  stroke={aluOp === 'ADD' || aluOp === 'SUB' || aluOp === 'SLT' ? '#38bdf8' : '#334155'}
                  strokeWidth={2}
                />
                <text x={337} y={48} textAnchor="middle" fill="#38bdf8" className="font-mono text-xs font-bold">
                  8-Bit Adder Unit
                </text>
                <text x={337} y={66} textAnchor="middle" fill="#e2e8f0" className="font-mono text-[11px]">
                  Sum = {toHex8(sumBits)}
                </text>
                <text x={337} y={82} textAnchor="middle" fill="#fbbf24" className="font-mono text-[10px]">
                  C7={cInMSB} · C8={cOutMSB}
                </text>

                {/* 2. Bitwise Logic & Barrel Shifter Unit */}
                <rect
                  x={265}
                  y={115}
                  width={145}
                  height={70}
                  rx={8}
                  fill={
                    aluOp !== 'ADD' && aluOp !== 'SUB' && aluOp !== 'SLT' ? '#064e3b' : '#0f172a'
                  }
                  stroke={
                    aluOp !== 'ADD' && aluOp !== 'SUB' && aluOp !== 'SLT' ? '#34d399' : '#334155'
                  }
                  strokeWidth={2}
                />
                <text x={337} y={140} textAnchor="middle" fill="#34d399" className="font-mono text-xs font-bold">
                  Logic & Barrel Shift
                </text>
                <text x={337} y={160} textAnchor="middle" fill="#94a3b8" className="font-mono text-[11px]">
                  AND / OR / XOR / SHL
                </text>

                {/* Output MUX Trapezoid */}
                <polygon
                  points="440,25 495,55 495,165 440,195"
                  fill="#0f172a"
                  stroke="#fbbf24"
                  strokeWidth={2}
                />
                <text x={467} y={114} textAnchor="middle" fill="#fbbf24" className="font-mono text-xs font-bold">
                  MUX
                </text>

                {/* Active Route Line into Output MUX */}
                <line
                  x1={410}
                  y1={aluOp === 'ADD' || aluOp === 'SUB' || aluOp === 'SLT' ? 60 : 150}
                  x2={440}
                  y2={aluOp === 'ADD' || aluOp === 'SUB' || aluOp === 'SLT' ? 60 : 150}
                  stroke="#fbbf24"
                  strokeWidth={3.5}
                />

                {/* Result Bus */}
                <line x1={495} y1={110} x2={520} y2={110} stroke="#34d399" strokeWidth={3.5} />
                <rect x={520} y={84} width={90} height={52} rx={8} fill="#064e3b" stroke="#34d399" strokeWidth={2} />
                <text x={565} y={106} textAnchor="middle" fill="#f8fafc" className="font-mono text-xs font-bold">
                  OUT={toHex8(result8)}
                </text>
                <text x={565} y={124} textAnchor="middle" fill="#a7f3d0" className="font-mono text-[11px]">
                  ({toSigned8(result8)})
                </text>
              </svg>
            </div>
          </div>

          {/* Right: ALUOp Selector, 8-Bit Result & 4 Hardware Status Flag LEDs (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* ALUOp Selector */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                ALU Operation Control Selector (ALUOp)
              </div>
              <div className="grid grid-cols-4 gap-2">
                {(['ADD', 'SUB', 'AND', 'OR', 'XOR', 'SLT', 'SHL', 'SHR'] as AluOp[]).map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setAluOp(op)}
                    className={`py-2 px-2.5 rounded-lg font-mono text-xs font-bold border transition-colors ${
                      aluOp === op
                        ? 'bg-sky-500 text-slate-950 border-sky-400'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            </div>

            {/* 8-Bit Result Readout */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                8-Bit ALU Output Bus (Result)
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono space-y-1.5">
                <div className="text-lg font-bold text-white tracking-widest">
                  {toBin8(result8)}₂
                </div>
                <div className="flex flex-wrap items-center justify-between text-xs text-slate-300 pt-1 border-t border-slate-800/80">
                  <span>
                    Unsigned: <strong className="text-white">{result8}</strong>
                  </span>
                  <span>
                    Signed 2's: <strong className="text-amber-300">{toSigned8(result8)}</strong>
                  </span>
                  <span>
                    Hex: <strong className="text-sky-400">{toHex8(result8)}</strong>
                  </span>
                </div>
              </div>
            </div>

            {/* 4 Hardware Status Flag LEDs: Z, N, C, V */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                CPU Status Register Flags (Z · N · C · V)
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  {
                    code: 'Z (Zero)',
                    val: flagZ,
                    activeColor: 'bg-emerald-500/20 border-emerald-400 text-emerald-200',
                    desc:
                      flagZ === 1
                        ? 'All 8 output bits are 0 (Result == 0).'
                        : 'Result is non-zero.',
                  },
                  {
                    code: 'N (Negative)',
                    val: flagN,
                    activeColor: 'bg-sky-500/20 border-sky-400 text-sky-200',
                    desc:
                      flagN === 1
                        ? 'Sign bit (Bit 7) is 1 (Negative in 2\'s complement).'
                        : 'Sign bit (Bit 7) is 0 (Non-negative).',
                  },
                  {
                    code: 'C (Carry-Out)',
                    val: flagC,
                    activeColor: 'bg-amber-500/20 border-amber-400 text-amber-200',
                    desc:
                      flagC === 1
                        ? isSubtractPath
                          ? 'C8 = 1 (No unsigned borrow in A + ~B + 1).'
                          : 'C8 = 1 (Unsigned carry out of Bit 7: A + B > 255).'
                        : isSubtractPath
                        ? 'C8 = 0 (Unsigned borrow occurred: A < B).'
                        : 'C8 = 0 (Fits in 8-bit unsigned [0, 255]).',
                  },
                  {
                    code: 'V (Signed Overflow)',
                    val: flagV,
                    activeColor: 'bg-rose-500/20 border-rose-400 text-rose-200',
                    desc:
                      flagV === 1
                        ? `C7 (${cInMSB}) ≠ C8 (${cOutMSB}): Signed 2's complement overflow outside [-128, +127]!`
                        : `C7 (${cInMSB}) == C8 (${cOutMSB}): Signed result is valid.`,
                  },
                ].map((f) => (
                  <div
                    key={f.code}
                    className={`p-3 rounded-lg border transition-colors ${
                      f.val === 1
                        ? f.activeColor
                        : 'bg-slate-950 border-slate-800/80 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-xs font-bold">
                      <span>{f.code}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[11px] ${
                          f.val === 1 ? 'bg-white/15 text-white' : 'bg-slate-900 text-slate-500'
                        }`}
                      >
                        {f.val}
                      </span>
                    </div>
                    <p className="text-[11px] mt-1.5 leading-snug opacity-90">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Hint Toggle Overlay */}
            {hintActive && (
              <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-3.5 text-xs text-amber-200 space-y-2">
                <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4" />
                  <span>Two's Complement Subtraction & Carry vs. Overflow Identity</span>
                </div>
                <MathBlock
                  latex={`A - B = A + \\overline{B} + 1, \\qquad V = C_{\\text{in,MSB}} \\oplus C_{\\text{out,MSB}} = ${cInMSB} \\oplus ${cOutMSB} = ${flagV}`}
                />
                <p className="leading-relaxed">
                  Never confuse <strong>Carry (C)</strong> with <strong>Overflow (V)</strong>! Carry{' '}
                  <code>C = C8</code> checks <em>unsigned</em> wrap-around past 255, while Overflow{' '}
                  <code>V = C7 ⊕ C8</code> checks <em>signed</em> wrap-around past -128 or +127.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Tab 2: 4-Bit x 4-Bit Shift-and-Add Binary Multiplier Stepper */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  4-Bit × 4-Bit Shift-and-Add Hardware Multiplier
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAutoPlayMult(false);
                      setMultStepIdx(0);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-xs text-slate-300 hover:text-white"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoPlayMult(false);
                      setMultStepIdx((p) => (p < 4 ? p + 1 : 0));
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded bg-sky-500 text-slate-950 text-xs font-bold"
                  >
                    <StepForward className="w-3.5 h-3.5" />
                    <span>Step Cycle ({multStepIdx}/4)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (multStepIdx >= 4) setMultStepIdx(0);
                      setAutoPlayMult((p) => !p);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-semibold"
                  >
                    {autoPlayMult ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{autoPlayMult ? 'Pause' : 'Auto-Play'}</span>
                  </button>
                </div>
              </div>

              {/* Cycle-by-Cycle Trace Table */}
              <div className="space-y-2">
                {multSteps.map((st) => {
                  const isCurrent = st.step === multStepIdx;
                  return (
                    <div
                      key={st.step}
                      onClick={() => {
                        setAutoPlayMult(false);
                        setMultStepIdx(st.step);
                      }}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors text-xs font-mono ${
                        isCurrent
                          ? 'bg-sky-500/15 border-sky-400 text-white'
                          : 'bg-slate-950/80 border-slate-800/80 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold">
                        <span>
                          {st.step === 0
                            ? 'Cycle 0 (Init)'
                            : `Cycle ${st.step}: Test Multiplier Bit Q_${st.step - 1} = ${st.qBitTested}`}
                        </span>
                        <span className="text-emerald-400">
                          Acc = {st.accAfter.toString(2).padStart(8, '0')}₂ ({st.accAfter})
                        </span>
                      </div>
                      <div className="text-[11px] font-sans text-slate-300 mt-1">
                        {st.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Configure 4-Bit Multiplicand (M) & Multiplier (Q)
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <div className="text-emerald-400 font-semibold">
                    Multiplicand M = {multM} ({multM.toString(2).padStart(4, '0')}₂)
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={15}
                    value={multM}
                    onChange={(e) => {
                      setMultM(Number(e.target.value));
                      setMultStepIdx(4);
                    }}
                    className="w-full accent-emerald-400"
                  />
                </div>

                <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2">
                  <div className="text-sky-400 font-semibold">
                    Multiplier Q = {multQ} ({multQ.toString(2).padStart(4, '0')}₂)
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={15}
                    value={multQ}
                    onChange={(e) => {
                      setMultQ(Number(e.target.value));
                      setMultStepIdx(4);
                    }}
                    className="w-full accent-sky-400"
                  />
                </div>
              </div>

              <MathBlock
                latex={`M \\times Q = ${multM} \\times ${multQ} = \\sum_{i=0}^{3} Q_i \\cdot (M \\ll i) = ${
                  multM * multQ
                }`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
