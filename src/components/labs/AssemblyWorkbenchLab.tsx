import React, { useState, useEffect } from 'react';
import {
  Code2,
  Cpu,
  Eye,
  RotateCcw,
  StepForward,
  Layers,
  ArrowRight,
  HardDrive,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface AssemblyWorkbenchLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

interface DualIsaStep {
  stepIndex: number;
  cppLine: string;
  riscvInstr: string;
  x86Instr: string;
  machineWordHex: string;
  formatType: 'I-Type' | 'R-Type' | 'S-Type';
  bitBreakdown: {
    immOrFunct7: string;
    rs2OrImm: string;
    rs1: string;
    funct3: string;
    rdOrImm: string;
    opcode: string;
  };
  changedReg: string;
  explanation: string;
  applyState: (prev: Record<string, number>) => Record<string, number>;
}

const DUAL_ISA_STEPS: DualIsaStep[] = [
  {
    stepIndex: 0,
    cppLine: 'int* base = (int*)0x1000; int h = 25;',
    riscvInstr: 'addi s0, x0, 0x1000  ; addi s1, x0, 25',
    x86Instr: 'mov rbx, 0x1000      ; mov rcx, 25',
    machineWordHex: '0x01900493',
    formatType: 'I-Type',
    bitBreakdown: {
      immOrFunct7: '000000011001 (imm=25)',
      rs2OrImm: '—',
      rs1: '00000 (x0)',
      funct3: '000 (ADDI)',
      rdOrImm: '01001 (s1/x9)',
      opcode: '0010011',
    },
    changedReg: 's1',
    explanation:
      'RISC-V uses x0 (hardwired to 0) + immediate in `addi` to load constants because there is no dedicated `mov` instruction; x86-64 writes the immediate directly via `mov`.',
    applyState: (prev) => ({
      ...prev,
      x0: 0,
      s0: 0x1000,
      s1: 25,
    }),
  },
  {
    stepIndex: 1,
    cppLine: 'int val3 = base[3]; // 32-bit int at offset 3*4 = 12',
    riscvInstr: 'lw t0, 12(s0)',
    x86Instr: 'mov eax, DWORD PTR [rbx + 12]',
    machineWordHex: '0x00C42283',
    formatType: 'I-Type',
    bitBreakdown: {
      immOrFunct7: '000000001100 (imm=12)',
      rs2OrImm: '—',
      rs1: '01000 (s0/x8)',
      funct3: '010 (LW)',
      rdOrImm: '00101 (t0/x5)',
      opcode: '0000011',
    },
    changedReg: 't0',
    explanation:
      'Because sizeof(int) == 4 bytes, base[3] lives at byte address 0x1000 + 3*4 = 0x100C (offset +12). `lw` loads 4 Little-Endian bytes into t0 / EAX (40).',
    applyState: (prev) => ({
      ...prev,
      t0: 40,
    }),
  },
  {
    stepIndex: 2,
    cppLine: 'int sum = h + val3; // 25 + 40 = 65',
    riscvInstr: 'add t1, s1, t0',
    x86Instr: 'lea edx, [rcx + rax]  ; or add eax, ecx',
    machineWordHex: '0x00548333',
    formatType: 'R-Type',
    bitBreakdown: {
      immOrFunct7: '0000000 (funct7)',
      rs2OrImm: '00101 (t0/x5)',
      rs1: '01001 (s1/x9)',
      funct3: '000 (ADD)',
      rdOrImm: '00110 (t1/x6)',
      opcode: '0110011',
    },
    changedReg: 't1',
    explanation:
      'RISC-V is a strict Load-Store ISA: arithmetic happens exclusively on 3 register operands (`add t1, s1, t0`). In x86-64, compilers often emit `lea edx, [rcx + rax]` to add two registers into a third register in 1 cycle without touching status flags!',
    applyState: (prev) => ({
      ...prev,
      t1: 65,
    }),
  },
  {
    stepIndex: 3,
    cppLine: 'base[8] = sum; // Store at offset 8*4 = 32 (0x1020)',
    riscvInstr: 'sw t1, 32(s0)',
    x86Instr: 'mov DWORD PTR [rbx + 32], edx',
    machineWordHex: '0x02642023',
    formatType: 'S-Type',
    bitBreakdown: {
      immOrFunct7: '0000001 (imm[11:5])',
      rs2OrImm: '00110 (t1/x6)',
      rs1: '01000 (s0/x8)',
      funct3: '010 (SW)',
      rdOrImm: '00000 (imm[4:0])',
      opcode: '0100011',
    },
    changedReg: 'MEM[0x1020]',
    explanation:
      'Stores the 32-bit word in t1 (65 = 0x00000041) to byte offset 8 * 4 = 32 (`0x1020`) in Little-Endian order: `[0x41, 0x00, 0x00, 0x00]`.',
    applyState: (prev) => ({
      ...prev,
      mem1020: 65,
    }),
  },
  {
    stepIndex: 4,
    cppLine: 'int8_t signedByte = *(int8_t*)0x1000; // 0xF4 (-12)',
    riscvInstr: 'lb t2, 0(s0)',
    x86Instr: 'movsx esi, BYTE PTR [rbx]',
    machineWordHex: '0x00040383',
    formatType: 'I-Type',
    bitBreakdown: {
      immOrFunct7: '000000000000 (imm=0)',
      rs2OrImm: '—',
      rs1: '01000 (s0/x8)',
      funct3: '000 (LB)',
      rdOrImm: '00111 (t2/x7)',
      opcode: '0000011',
    },
    changedReg: 't2',
    explanation:
      '`lb` (Load Byte Signed) and x86 `movsx` inspect bit 7 of byte `0xF4` (11110100_2). Because bit 7 is 1, hardware copies 1 across bits [31:8], yielding `0xFFFFFFF4` (-12).',
    applyState: (prev) => ({
      ...prev,
      t2: -12,
    }),
  },
  {
    stepIndex: 5,
    cppLine: 'uint8_t unsignedByte = *(uint8_t*)0x1000; // 0xF4 (244)',
    riscvInstr: 'lbu t3, 0(s0)        ; addi x0, t3, 99 (x0 stays 0!)',
    x86Instr: 'movzx edi, BYTE PTR [rbx]',
    machineWordHex: '0x00044E03',
    formatType: 'I-Type',
    bitBreakdown: {
      immOrFunct7: '000000000000 (imm=0)',
      rs2OrImm: '—',
      rs1: '01000 (s0/x8)',
      funct3: '100 (LBU)',
      rdOrImm: '11100 (t3/x28)',
      opcode: '0000011',
    },
    changedReg: 't3',
    explanation:
      '`lbu` (Load Byte Unsigned) and x86 `movzx` zero-extend bits [31:8] to 0, yielding `0x000000F4` (+244). Also notice that attempting to write to `x0` is silently discarded in silicon.',
    applyState: (prev) => ({
      ...prev,
      t3: 244,
      x0: 0,
    }),
  },
];

export const AssemblyWorkbenchLab: React.FC<AssemblyWorkbenchLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<'dual_isa' | 'endian_offset'>('dual_isa');
  const [showHint, setShowHint] = useState<boolean>(false);

  // Tab 1 state
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [regState, setRegState] = useState<Record<string, number>>(() =>
    DUAL_ISA_STEPS[0].applyState({
      x0: 0,
      s0: 0x1000,
      s1: 0,
      t0: 0,
      t1: 0,
      t2: 0,
      t3: 0,
      mem1020: 0,
    })
  );

  // Tab 2 state: Endianness & Base + Offset Array Calculator
  const [wordHexInput, setWordHexInput] = useState<string>('8004FF12');
  const [endianMode, setEndianMode] = useState<'little' | 'big'>('little');
  const [arrayIndex, setArrayIndex] = useState<number>(3);
  const [elementSize, setElementSize] = useState<1 | 2 | 4 | 8>(4);
  const [selectedByteIdx, setSelectedByteIdx] = useState<number>(0);

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHint(externalHintToggle);
    }
  }, [externalHintToggle]);

  const currentStep = DUAL_ISA_STEPS[currentStepIdx];

  const advanceStep = () => {
    const nextIdx = (currentStepIdx + 1) % DUAL_ISA_STEPS.length;
    if (nextIdx === 0) {
      resetDualIsa();
    } else {
      setCurrentStepIdx(nextIdx);
      setRegState((prev) => DUAL_ISA_STEPS[nextIdx].applyState(prev));
    }
  };

  const resetDualIsa = () => {
    setCurrentStepIdx(0);
    setRegState(
      DUAL_ISA_STEPS[0].applyState({
        x0: 0,
        s0: 0x1000,
        s1: 0,
        t0: 0,
        t1: 0,
        t2: 0,
        t3: 0,
        mem1020: 0,
      })
    );
  };

  // Parse 32-bit word for Tab 2
  const sanitizedHex = wordHexInput.replace(/[^0-9a-fA-F]/g, '').padStart(8, '0').slice(-8);
  const wordValUnsigned = parseInt(sanitizedHex, 16) >>> 0;
  const b0 = wordValUnsigned & 0xff; // LSB
  const b1 = (wordValUnsigned >>> 8) & 0xff;
  const b2 = (wordValUnsigned >>> 16) & 0xff;
  const b3 = (wordValUnsigned >>> 24) & 0xff; // MSB

  const memoryBytes =
    endianMode === 'little' ? [b0, b1, b2, b3] : [b3, b2, b1, b0];

  const inspectedByte = memoryBytes[selectedByteIdx] ?? b0;
  const signBit = (inspectedByte >> 7) & 1;
  const lbSigned32 =
    signBit === 1 ? ((0xffffff00 | inspectedByte) >>> 0) : inspectedByte;
  const lbSignedDec = signBit === 1 ? inspectedByte - 256 : inspectedByte;
  const lbuUnsigned32 = inspectedByte & 0xff;

  const baseAddr = 0x1000;
  const byteOffset = arrayIndex * elementSize;
  const effectiveAddr = baseAddr + byteOffset;

  useEffect(() => {
    if (onStateChange) {
      onStateChange(
        `AssemblyWorkbenchLab [${activeTab}]: Step=${currentStepIdx + 1} (${
          currentStep.riscvInstr
        } / ${currentStep.x86Instr}), Endian=${endianMode}, Word=0x${sanitizedHex.toUpperCase()}, Base+Offset=0x${effectiveAddr
          .toString(16)
          .toUpperCase()} (offset=${byteOffset})`
      );
    }
  }, [
    activeTab,
    currentStepIdx,
    currentStep.riscvInstr,
    currentStep.x86Instr,
    endianMode,
    sanitizedHex,
    effectiveAddr,
    byteOffset,
    onStateChange,
  ]);

  const registerRows = [
    { riscv: 'x0 (zero)', x86: '— (Hardwired 0)', key: 'x0', readOnly: true },
    { riscv: 's0 (x8)', x86: 'RBX (Base Ptr)', key: 's0', readOnly: false },
    { riscv: 's1 (x9)', x86: 'RCX (ECX)', key: 's1', readOnly: false },
    { riscv: 't0 (x5)', x86: 'RAX (EAX)', key: 't0', readOnly: false },
    { riscv: 't1 (x6)', x86: 'RDX (EDX)', key: 't1', readOnly: false },
    { riscv: 't2 (x7)', x86: 'RSI (ESI)', key: 't2', readOnly: false },
    { riscv: 't3 (x28)', x86: 'RDI (EDI)', key: 't3', readOnly: false },
  ];

  return (
    <div className="space-y-5 text-slate-200">
      {/* Top Bar: Tabs & Hint Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/90 border border-slate-800 p-3 rounded-lg">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('dual_isa')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
              activeTab === 'dual_isa'
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            Tab 1: Dual-ISA Stepper (RISC-V ↔ x86-64)
          </button>

          <button
            onClick={() => setActiveTab('endian_offset')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
              activeTab === 'endian_offset'
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Tab 2: Little-Endian RAM & Base+Offset Array Lab
          </button>
        </div>

        <button
          onClick={() => setShowHint((h) => !h)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono border transition-colors cursor-pointer ${
            showHint
              ? 'bg-amber-500/20 border-amber-400 text-amber-200'
              : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-600'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          {showHint ? 'Hide ISA Bitfields & Offset Hints' : 'Hint Toggle (Encoding & Endian Arrows)'}
        </button>
      </div>

      {/* ====================================================================
          TAB 1: DUAL-ISA INSTRUCTION STEPPER (RISC-V + x86-64 SIDE-BY-SIDE)
         ==================================================================== */}
      {activeTab === 'dual_isa' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/70 border border-slate-800 p-3.5 rounded-lg">
            <div className="flex items-center gap-2">
              <button
                onClick={advanceStep}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-semibold transition-colors cursor-pointer"
              >
                <StepForward className="w-4 h-4" />
                Step Instruction ({currentStepIdx + 1} / {DUAL_ISA_STEPS.length})
              </button>
              <button
                onClick={resetDualIsa}
                className="flex items-center gap-1.5 px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-mono text-xs transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Trace
              </button>
            </div>

            <div className="text-xs font-mono text-amber-300">
              Active C++ Statement: <code className="text-slate-100">{currentStep.cppLine}</code>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left 7 Cols: Side-by-Side RISC-V vs x86-64 Listing */}
            <div className="lg:col-span-7 bg-slate-950/90 border border-slate-800 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-cyan-400 font-semibold uppercase">
                  Synchronized C++20 / RISC-V (RV32I) / x86-64 (Intel) Trace
                </span>
                <span className="text-slate-400">Click any line to inspect</span>
              </div>

              <div className="space-y-2">
                {DUAL_ISA_STEPS.map((st, idx) => {
                  const isActive = idx === currentStepIdx;
                  return (
                    <button
                      key={st.stepIndex}
                      type="button"
                      onClick={() => {
                        setCurrentStepIdx(idx);
                        let state: Record<string, number> = {
                          x0: 0,
                          s0: 0x1000,
                          s1: 0,
                          t0: 0,
                          t1: 0,
                          t2: 0,
                          t3: 0,
                          mem1020: 0,
                        };
                        for (let k = 0; k <= idx; k++) {
                          state = DUAL_ISA_STEPS[k].applyState(state);
                        }
                        setRegState(state);
                      }}
                      className={`w-full text-left p-3 rounded-lg border font-mono text-xs transition-all cursor-pointer ${
                        isActive
                          ? 'bg-cyan-950/50 border-cyan-400 shadow-sm'
                          : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                        <span>
                          0{idx + 1}. C++: <strong className="text-slate-200">{st.cppLine}</strong>
                        </span>
                        <span className="text-amber-300">{st.machineWordHex}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-800/80">
                        <div>
                          <span className="text-[10px] text-emerald-400 uppercase block">
                            RISC-V (Load-Store):
                          </span>
                          <span className="text-emerald-200 font-semibold">{st.riscvInstr}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-purple-400 uppercase block">
                            x86-64 (Intel Syntax):
                          </span>
                          <span className="text-purple-200 font-semibold">{st.x86Instr}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="p-3 rounded bg-slate-900 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                <strong className="text-cyan-300 font-mono">ISA Micro-Analysis: </strong>
                {currentStep.explanation}
              </div>
            </div>

            {/* Right 5 Cols: Mapped Register File (RISC-V <-> x86-64) */}
            <div className="lg:col-span-5 bg-slate-950/90 border border-slate-800 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-emerald-400 font-semibold uppercase flex items-center gap-1.5">
                  <Cpu className="w-4 h-4" />
                  Live Dual-ISA Register Bank
                </span>
                <span className="text-slate-400">x0 Locked at 0</span>
              </div>

              <div className="space-y-1.5 font-mono text-xs">
                {registerRows.map((r) => {
                  const rawVal = regState[r.key] ?? 0;
                  const unsigned32 = rawVal >>> 0;
                  const isHighlighted = currentStep.changedReg === r.key;
                  return (
                    <div
                      key={r.key}
                      className={`p-2.5 rounded border flex items-center justify-between transition-colors ${
                        isHighlighted
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : r.readOnly
                          ? 'bg-slate-950 border-slate-800/80 text-slate-500'
                          : 'bg-slate-900 border-slate-800 text-slate-200'
                      }`}
                    >
                      <div>
                        <span className="font-bold text-cyan-300">{r.riscv}</span>
                        <span className="mx-1.5 text-slate-600">↔</span>
                        <span className="text-purple-300">{r.x86}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold">
                          0x{unsigned32.toString(16).toUpperCase().padStart(8, '0')}
                        </span>
                        <span className="ml-2 text-[11px] text-slate-400">({rawVal})</span>
                      </div>
                    </div>
                  );
                })}

                {/* RAM [0x100C] and [0x1020] watch */}
                <div className="pt-2 border-t border-slate-800 space-y-1.5">
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">RAM[0x1000] (Byte 0 = 0xF4):</span>
                    <span className="text-amber-300 font-bold">0x000000F4 (-12 / 244)</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                    <span className="text-slate-400">RAM[0x100C] (base[3]):</span>
                    <span className="text-cyan-300 font-bold">0x00000028 (40)</span>
                  </div>
                  <div
                    className={`p-2 rounded border flex items-center justify-between ${
                      currentStep.changedReg === 'MEM[0x1020]'
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    <span>RAM[0x1020] (base[8]):</span>
                    <span className="font-bold">
                      0x{(regState.mem1020 >>> 0).toString(16).toUpperCase().padStart(8, '0')} (
                      {regState.mem1020})
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Hint Toggle for Tab 1: RISC-V 32-Bit Machine Encoding Slice */}
          {showHint && (
            <div className="p-4 rounded-lg bg-amber-950/30 border border-amber-500/40 space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between text-amber-300 font-bold uppercase">
                <span>
                  32-Bit RISC-V Machine Code Bit-Field Breakdown ({currentStep.formatType})
                </span>
                <span>Hex Word: {currentStep.machineWordHex}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center">
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Bits [31:20/25]</div>
                  <div className="text-amber-300 font-bold mt-0.5">
                    {currentStep.bitBreakdown.immOrFunct7}
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">rs2 [24:20]</div>
                  <div className="text-purple-300 font-bold mt-0.5">
                    {currentStep.bitBreakdown.rs2OrImm}
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">rs1 [19:15]</div>
                  <div className="text-cyan-300 font-bold mt-0.5">
                    {currentStep.bitBreakdown.rs1}
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">funct3 [14:12]</div>
                  <div className="text-emerald-300 font-bold mt-0.5">
                    {currentStep.bitBreakdown.funct3}
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">rd/imm [11:7]</div>
                  <div className="text-cyan-200 font-bold mt-0.5">
                    {currentStep.bitBreakdown.rdOrImm}
                  </div>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">opcode [6:0]</div>
                  <div className="text-rose-300 font-bold mt-0.5">
                    {currentStep.bitBreakdown.opcode}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          TAB 2: LITTLE-ENDIAN BYTE-ADDRESSABLE RAM & ARRAY OFFSET LAB
         ==================================================================== */}
      {activeTab === 'endian_offset' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left 6 Cols: 32-Bit Word Endianness & Sign/Zero Extension Explorer */}
            <div className="lg:col-span-6 bg-slate-950/90 border border-slate-800 rounded-lg p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold flex items-center gap-1.5">
                  <HardDrive className="w-4 h-4" />
                  32-Bit Word Endianness & lb vs. lbu Sign Extension
                </h4>

                <div className="flex items-center gap-1.5 font-mono text-xs">
                  <button
                    onClick={() => setEndianMode('little')}
                    className={`px-2.5 py-1 rounded border cursor-pointer ${
                      endianMode === 'little'
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    Little-Endian (x86 / RISC-V)
                  </button>
                  <button
                    onClick={() => setEndianMode('big')}
                    className={`px-2.5 py-1 rounded border cursor-pointer ${
                      endianMode === 'big'
                        ? 'bg-purple-500/20 border-purple-400 text-purple-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    Big-Endian (Network)
                  </button>
                </div>
              </div>

              {/* Word Input & Quick Presets */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded bg-slate-900 border border-slate-800 font-mono text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">32-Bit Word: 0x</span>
                  <input
                    type="text"
                    maxLength={8}
                    value={wordHexInput}
                    onChange={(e) => setWordHexInput(e.target.value.toUpperCase())}
                    className="w-28 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-amber-300 font-bold"
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  {['8004FF12', '12345678', 'DEADBEEF'].map((presetHex) => (
                    <button
                      key={presetHex}
                      type="button"
                      onClick={() => setWordHexInput(presetHex)}
                      className="px-2 py-1 rounded bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 cursor-pointer"
                    >
                      0x{presetHex}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4 Individual Memory Bytes at 0x1000..0x1003 */}
              <div className="space-y-2">
                <div className="text-xs font-mono text-slate-400 flex items-center justify-between">
                  <span>
                    Byte-Addressable RAM Layout (Click any byte to test <code>lb</code> vs.{' '}
                    <code>lbu</code>):
                  </span>
                  <span className="text-emerald-300">
                    {endianMode === 'little'
                      ? 'LSB stored at lowest address (0x1000)'
                      : 'MSB stored at lowest address (0x1000)'}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 font-mono text-xs">
                  {memoryBytes.map((byteVal, idx) => {
                    const addrHex = `0x${(0x1000 + idx).toString(16).toUpperCase()}`;
                    const isSelected = selectedByteIdx === idx;
                    const roleLabel =
                      endianMode === 'little'
                        ? idx === 0
                          ? 'LSB [7:0]'
                          : idx === 3
                          ? 'MSB [31:24]'
                          : `Bits [${idx * 8 + 7}:${idx * 8}]`
                        : idx === 0
                        ? 'MSB [31:24]'
                        : idx === 3
                        ? 'LSB [7:0]'
                        : `Byte ${idx}`;

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedByteIdx(idx)}
                        className={`p-3 rounded-lg border text-center transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                            : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="text-[10px] text-slate-400">{addrHex}</div>
                        <div className="text-base font-bold text-amber-300 my-1">
                          0x{byteVal.toString(16).toUpperCase().padStart(2, '0')}
                        </div>
                        <div className="text-[10px] text-cyan-300">{roleLabel}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Signed lb (movsx) vs Unsigned lbu (movzx) Comparison */}
              <div className="p-3 rounded bg-slate-900/90 border border-slate-800 space-y-2 font-mono text-xs">
                <div className="text-slate-300 font-semibold">
                  Loading Byte at 0x{(0x1000 + selectedByteIdx).toString(16).toUpperCase()} (0x
                  {inspectedByte.toString(16).toUpperCase().padStart(2, '0')} ={' '}
                  {inspectedByte.toString(2).padStart(8, '0')}_2, Sign Bit = {signBit}):
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
                    <div className="text-[11px] text-rose-300 font-bold">
                      Signed: lb t0, {selectedByteIdx}(s0) / movsx
                    </div>
                    <div className="text-sm font-bold text-slate-100 mt-1">
                      0x{lbSigned32.toString(16).toUpperCase().padStart(8, '0')} ({lbSignedDec})
                    </div>
                  </div>
                  <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
                    <div className="text-[11px] text-emerald-300 font-bold">
                      Unsigned: lbu t0, {selectedByteIdx}(s0) / movzx
                    </div>
                    <div className="text-sm font-bold text-slate-100 mt-1">
                      0x{lbuUnsigned32.toString(16).toUpperCase().padStart(8, '0')} (
                      {lbuUnsigned32})
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 6 Cols: Interactive Base + Offset Array Address Calculator */}
            <div className="lg:col-span-6 bg-slate-950/90 border border-slate-800 rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono uppercase tracking-wider text-cyan-400 font-semibold">
                  Base + Offset Array Indexing Calculator (A[i])
                </h4>
                <span className="text-xs font-mono text-slate-400">Base s0 / RBX = 0x1000</span>
              </div>

              <div className="space-y-3 font-mono text-xs bg-slate-900/90 border border-slate-800 p-3 rounded">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Array Index (i = {arrayIndex}):</span>
                  <input
                    type="range"
                    min={0}
                    max={7}
                    step={1}
                    value={arrayIndex}
                    onChange={(e) => setArrayIndex(Number(e.target.value))}
                    className="w-40 accent-cyan-400"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-300">Element Size sizeof(T):</span>
                  <div className="flex items-center gap-1.5">
                    {[
                      { sz: 1 as const, label: '1B (uint8)' },
                      { sz: 2 as const, label: '2B (int16)' },
                      { sz: 4 as const, label: '4B (int32/float)' },
                      { sz: 8 as const, label: '8B (int64/double)' },
                    ].map((opt) => (
                      <button
                        key={opt.sz}
                        type="button"
                        onClick={() => setElementSize(opt.sz)}
                        className={`px-2.5 py-1 rounded border cursor-pointer ${
                          elementSize === opt.sz
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                  <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
                    <div className="text-[10px] text-emerald-400 uppercase">
                      RISC-V Instruction:
                    </div>
                    <div className="text-sm font-bold text-emerald-200 mt-0.5">
                      {elementSize === 1
                        ? `lbu t0, ${byteOffset}(s0)`
                        : elementSize === 2
                        ? `lh t0, ${byteOffset}(s0)`
                        : elementSize === 4
                        ? `lw t0, ${byteOffset}(s0)`
                        : `ld t0, ${byteOffset}(s0)`}
                    </div>
                  </div>
                  <div className="p-2.5 rounded bg-slate-950 border border-slate-800">
                    <div className="text-[10px] text-purple-400 uppercase">
                      x86-64 Scaled Index Addressing:
                    </div>
                    <div className="text-sm font-bold text-purple-200 mt-0.5">
                      mov eax, [rbx + {arrayIndex}*{elementSize}]
                    </div>
                  </div>
                </div>
              </div>

              {/* Visual Array Slot Grid */}
              <div className="space-y-1.5 font-mono text-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span>
                    Effective Byte Address: <strong className="text-cyan-300">0x{effectiveAddr.toString(16).toUpperCase()}</strong> (Offset = +{byteOffset} bytes)
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => {
                    const slotAddr = baseAddr + idx * elementSize;
                    const isTarget = idx === arrayIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setArrayIndex(idx)}
                        className={`p-2.5 rounded border text-left transition-all cursor-pointer ${
                          isTarget
                            ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px]">
                          <span>A[{idx}]</span>
                          <span className="text-amber-300">+{idx * elementSize}B</span>
                        </div>
                        <div className="font-bold text-slate-100 mt-0.5">
                          0x{slotAddr.toString(16).toUpperCase()}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {elementSize} bytes aligned
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {showHint && (
            <div className="p-4 rounded-lg bg-amber-950/30 border border-amber-500/40 space-y-2">
              <div className="text-xs font-mono uppercase tracking-wider text-amber-300 font-semibold flex items-center gap-2">
                <span>Effective Address Law & Little-Endian Byte Ordering</span>
                <ArrowRight className="w-3.5 h-3.5" />
                <span>LSB at Base + 0, MSB at Base + 3</span>
              </div>
              <div className="bg-slate-950/80 p-3 rounded border border-slate-800">
                <MathBlock
                  latex="\\text{Effective Address}(A[i]) = \\text{Base} + i \\times \\text{sizeof}(T) = \\text{0x1000} + "
                  displayMode={false}
                />
                <span className="font-mono text-sm text-cyan-300 ml-2">
                  {arrayIndex} × {elementSize} = 0x{effectiveAddr.toString(16).toUpperCase()} (+
                  {byteOffset} bytes)
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AssemblyWorkbenchLab;
