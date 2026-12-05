import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Zap,
  GitBranch,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface CombinationalCircuitLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type CircuitPreset = 'half_adder' | 'full_adder' | 'ripple_4bit' | 'mux_4to1';

export const CombinationalCircuitLab: React.FC<CombinationalCircuitLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [preset, setPreset] = useState<CircuitPreset>('full_adder');
  const [hintActive, setHintActive] = useState<boolean>(false);

  // Half-Adder & Full-Adder single-bit switches
  const [bitA, setBitA] = useState<0 | 1>(1);
  const [bitB, setBitB] = useState<0 | 1>(1);
  const [bitCin, setBitCin] = useState<0 | 1>(0);

  // 4-Bit Ripple-Carry Adder state (A3..A0, B3..B0, C0)
  const [aBits, setABits] = useState<[0 | 1, 0 | 1, 0 | 1, 0 | 1]>([0, 1, 1, 1]); // 0111 = 7
  const [bBits, setBBits] = useState<[0 | 1, 0 | 1, 0 | 1, 0 | 1]>([0, 0, 1, 1]); // 0011 = 3
  const [c0Bit, setC0Bit] = useState<0 | 1>(0);

  // 4-to-1 MUX state (D0..D3, S1, S0)
  const [muxD, setMuxD] = useState<[0 | 1, 0 | 1, 0 | 1, 0 | 1]>([1, 0, 1, 1]);
  const [muxS1, setMuxS1] = useState<0 | 1>(1);
  const [muxS0, setMuxS0] = useState<0 | 1>(0);

  useEffect(() => {
    if (externalHintToggle) {
      setHintActive(true);
    }
  }, [externalHintToggle]);

  // Gate-level calculations for Half-Adder & Full-Adder
  const haSum = (bitA ^ bitB) as 0 | 1;
  const haCarry = (bitA & bitB) as 0 | 1;

  const faXor1 = (bitA ^ bitB) as 0 | 1;
  const faAnd1 = (bitA & bitB) as 0 | 1;
  const faSum = (faXor1 ^ bitCin) as 0 | 1;
  const faAnd2 = (faXor1 & bitCin) as 0 | 1;
  const faCout = (faAnd1 | faAnd2) as 0 | 1;

  // Gate-level calculations for 4-Bit Ripple-Carry Adder (LSB index 3 in array -> bit 0)
  // Let's index bits cleanly: bitIndex 0 = LSB (A0), bitIndex 3 = MSB (A3)
  const A0 = aBits[3], A1 = aBits[2], A2 = aBits[1], A3 = aBits[0];
  const B0 = bBits[3], B1 = bBits[2], B2 = bBits[1], B3 = bBits[0];

  const evalFA = (a: 0 | 1, b: 0 | 1, cin: 0 | 1) => {
    const x1 = (a ^ b) as 0 | 1;
    const sum = (x1 ^ cin) as 0 | 1;
    const cout = ((a & b) | (x1 & cin)) as 0 | 1;
    return { sum, cout };
  };

  const stage0 = evalFA(A0, B0, c0Bit);
  const stage1 = evalFA(A1, B1, stage0.cout);
  const stage2 = evalFA(A2, B2, stage1.cout);
  const stage3 = evalFA(A3, B3, stage2.cout);

  const unsignedA = (A3 << 3) | (A2 << 2) | (A1 << 1) | A0;
  const unsignedB = (B3 << 3) | (B2 << 2) | (B1 << 1) | B0;
  const unsignedSum4 = (stage3.sum << 3) | (stage2.sum << 2) | (stage1.sum << 1) | stage0.sum;
  const unsignedTotal5 = (stage3.cout << 4) | unsignedSum4;

  const toSigned4 = (val: number) => (val >= 8 ? val - 16 : val);
  const signedOverflow = (stage2.cout ^ stage3.cout) === 1;

  // 4-to-1 MUX evaluation
  const selectedChannel = (muxS1 << 1) | muxS0; // 0, 1, 2, or 3
  const muxOut = muxD[selectedChannel];

  // Report state summary for AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (preset === 'half_adder') {
      onStateChange(
        `CombinationalCircuitLab [Half-Adder]: A=${bitA}, B=${bitB} -> Sum=${haSum}, Carry=${haCarry}`
      );
    } else if (preset === 'full_adder') {
      onStateChange(
        `CombinationalCircuitLab [Full-Adder]: A=${bitA}, B=${bitB}, Cin=${bitCin} -> Sum=${faSum}, Cout=${faCout}`
      );
    } else if (preset === 'ripple_4bit') {
      onStateChange(
        `CombinationalCircuitLab [4-Bit Ripple-Carry Adder]: A=${unsignedA} (${aBits.join(
          ''
        )}), B=${unsignedB} (${bBits.join('')}), Cin=${c0Bit} -> 4-bit Sum=${unsignedSum4}, Cout=${
          stage3.cout
        }, SignedOverflow=${signedOverflow}`
      );
    } else {
      onStateChange(
        `CombinationalCircuitLab [4-to-1 MUX]: Select=(S1=${muxS1}, S0=${muxS0} -> Channel D${selectedChannel}), D=[${muxD.join(
          ','
        )}] -> Output Y=${muxOut}`
      );
    }
  }, [
    preset,
    bitA,
    bitB,
    bitCin,
    haSum,
    haCarry,
    faSum,
    faCout,
    unsignedA,
    unsignedB,
    aBits,
    bBits,
    c0Bit,
    unsignedSum4,
    stage3.cout,
    signedOverflow,
    muxS1,
    muxS0,
    selectedChannel,
    muxD,
    muxOut,
    onStateChange,
  ]);

  const wireStroke = (bit: 0 | 1, highlighted = false) =>
    bit === 1
      ? highlighted
        ? '#fbbf24'
        : '#34d399'
      : 'rgba(100, 116, 139, 0.45)';

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 lg:p-6 space-y-5">
      {/* Header & 4-Preset Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div>
          <div className="text-xs font-mono text-sky-400 uppercase tracking-wider">
            Interactive Silicon Gate & Datapath Simulator · Chapter 10
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            Combinational Logic Circuits: Half-Adder, Full-Adder, 4-Bit Ripple-Carry & 4-to-1 MUX
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'half_adder' as const, label: '1. Half-Adder' },
            { id: 'full_adder' as const, label: '2. Full-Adder' },
            { id: 'ripple_4bit' as const, label: '3. 4-Bit Ripple-Carry' },
            { id: 'mux_4to1' as const, label: '4. 4-to-1 MUX' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPreset(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                preset === item.id
                  ? 'bg-sky-500 text-slate-950'
                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}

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
            <span>Gate Equation Hint: {hintActive ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Hardware Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live SVG Schematic Diagram (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="rounded-xl border border-slate-800 bg-[#090d16] p-4 overflow-x-auto">
            {preset === 'half_adder' && (
              <svg viewBox="0 0 600 300" className="w-full h-auto">
                {/* Input Nodes A and B */}
                <g
                  onClick={() => setBitA((p) => (p === 1 ? 0 : 1))}
                  className="cursor-pointer"
                >
                  <rect
                    x={25}
                    y={60}
                    width={56}
                    height={36}
                    rx={8}
                    fill={bitA ? '#064e3b' : '#0f172a'}
                    stroke={bitA ? '#34d399' : '#334155'}
                    strokeWidth={2}
                  />
                  <text x={53} y={83} textAnchor="middle" fill="#f8fafc" className="font-mono text-xs font-bold">
                    A = {bitA}
                  </text>
                </g>

                <g
                  onClick={() => setBitB((p) => (p === 1 ? 0 : 1))}
                  className="cursor-pointer"
                >
                  <rect
                    x={25}
                    y={190}
                    width={56}
                    height={36}
                    rx={8}
                    fill={bitB ? '#064e3b' : '#0f172a'}
                    stroke={bitB ? '#34d399' : '#334155'}
                    strokeWidth={2}
                  />
                  <text x={53} y={213} textAnchor="middle" fill="#f8fafc" className="font-mono text-xs font-bold">
                    B = {bitB}
                  </text>
                </g>

                {/* Wires from A and B to XOR and AND gates */}
                <path
                  d="M 81 78 L 240 78 M 140 78 L 140 195 L 240 195"
                  fill="none"
                  stroke={wireStroke(bitA)}
                  strokeWidth={3}
                />
                <path
                  d="M 81 208 L 180 208 L 180 102 L 240 102 M 180 208 L 240 220"
                  fill="none"
                  stroke={wireStroke(bitB)}
                  strokeWidth={3}
                />

                {/* XOR Gate Box (Sum) */}
                <rect
                  x={240}
                  y={60}
                  width={120}
                  height={60}
                  rx={10}
                  fill="#0f172a"
                  stroke="#38bdf8"
                  strokeWidth={2}
                />
                <text x={300} y={88} textAnchor="middle" fill="#38bdf8" className="font-mono text-sm font-bold">
                  XOR Gate
                </text>
                <text x={300} y={106} textAnchor="middle" fill="#94a3b8" className="font-mono text-[11px]">
                  Sum = A ⊕ B
                </text>

                {/* AND Gate Box (Carry) */}
                <rect
                  x={240}
                  y={178}
                  width={120}
                  height={60}
                  rx={10}
                  fill="#0f172a"
                  stroke="#fbbf24"
                  strokeWidth={2}
                />
                <text x={300} y={206} textAnchor="middle" fill="#fbbf24" className="font-mono text-sm font-bold">
                  AND Gate
                </text>
                <text x={300} y={224} textAnchor="middle" fill="#94a3b8" className="font-mono text-[11px]">
                  Carry = A · B
                </text>

                {/* Output Wires */}
                <line
                  x1={360}
                  y1={90}
                  x2={465}
                  y2={90}
                  stroke={wireStroke(haSum)}
                  strokeWidth={3.5}
                />
                <line
                  x1={360}
                  y1={208}
                  x2={465}
                  y2={208}
                  stroke={wireStroke(haCarry, hintActive)}
                  strokeWidth={3.5}
                />

                {/* Output Badges */}
                <rect
                  x={465}
                  y={68}
                  width={105}
                  height={44}
                  rx={8}
                  fill={haSum ? '#064e3b' : '#0f172a'}
                  stroke={haSum ? '#34d399' : '#334155'}
                  strokeWidth={2}
                />
                <text x={517} y={95} textAnchor="middle" fill="#f8fafc" className="font-mono text-sm font-bold">
                  SUM = {haSum}
                </text>

                <rect
                  x={465}
                  y={186}
                  width={105}
                  height={44}
                  rx={8}
                  fill={haCarry ? '#78350f' : '#0f172a'}
                  stroke={haCarry ? '#fbbf24' : '#334155'}
                  strokeWidth={2}
                />
                <text x={517} y={213} textAnchor="middle" fill="#f8fafc" className="font-mono text-sm font-bold">
                  CARRY = {haCarry}
                </text>
              </svg>
            )}

            {preset === 'full_adder' && (
              <svg viewBox="0 0 640 340" className="w-full h-auto">
                {/* 3 Input Switches: A, B, Cin */}
                {[
                  { label: 'A', val: bitA, y: 45, toggle: () => setBitA((p) => (p ? 0 : 1)) },
                  { label: 'B', val: bitB, y: 125, toggle: () => setBitB((p) => (p ? 0 : 1)) },
                  { label: 'Cin', val: bitCin, y: 235, toggle: () => setBitCin((p) => (p ? 0 : 1)) },
                ].map((inp) => (
                  <g key={inp.label} onClick={inp.toggle} className="cursor-pointer">
                    <rect
                      x={20}
                      y={inp.y}
                      width={64}
                      height={34}
                      rx={7}
                      fill={inp.val ? '#064e3b' : '#0f172a'}
                      stroke={inp.val ? '#34d399' : '#334155'}
                      strokeWidth={2}
                    />
                    <text
                      x={52}
                      y={inp.y + 22}
                      textAnchor="middle"
                      fill="#f8fafc"
                      className="font-mono text-xs font-bold"
                    >
                      {inp.label} = {inp.val}
                    </text>
                  </g>
                ))}

                {/* Stage 1 Wires (A, B -> XOR1 & AND1) */}
                <path
                  d="M 84 62 L 155 62 M 115 62 L 115 165 L 155 165"
                  fill="none"
                  stroke={wireStroke(bitA)}
                  strokeWidth={2.8}
                />
                <path
                  d="M 84 142 L 135 142 L 135 82 L 155 82 M 135 142 L 135 185 L 155 185"
                  fill="none"
                  stroke={wireStroke(bitB)}
                  strokeWidth={2.8}
                />

                {/* XOR 1 (A ^ B) */}
                <rect x={155} y={48} width={96} height={46} rx={8} fill="#0f172a" stroke="#38bdf8" strokeWidth={2} />
                <text x={203} y={70} textAnchor="middle" fill="#38bdf8" className="font-mono text-xs font-bold">
                  XOR₁ (A⊕B)
                </text>
                <text x={203} y={85} textAnchor="middle" fill="#e2e8f0" className="font-mono text-[11px]">
                  out = {faXor1}
                </text>

                {/* AND 1 (A & B) -> Generate Carry */}
                <rect x={155} y={152} width={96} height={46} rx={8} fill="#0f172a" stroke="#fbbf24" strokeWidth={2} />
                <text x={203} y={174} textAnchor="middle" fill="#fbbf24" className="font-mono text-xs font-bold">
                  AND₁ (A·B)
                </text>
                <text x={203} y={189} textAnchor="middle" fill="#e2e8f0" className="font-mono text-[11px]">
                  G = {faAnd1}
                </text>

                {/* Intermediate Wires to XOR 2 and AND 2 */}
                <path
                  d="M 251 71 L 320 71 M 285 71 L 285 240 L 320 240"
                  fill="none"
                  stroke={wireStroke(faXor1)}
                  strokeWidth={2.8}
                />
                <path
                  d="M 84 252 L 300 252 L 300 91 L 320 91 M 300 252 L 320 260"
                  fill="none"
                  stroke={wireStroke(bitCin)}
                  strokeWidth={2.8}
                />

                {/* XOR 2 (Sum = (A^B)^Cin) */}
                <rect x={320} y={56} width={110} height={48} rx={8} fill="#0f172a" stroke="#38bdf8" strokeWidth={2} />
                <text x={375} y={78} textAnchor="middle" fill="#38bdf8" className="font-mono text-xs font-bold">
                  XOR₂ (Sum)
                </text>
                <text x={375} y={94} textAnchor="middle" fill="#94a3b8" className="font-mono text-[10px]">
                  (A⊕B) ⊕ Cin
                </text>

                {/* AND 2 ((A^B) & Cin) -> Propagate Carry */}
                <rect x={320} y={226} width={110} height={48} rx={8} fill="#0f172a" stroke="#fbbf24" strokeWidth={2} />
                <text x={375} y={248} textAnchor="middle" fill="#fbbf24" className="font-mono text-xs font-bold">
                  AND₂ (Prop)
                </text>
                <text x={375} y={264} textAnchor="middle" fill="#e2e8f0" className="font-mono text-[10px]">
                  (A⊕B)·Cin = {faAnd2}
                </text>

                {/* Wires into Final OR Gate for Cout */}
                <path
                  d="M 251 175 L 455 175"
                  fill="none"
                  stroke={wireStroke(faAnd1, hintActive)}
                  strokeWidth={2.8}
                />
                <path
                  d="M 430 250 L 442 250 L 442 195 L 455 195"
                  fill="none"
                  stroke={wireStroke(faAnd2, hintActive)}
                  strokeWidth={2.8}
                />

                {/* OR Gate (Cout) */}
                <rect x={455} y={162} width={82} height={46} rx={8} fill="#0f172a" stroke="#f472b6" strokeWidth={2} />
                <text x={496} y={184} textAnchor="middle" fill="#f472b6" className="font-mono text-xs font-bold">
                  OR (Cout)
                </text>
                <text x={496} y={199} textAnchor="middle" fill="#e2e8f0" className="font-mono text-[10px]">
                  G + P·Cin
                </text>

                {/* Final Output Wires & Badges */}
                <line x1={430} y1={80} x2={548} y2={80} stroke={wireStroke(faSum)} strokeWidth={3.5} />
                <line x1={537} y1={185} x2={548} y2={185} stroke={wireStroke(faCout, hintActive)} strokeWidth={3.5} />

                <rect
                  x={548}
                  y={60}
                  width={76}
                  height={40}
                  rx={8}
                  fill={faSum ? '#064e3b' : '#0f172a'}
                  stroke={faSum ? '#34d399' : '#334155'}
                  strokeWidth={2}
                />
                <text x={586} y={85} textAnchor="middle" fill="#f8fafc" className="font-mono text-xs font-bold">
                  SUM = {faSum}
                </text>

                <rect
                  x={548}
                  y={165}
                  width={76}
                  height={40}
                  rx={8}
                  fill={faCout ? '#78350f' : '#0f172a'}
                  stroke={faCout ? '#fbbf24' : '#334155'}
                  strokeWidth={2}
                />
                <text x={586} y={190} textAnchor="middle" fill="#f8fafc" className="font-mono text-xs font-bold">
                  Cout = {faCout}
                </text>
              </svg>
            )}

            {preset === 'ripple_4bit' && (
              <div className="space-y-4 py-2">
                <div className="text-xs font-mono text-slate-400 flex items-center justify-between">
                  <span>4 Full-Adder Stages Chained MSB (Bit 3) ← LSB (Bit 0)</span>
                  <span className="text-amber-300">
                    Critical Path Delay = 4 × (2 Gate Delays) = 8 τ_gate
                  </span>
                </div>

                {/* 4 Full-Adder Blocks Visual Chain (Displayed MSB Bit 3 on Left to LSB Bit 0 on Right) */}
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { bit: 3, a: A3, b: B3, cin: stage2.cout, out: stage3, arrIdx: 0 },
                    { bit: 2, a: A2, b: B2, cin: stage1.cout, out: stage2, arrIdx: 1 },
                    { bit: 1, a: A1, b: B1, cin: stage0.cout, out: stage1, arrIdx: 2 },
                    { bit: 0, a: A0, b: B0, cin: c0Bit, out: stage0, arrIdx: 3 },
                  ].map((st) => (
                    <div
                      key={st.bit}
                      className="rounded-xl border border-slate-800 bg-slate-900/80 p-3 space-y-2.5 text-center"
                    >
                      <div className="text-xs font-mono font-bold text-sky-400">
                        FA Stage {st.bit} (2^{st.bit})
                      </div>

                      {/* Clickable A_i and B_i Bit Switches */}
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setABits((prev) => {
                              const next = [...prev] as [0 | 1, 0 | 1, 0 | 1, 0 | 1];
                              next[st.arrIdx] = next[st.arrIdx] ? 0 : 1;
                              return next;
                            })
                          }
                          className={`py-1.5 rounded font-mono text-xs font-bold border ${
                            st.a
                              ? 'bg-emerald-950/80 border-emerald-400 text-emerald-300'
                              : 'bg-slate-950 border-slate-800 text-slate-400'
                          }`}
                        >
                          A{st.bit}={st.a}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setBBits((prev) => {
                              const next = [...prev] as [0 | 1, 0 | 1, 0 | 1, 0 | 1];
                              next[st.arrIdx] = next[st.arrIdx] ? 0 : 1;
                              return next;
                            })
                          }
                          className={`py-1.5 rounded font-mono text-xs font-bold border ${
                            st.b
                              ? 'bg-sky-950/80 border-sky-400 text-sky-300'
                              : 'bg-slate-950 border-slate-800 text-slate-400'
                          }`}
                        >
                          B{st.bit}={st.b}
                        </button>
                      </div>

                      {/* Carry-In */}
                      <div className="text-[11px] font-mono text-slate-400">
                        C_{st.bit} (in) ={' '}
                        <span className={st.cin ? 'text-amber-300 font-bold' : 'text-slate-500'}>
                          {st.cin}
                        </span>
                      </div>

                      {/* Full Adder Core */}
                      <div className="py-2 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs">
                        <div className="text-emerald-400 font-bold">S{st.bit} = {st.out.sum}</div>
                        <div
                          className={`text-[11px] mt-0.5 ${
                            st.out.cout ? 'text-amber-300 font-bold' : 'text-slate-500'
                          }`}
                        >
                          ← C_{st.bit + 1} = {st.out.cout}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Carry Ripple Banner */}
                <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <div>
                    Carry Chain:{' '}
                    <span className="text-amber-300">
                      C₄={stage3.cout} ← C₃={stage2.cout} ← C₂={stage1.cout} ← C₁={stage0.cout} ←
                      C₀={c0Bit}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setC0Bit((p) => (p ? 0 : 1))}
                    className="px-2.5 py-1 rounded bg-slate-950 border border-slate-700 text-slate-200 hover:border-sky-400"
                  >
                    Toggle Initial C₀ = {c0Bit}
                  </button>
                </div>
              </div>
            )}

            {preset === 'mux_4to1' && (
              <svg viewBox="0 0 620 320" className="w-full h-auto">
                {/* 4 Data Input Switches D0..D3 */}
                {[0, 1, 2, 3].map((ch) => {
                  const yPos = 35 + ch * 55;
                  const isSelected = selectedChannel === ch;
                  const val = muxD[ch];
                  return (
                    <g key={ch}>
                      <g
                        onClick={() =>
                          setMuxD((prev) => {
                            const next = [...prev] as [0 | 1, 0 | 1, 0 | 1, 0 | 1];
                            next[ch] = next[ch] ? 0 : 1;
                            return next;
                          })
                        }
                        className="cursor-pointer"
                      >
                        <rect
                          x={25}
                          y={yPos}
                          width={78}
                          height={36}
                          rx={8}
                          fill={val ? '#064e3b' : '#0f172a'}
                          stroke={isSelected ? '#fbbf24' : val ? '#34d399' : '#334155'}
                          strokeWidth={isSelected ? 2.5 : 1.8}
                        />
                        <text
                          x={64}
                          y={yPos + 23}
                          textAnchor="middle"
                          fill="#f8fafc"
                          className="font-mono text-xs font-bold"
                        >
                          D{ch} = {val}
                        </text>
                      </g>

                      {/* Wire into MUX Trapezoid */}
                      <line
                        x1={103}
                        y1={yPos + 18}
                        x2={245}
                        y2={yPos + 18}
                        stroke={
                          isSelected
                            ? '#fbbf24'
                            : val
                            ? 'rgba(52, 211, 153, 0.45)'
                            : 'rgba(100, 116, 139, 0.35)'
                        }
                        strokeWidth={isSelected ? 4 : 2}
                      />
                    </g>
                  );
                })}

                {/* MUX Trapezoid Body */}
                <polygon
                  points="245,25 385,65 385,215 245,255"
                  fill="#0f172a"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                />
                <text x={315} y={125} textAnchor="middle" fill="#38bdf8" className="font-mono text-sm font-bold">
                  4-to-1 MUX
                </text>
                <text x={315} y={145} textAnchor="middle" fill="#fbbf24" className="font-mono text-xs font-bold">
                  Route: D{selectedChannel} → Y
                </text>

                {/* Active Internal Routing Path inside MUX */}
                <line
                  x1={245}
                  y1={35 + selectedChannel * 55 + 18}
                  x2={385}
                  y2={140}
                  stroke="#fbbf24"
                  strokeWidth={3.5}
                  strokeDasharray="5,4"
                />

                {/* Select Switches S1 and S0 at Bottom */}
                <g
                  onClick={() => setMuxS1((p) => (p ? 0 : 1))}
                  className="cursor-pointer"
                >
                  <rect
                    x={235}
                    y={270}
                    width={72}
                    height={34}
                    rx={7}
                    fill="#1e293b"
                    stroke="#fbbf24"
                    strokeWidth={2}
                  />
                  <text x={271} y={292} textAnchor="middle" fill="#fbbf24" className="font-mono text-xs font-bold">
                    S₁ = {muxS1}
                  </text>
                </g>
                <line x1={280} y1={245} x2={280} y2={270} stroke="#fbbf24" strokeWidth={2.5} />

                <g
                  onClick={() => setMuxS0((p) => (p ? 0 : 1))}
                  className="cursor-pointer"
                >
                  <rect
                    x={320}
                    y={270}
                    width={72}
                    height={34}
                    rx={7}
                    fill="#1e293b"
                    stroke="#fbbf24"
                    strokeWidth={2}
                  />
                  <text x={356} y={292} textAnchor="middle" fill="#fbbf24" className="font-mono text-xs font-bold">
                    S₀ = {muxS0}
                  </text>
                </g>
                <line x1={345} y1={226} x2={345} y2={270} stroke="#fbbf24" strokeWidth={2.5} />

                {/* Output Y */}
                <line
                  x1={385}
                  y1={140}
                  x2={480}
                  y2={140}
                  stroke={wireStroke(muxOut, true)}
                  strokeWidth={4}
                />
                <rect
                  x={480}
                  y={116}
                  width={110}
                  height={48}
                  rx={9}
                  fill={muxOut ? '#064e3b' : '#0f172a'}
                  stroke={muxOut ? '#34d399' : '#334155'}
                  strokeWidth={2.5}
                />
                <text x={535} y={145} textAnchor="middle" fill="#f8fafc" className="font-mono text-sm font-bold">
                  Y = D{selectedChannel} = {muxOut}
                </text>
              </svg>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between text-xs text-slate-400 px-1">
            <span>Click any input switch directly on the schematic to toggle 0 / 1 live.</span>
            <span className="font-mono text-emerald-400">Zero-memory combinational propagation</span>
          </div>
        </div>

        {/* Right: Boolean Equations, Truth Table & ALU Readout (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {preset === 'half_adder' && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Half-Adder Boolean Equations & Arithmetic Check
              </div>
              <MathBlock
                latex={`\\text{Sum} = A \\oplus B = ${bitA} \\oplus ${bitB} = ${haSum}, \\qquad \\text{Carry} = A \\cdot B = ${bitA} \\cdot ${bitB} = ${haCarry}`}
              />
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200">
                Decimal Check: {bitA} + {bitB} = {bitA + bitB} (Binary:{' '}
                <span className="text-amber-300 font-bold">{haCarry}</span>
                <span className="text-emerald-400 font-bold">{haSum}</span>₂)
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Why is it called a <strong className="text-slate-200">Half-Adder</strong>? Because
                it only adds two bits (A and B) and has no C_in input to receive a
                carry from a lower bit column!
              </p>
            </div>
          )}

          {preset === 'full_adder' && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                Full-Adder Gate Decomposition (Two Half-Adders + OR)
              </div>
              <MathBlock
                latex={`\\begin{aligned} \\text{Sum} &= A \\oplus B \\oplus C_{\\text{in}} = ${faSum} \\\\ C_{\\text{out}} &= (A \\cdot B) + C_{\\text{in}} \\cdot (A \\oplus B) = ${faCout} \\end{aligned}`}
              />
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono space-y-1">
                <div className="text-slate-300">
                  Carry Generate <span className="text-amber-300">G = A · B</span> = {faAnd1}
                </div>
                <div className="text-slate-300">
                  Carry Propagate <span className="text-sky-300">P = A ⊕ B</span> = {faXor1}
                </div>
                <div className="text-white font-bold pt-1 border-t border-slate-800">
                  Decimal Total: {bitA} + {bitB} + {bitCin} = {bitA + bitB + bitCin} (Binary:{' '}
                  {faCout}
                  {faSum}₂)
                </div>
              </div>
            </div>
          )}

          {preset === 'ripple_4bit' && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                4-Bit Ripple-Carry ALU Status & Overflow Detector
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-slate-400">Unsigned Addition</div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {unsignedA} + {unsignedB} + {c0Bit} = {unsignedTotal5}
                  </div>
                  <div className="text-[11px] text-emerald-400">
                    4-bit Sum = {unsignedSum4} (Cout={stage3.cout})
                  </div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                  <div className="text-slate-400">Signed 2's Complement</div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {toSigned4(unsignedA)} + {toSigned4(unsignedB)} + {c0Bit} ={' '}
                    {toSigned4(unsignedSum4)}
                  </div>
                  <div
                    className={`text-[11px] ${
                      signedOverflow ? 'text-rose-400 font-bold' : 'text-slate-400'
                    }`}
                  >
                    V = C₃ ⊕ C₄ = {stage2.cout} ⊕ {stage3.cout} = {signedOverflow ? '1 (OVERFLOW!)' : '0 (OK)'}
                  </div>
                </div>
              </div>

              {signedOverflow && (
                <div className="rounded-lg bg-rose-950/60 border border-rose-500/50 p-2.5 flex items-center gap-2 text-xs text-rose-200">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>
                    <strong>Signed Two's Complement Overflow!</strong> Carry into sign bit ($C_3 ={' '}
                    {stage2.cout}$) differs from Carry out of sign bit ($C_4 = {stage3.cout}$).
                  </span>
                </div>
              )}
            </div>
          )}

          {preset === 'mux_4to1' && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-400">
                4-to-1 Multiplexer (Hardware Switch Statement)
              </div>
              <MathBlock
                latex={`Y = \\overline{S_1}\\,\\overline{S_0}D_0 + \\overline{S_1}S_0 D_1 + S_1\\overline{S_0}D_2 + S_1 S_0 D_3`}
              />
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono space-y-1">
                <div className="text-amber-300 font-bold">
                  Select Address (S₁S₀)₂ = ({muxS1}
                  {muxS0})₂ = Channel {selectedChannel}
                </div>
                <div className="text-slate-300">
                  Active Term: D{selectedChannel} = {muxOut} → Output Y = {muxOut}
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Inside an x86-64 CPU, ALU adders, shifters, and bitwise units all compute in
                parallel every clock cycle—a <strong className="text-slate-200">Multiplexer</strong>{' '}
                controlled by the instruction opcode selects which result gets routed to the
                destination register!
              </p>
            </div>
          )}

          {/* Hint Explanation Card */}
          {hintActive && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-3.5 text-xs text-amber-200 space-y-1.5">
              <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                <Zap className="w-4 h-4" />
                <span>Hardware Propagation & Critical Path Insight</span>
              </div>
              <p className="leading-relaxed">
                Notice how a Combinational Circuit has no clock and no memory flip-flops: the moment
                you toggle an input switch, voltage waves ripple forward through the logic gates. In
                the 4-Bit Ripple-Carry Adder, Stage 3 cannot compute its final Sum until the carry
                ripples sequentially through Stages 0 → 1 → 2!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
