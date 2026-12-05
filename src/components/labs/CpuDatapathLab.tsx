import React, { useState, useEffect } from 'react';
import {
  Cpu,
  Eye,
  Play,
  Pause,
  RotateCcw,
  StepForward,
  FastForward,
  ArrowRight,
  HardDrive,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface CpuDatapathLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type CpuPhase = 'FETCH' | 'DECODE' | 'EXECUTE' | 'MEM' | 'WRITEBACK' | 'HALTED';
type PresetProgramId = 'load_add' | 'inplace_inc' | 'accum_seq';

/**
 * 16-bit Instruction Encoding for our Stored-Program Educational CPU (stored per word in RAM 0x00..0x1F):
 * Bits [15:12] = Opcode (4 bits):
 *   0x1 = LOAD  Rd, [Addr5]     (bits 11:9 = Rd, bits 4:0 = RAM address 0x00..0x1F)
 *   0x2 = STORE Rs, [Addr5]     (bits 11:9 = Rs, bits 4:0 = RAM address 0x00..0x1F)
 *   0x3 = ADD   Rd, Rs1, Rs2    (bits 11:9 = Rd, bits 8:6 = Rs1, bits 5:3 = Rs2)
 *   0x4 = SUB   Rd, Rs1, Rs2    (bits 11:9 = Rd, bits 8:6 = Rs1, bits 5:3 = Rs2)
 *   0x5 = LOADI Rd, #Imm8       (bits 11:9 = Rd, bits 7:0 = 8-bit immediate)
 *   0xF = HALT
 */
function encodeLoad(rd: number, addr: number): number {
  return (0x1 << 12) | ((rd & 0x7) << 9) | (addr & 0x1f);
}
function encodeStore(rs: number, addr: number): number {
  return (0x2 << 12) | ((rs & 0x7) << 9) | (addr & 0x1f);
}
function encodeAdd(rd: number, rs1: number, rs2: number): number {
  return (0x3 << 12) | ((rd & 0x7) << 9) | ((rs1 & 0x7) << 6) | ((rs2 & 0x7) << 3);
}
function encodeSub(rd: number, rs1: number, rs2: number): number {
  return (0x4 << 12) | ((rd & 0x7) << 9) | ((rs1 & 0x7) << 6) | ((rs2 & 0x7) << 3);
}
function encodeLoadI(rd: number, imm8: number): number {
  return (0x5 << 12) | ((rd & 0x7) << 9) | (imm8 & 0xff);
}
const HALT_WORD = 0xf000;

interface DecodedInstr {
  raw: number;
  opcode: number;
  mnemonic: string;
  asmText: string;
  rd: number;
  rs1: number;
  rs2: number;
  addr: number;
  imm8: number;
}

function decodeInstruction(word: number): DecodedInstr {
  const opcode = (word >> 12) & 0xf;
  const rd = (word >> 9) & 0x7;
  const rs1 = (word >> 6) & 0x7;
  const rs2 = (word >> 3) & 0x7;
  const addr = word & 0x1f;
  const imm8 = word & 0xff;

  switch (opcode) {
    case 0x1:
      return {
        raw: word,
        opcode,
        mnemonic: 'LOAD',
        asmText: `LOAD R${rd}, [0x${addr.toString(16).toUpperCase().padStart(2, '0')}]`,
        rd,
        rs1,
        rs2,
        addr,
        imm8,
      };
    case 0x2:
      return {
        raw: word,
        opcode,
        mnemonic: 'STORE',
        asmText: `STORE R${rd}, [0x${addr.toString(16).toUpperCase().padStart(2, '0')}]`,
        rd,
        rs1,
        rs2,
        addr,
        imm8,
      };
    case 0x3:
      return {
        raw: word,
        opcode,
        mnemonic: 'ADD',
        asmText: `ADD R${rd}, R${rs1}, R${rs2}`,
        rd,
        rs1,
        rs2,
        addr,
        imm8,
      };
    case 0x4:
      return {
        raw: word,
        opcode,
        mnemonic: 'SUB',
        asmText: `SUB R${rd}, R${rs1}, R${rs2}`,
        rd,
        rs1,
        rs2,
        addr,
        imm8,
      };
    case 0x5:
      return {
        raw: word,
        opcode,
        mnemonic: 'LOADI',
        asmText: `LOADI R${rd}, #${imm8}`,
        rd,
        rs1,
        rs2,
        addr,
        imm8,
      };
    case 0xf:
      return {
        raw: word,
        opcode,
        mnemonic: 'HALT',
        asmText: 'HALT',
        rd: 0,
        rs1: 0,
        rs2: 0,
        addr: 0,
        imm8: 0,
      };
    default:
      return {
        raw: word,
        opcode,
        mnemonic: 'NOP',
        asmText: `DATA 0x${word.toString(16).toUpperCase().padStart(4, '0')}`,
        rd: 0,
        rs1: 0,
        rs2: 0,
        addr: 0,
        imm8: 0,
      };
  }
}

function buildPresetRam(presetId: PresetProgramId): number[] {
  const ram = new Array(32).fill(0);
  if (presetId === 'load_add') {
    // 1. Load & Add Two Numbers from RAM [0x10]=25 and [0x11]=17 -> [0x12]=42
    ram[0x00] = encodeLoad(1, 0x10); // LOAD R1, [0x10]
    ram[0x01] = encodeLoad(2, 0x11); // LOAD R2, [0x11]
    ram[0x02] = encodeAdd(3, 1, 2); // ADD  R3, R1, R2
    ram[0x03] = encodeStore(3, 0x12); // STORE R3, [0x12]
    ram[0x04] = HALT_WORD; // HALT
    ram[0x10] = 25; // Data A = 25 (0x0019)
    ram[0x11] = 17; // Data B = 17 (0x0011)
    ram[0x12] = 0; // Destination
  } else if (presetId === 'inplace_inc') {
    // 2. In-Place Memory Increment: [0x14] starts at 99 -> incremented to 100 in place
    ram[0x00] = encodeLoad(1, 0x14); // LOAD R1, [0x14]
    ram[0x01] = encodeLoadI(2, 1); // LOADI R2, #1
    ram[0x02] = encodeAdd(1, 1, 2); // ADD R1, R1, R2
    ram[0x03] = encodeStore(1, 0x14); // STORE R1, [0x14]
    ram[0x04] = HALT_WORD;
    ram[0x14] = 99;
  } else {
    // 3. Simple Accumulator Sequence
    ram[0x00] = encodeLoadI(1, 40); // LOADI R1, #40
    ram[0x01] = encodeLoadI(2, 25); // LOADI R2, #25
    ram[0x02] = encodeAdd(4, 1, 2); // ADD R4, R1, R2  (65)
    ram[0x03] = encodeLoadI(3, 15); // LOADI R3, #15
    ram[0x04] = encodeSub(5, 4, 3); // SUB R5, R4, R3  (50)
    ram[0x05] = encodeStore(5, 0x18); // STORE R5, [0x18]
    ram[0x06] = HALT_WORD;
  }
  return ram;
}

export const CpuDatapathLab: React.FC<CpuDatapathLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [preset, setPreset] = useState<PresetProgramId>('load_add');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [ramViewRadix, setRamViewRadix] = useState<'hex' | 'bin'>('hex');

  // CPU State
  const [pc, setPc] = useState<number>(0);
  const [ir, setIr] = useState<number>(encodeLoad(1, 0x10));
  const [mar, setMar] = useState<number>(0);
  const [mdr, setMdr] = useState<number>(encodeLoad(1, 0x10));
  const [aluOut, setAluOut] = useState<number>(0);
  const [phase, setPhase] = useState<CpuPhase>('FETCH');
  const [regs, setRegs] = useState<number[]>([0, 0, 0, 0, 0, 0, 0, 0]);
  const [lastChangedReg, setLastChangedReg] = useState<number | null>(null);
  const [lastChangedRam, setLastChangedRam] = useState<number | null>(null);
  const [ram, setRam] = useState<number[]>(() => buildPresetRam('load_add'));
  const [cycleCount, setCycleCount] = useState<number>(0);
  const [autoRun, setAutoRun] = useState<boolean>(false);

  // Selected RAM cell for manual editing
  const [editingCell, setEditingCell] = useState<number | null>(null);
  const [editHexInput, setEditHexInput] = useState<string>('');

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHint(externalHintToggle);
    }
  }, [externalHintToggle]);

  const decoded = decodeInstruction(ir);

  // Compute active buses and control signals for current phase
  const getBusAndControlState = () => {
    if (phase === 'FETCH') {
      const fetchedWord = ram[pc & 0x1f] ?? 0;
      return {
        addressBusActive: true,
        addressBusVal: `0x${(pc & 0x1f).toString(16).toUpperCase().padStart(2, '0')}`,
        dataBusActive: true,
        dataBusVal: `0x${fetchedWord.toString(16).toUpperCase().padStart(4, '0')} (${
          decodeInstruction(fetchedWord).asmText
        })`,
        controlBusText: 'MemRead = 1, IRWrite = 1',
        signals: {
          MemRead: 1,
          MemWrite: 0,
          RegWrite: 0,
          ALUSrc: 0,
          PCWrite: 0,
        },
        phaseExplanation:
          'FETCH: PC places instruction address onto MAR & Address Bus; Control Unit asserts MemRead=1; RAM places instruction word onto Data Bus -> MDR -> IR.',
      };
    }

    if (phase === 'DECODE') {
      return {
        addressBusActive: false,
        addressBusVal: 'IDLE (Hi-Z)',
        dataBusActive: false,
        dataBusVal: 'IDLE (Hi-Z)',
        controlBusText: `Decode Opcode 0x${decoded.opcode.toString(16).toUpperCase()} (${
          decoded.mnemonic
        })`,
        signals: {
          MemRead: 0,
          MemWrite: 0,
          RegWrite: 0,
          ALUSrc: decoded.mnemonic === 'LOAD' || decoded.mnemonic === 'STORE' || decoded.mnemonic === 'LOADI' ? 1 : 0,
          PCWrite: 0,
        },
        phaseExplanation: `DECODE: Control Unit slices IR[15:12]=0x${decoded.opcode.toString(
          16
        )} (${decoded.mnemonic}) and reads source registers R${decoded.rs1} / R${decoded.rs2} from the Register File.`,
      };
    }

    if (phase === 'EXECUTE') {
      const isImm =
        decoded.mnemonic === 'LOAD' ||
        decoded.mnemonic === 'STORE' ||
        decoded.mnemonic === 'LOADI';
      return {
        addressBusActive: false,
        addressBusVal: 'IDLE (Hi-Z)',
        dataBusActive: false,
        dataBusVal: `ALU Result = 0x${aluOut.toString(16).toUpperCase().padStart(4, '0')} (${aluOut})`,
        controlBusText: `ALUOp = ${decoded.mnemonic}, ALUSrc = ${isImm ? 'Imm/Addr' : 'Reg'}`,
        signals: {
          MemRead: 0,
          MemWrite: 0,
          RegWrite: 0,
          ALUSrc: isImm ? 1 : 0,
          PCWrite: 0,
        },
        phaseExplanation:
          decoded.mnemonic === 'ADD' || decoded.mnemonic === 'SUB'
            ? `EXECUTE: ALU computes R${decoded.rs1} ${
                decoded.mnemonic === 'ADD' ? '+' : '-'
              } R${decoded.rs2} = ${aluOut}.`
            : decoded.mnemonic === 'LOADI'
            ? `EXECUTE: ALU passes immediate value #${decoded.imm8} to output latch.`
            : `EXECUTE: ALU computes effective RAM address 0x${decoded.addr
                .toString(16)
                .toUpperCase()
                .padStart(2, '0')}.`,
      };
    }

    if (phase === 'MEM') {
      const isLoad = decoded.mnemonic === 'LOAD';
      const isStore = decoded.mnemonic === 'STORE';
      return {
        addressBusActive: isLoad || isStore,
        addressBusVal:
          isLoad || isStore
            ? `0x${decoded.addr.toString(16).toUpperCase().padStart(2, '0')}`
            : 'IDLE (Hi-Z)',
        dataBusActive: isLoad || isStore,
        dataBusVal: isLoad
          ? `RAM[0x${decoded.addr.toString(16).toUpperCase()}] -> 0x${mdr
              .toString(16)
              .toUpperCase()
              .padStart(4, '0')} (${mdr})`
          : isStore
          ? `R${decoded.rd} (${regs[decoded.rd]}) -> RAM[0x${decoded.addr
              .toString(16)
              .toUpperCase()}]`
          : 'Bypassed (ALU op)',
        controlBusText: isLoad
          ? 'MemRead = 1'
          : isStore
          ? 'MemWrite = 1'
          : 'MemRead = 0, MemWrite = 0',
        signals: {
          MemRead: isLoad ? 1 : 0,
          MemWrite: isStore ? 1 : 0,
          RegWrite: 0,
          ALUSrc: isLoad || isStore ? 1 : 0,
          PCWrite: 0,
        },
        phaseExplanation: isLoad
          ? `MEM: MAR drives address 0x${decoded.addr
              .toString(16)
              .toUpperCase()
              .padStart(2, '0')} onto Address Bus; MemRead=1 loads RAM data (${mdr}) into MDR.`
          : isStore
          ? `MEM: MAR drives 0x${decoded.addr
              .toString(16)
              .toUpperCase()
              .padStart(2, '0')}; MDR drives R${decoded.rd}=${
              regs[decoded.rd]
            } onto Data Bus with MemWrite=1.`
          : 'MEM: Pure register instruction bypasses data RAM access (Tri-State buffers stay Hi-Z).',
      };
    }

    if (phase === 'WRITEBACK') {
      const writesReg =
        decoded.mnemonic === 'LOAD' ||
        decoded.mnemonic === 'ADD' ||
        decoded.mnemonic === 'SUB' ||
        decoded.mnemonic === 'LOADI';
      return {
        addressBusActive: false,
        addressBusVal: 'IDLE (Hi-Z)',
        dataBusActive: false,
        dataBusVal: writesReg ? `Write R${decoded.rd} <- ${regs[decoded.rd]}` : 'No Reg Write',
        controlBusText: `RegWrite = ${writesReg ? 1 : 0}, PCWrite = 1 (PC <- PC + 1)`,
        signals: {
          MemRead: 0,
          MemWrite: 0,
          RegWrite: writesReg ? 1 : 0,
          ALUSrc: 0,
          PCWrite: 1,
        },
        phaseExplanation: `WRITEBACK: ${
          writesReg
            ? `RegWrite=1 latches result into destination register R${decoded.rd}; `
            : ''
        }PCWrite=1 advances Program Counter to next instruction address.`,
      };
    }

    return {
      addressBusActive: false,
      addressBusVal: 'HALTED',
      dataBusActive: false,
      dataBusVal: 'HALTED',
      controlBusText: 'CPU Halted (Opcode 0xF)',
      signals: { MemRead: 0, MemWrite: 0, RegWrite: 0, ALUSrc: 0, PCWrite: 0 },
      phaseExplanation: 'HALTED: Execution complete. Click Reset or select another program.',
    };
  };

  const busInfo = getBusAndControlState();

  const resetProgram = (targetPreset: PresetProgramId = preset) => {
    setAutoRun(false);
    const freshRam = buildPresetRam(targetPreset);
    setRam(freshRam);
    setPc(0);
    setMar(0);
    setMdr(freshRam[0]);
    setIr(freshRam[0]);
    setAluOut(0);
    setPhase('FETCH');
    setRegs([0, 0, 0, 0, 0, 0, 0, 0]);
    setLastChangedReg(null);
    setLastChangedRam(null);
    setCycleCount(0);
  };

  // Step a single micro-phase: FETCH -> DECODE -> EXECUTE -> MEM -> WRITEBACK -> FETCH
  const stepSinglePhase = () => {
    if (phase === 'HALTED') return;

    if (phase === 'FETCH') {
      const word = ram[pc & 0x1f] ?? 0;
      setMar(pc & 0x1f);
      setMdr(word);
      setIr(word);
      setPhase('DECODE');
      return;
    }

    const currentDecoded = decodeInstruction(ir);

    if (phase === 'DECODE') {
      if (currentDecoded.mnemonic === 'HALT') {
        setPhase('HALTED');
        setAutoRun(false);
        return;
      }
      // Compute ALU preview for EXECUTE phase
      let nextAlu = 0;
      if (currentDecoded.mnemonic === 'ADD') {
        nextAlu = ((regs[currentDecoded.rs1] ?? 0) + (regs[currentDecoded.rs2] ?? 0)) & 0xffff;
      } else if (currentDecoded.mnemonic === 'SUB') {
        nextAlu = ((regs[currentDecoded.rs1] ?? 0) - (regs[currentDecoded.rs2] ?? 0)) & 0xffff;
      } else if (currentDecoded.mnemonic === 'LOADI') {
        nextAlu = currentDecoded.imm8;
      } else if (
        currentDecoded.mnemonic === 'LOAD' ||
        currentDecoded.mnemonic === 'STORE'
      ) {
        nextAlu = currentDecoded.addr;
      }
      setAluOut(nextAlu);
      setPhase('EXECUTE');
      return;
    }

    if (phase === 'EXECUTE') {
      if (currentDecoded.mnemonic === 'LOAD') {
        const targetAddr = currentDecoded.addr & 0x1f;
        setMar(targetAddr);
        setMdr(ram[targetAddr] ?? 0);
      } else if (currentDecoded.mnemonic === 'STORE') {
        const targetAddr = currentDecoded.addr & 0x1f;
        const valToStore = regs[currentDecoded.rd] ?? 0;
        setMar(targetAddr);
        setMdr(valToStore);
        setRam((prev) => {
          const next = [...prev];
          next[targetAddr] = valToStore & 0xffff;
          return next;
        });
        setLastChangedRam(targetAddr);
      }
      setPhase('MEM');
      return;
    }

    if (phase === 'MEM') {
      if (currentDecoded.mnemonic === 'LOAD') {
        const loadedVal = ram[currentDecoded.addr & 0x1f] ?? 0;
        setRegs((prev) => {
          const next = [...prev];
          if (currentDecoded.rd !== 0) {
            next[currentDecoded.rd] = loadedVal;
          }
          return next;
        });
        setLastChangedReg(currentDecoded.rd);
      } else if (
        currentDecoded.mnemonic === 'ADD' ||
        currentDecoded.mnemonic === 'SUB' ||
        currentDecoded.mnemonic === 'LOADI'
      ) {
        setRegs((prev) => {
          const next = [...prev];
          if (currentDecoded.rd !== 0) {
            next[currentDecoded.rd] = aluOut;
          }
          return next;
        });
        setLastChangedReg(currentDecoded.rd);
      }
      setPhase('WRITEBACK');
      return;
    }

    if (phase === 'WRITEBACK') {
      const nextPc = (pc + 1) & 0x1f;
      setPc(nextPc);
      setMar(nextPc);
      setMdr(ram[nextPc] ?? 0);
      setIr(ram[nextPc] ?? 0);
      setCycleCount((c) => c + 1);
      setPhase('FETCH');
    }
  };

  // Step an entire instruction at once
  const stepFullInstruction = () => {
    if (phase === 'HALTED') return;
    const word = ram[pc & 0x1f] ?? 0;
    const d = decodeInstruction(word);
    setIr(word);

    if (d.mnemonic === 'HALT') {
      setMar(pc & 0x1f);
      setMdr(word);
      setPhase('HALTED');
      setAutoRun(false);
      return;
    }

    let nextAlu = 0;
    if (d.mnemonic === 'ADD') {
      nextAlu = ((regs[d.rs1] ?? 0) + (regs[d.rs2] ?? 0)) & 0xffff;
    } else if (d.mnemonic === 'SUB') {
      nextAlu = ((regs[d.rs1] ?? 0) - (regs[d.rs2] ?? 0)) & 0xffff;
    } else if (d.mnemonic === 'LOADI') {
      nextAlu = d.imm8;
    } else {
      nextAlu = d.addr;
    }
    setAluOut(nextAlu);

    if (d.mnemonic === 'LOAD') {
      const val = ram[d.addr & 0x1f] ?? 0;
      setMar(d.addr & 0x1f);
      setMdr(val);
      setRegs((prev) => {
        const next = [...prev];
        if (d.rd !== 0) next[d.rd] = val;
        return next;
      });
      setLastChangedReg(d.rd);
    } else if (d.mnemonic === 'STORE') {
      const val = regs[d.rd] ?? 0;
      setMar(d.addr & 0x1f);
      setMdr(val);
      setRam((prev) => {
        const next = [...prev];
        next[d.addr & 0x1f] = val;
        return next;
      });
      setLastChangedRam(d.addr & 0x1f);
    } else if (d.mnemonic === 'ADD' || d.mnemonic === 'SUB' || d.mnemonic === 'LOADI') {
      setRegs((prev) => {
        const next = [...prev];
        if (d.rd !== 0) next[d.rd] = nextAlu;
        return next;
      });
      setLastChangedReg(d.rd);
    }

    const nextPc = (pc + 1) & 0x1f;
    setPc(nextPc);
    setIr(ram[nextPc] ?? 0);
    setCycleCount((c) => c + 1);
    setPhase('FETCH');
  };

  useEffect(() => {
    if (!autoRun) return;
    const timer = setInterval(() => {
      stepSinglePhase();
    }, 650);
    return () => clearInterval(timer);
  });

  useEffect(() => {
    if (onStateChange) {
      onStateChange(
        `CpuDatapathLab [${preset}]: Phase=${phase}, PC=0x${pc
          .toString(16)
          .toUpperCase()
          .padStart(2, '0')}, IR=${decoded.asmText}, MAR=0x${mar
          .toString(16)
          .toUpperCase()}, MDR=0x${mdr.toString(16).toUpperCase()}, R1=${regs[1]}, R2=${
          regs[2]
        }, R3=${regs[3]}`
      );
    }
  }, [preset, phase, pc, decoded.asmText, mar, mdr, regs, onStateChange]);

  const phasesOrder: CpuPhase[] = ['FETCH', 'DECODE', 'EXECUTE', 'MEM', 'WRITEBACK'];

  return (
    <div className="space-y-5 text-slate-200">
      {/* Top Toolbar: Presets & Hint Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/90 border border-slate-800 p-3 rounded-lg">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setPreset('load_add');
              resetProgram('load_add');
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
              preset === 'load_add'
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            1. Load & Add Two Numbers
          </button>
          <button
            onClick={() => {
              setPreset('inplace_inc');
              resetProgram('inplace_inc');
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
              preset === 'inplace_inc'
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            2. In-Place Memory Increment
          </button>
          <button
            onClick={() => {
              setPreset('accum_seq');
              resetProgram('accum_seq');
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
              preset === 'accum_seq'
                ? 'bg-purple-500/20 border-purple-400 text-purple-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            3. Simple Accumulator Sequence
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
          {showHint ? 'Hide Control Signal Hints' : 'Hint Toggle (Control Unit Wires)'}
        </button>
      </div>

      {/* Phase Stepper Bar & Execution Controls */}
      <div className="bg-slate-900/70 border border-slate-800 p-4 rounded-lg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={stepSinglePhase}
              disabled={phase === 'HALTED'}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 text-white font-mono text-xs font-semibold transition-colors cursor-pointer"
            >
              <StepForward className="w-4 h-4" />
              Step Phase ({phase})
            </button>

            <button
              onClick={stepFullInstruction}
              disabled={phase === 'HALTED'}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-mono text-xs font-semibold transition-colors cursor-pointer"
            >
              <FastForward className="w-4 h-4" />
              Step Full Instruction
            </button>

            <button
              onClick={() => setAutoRun((a) => !a)}
              disabled={phase === 'HALTED'}
              className={`flex items-center gap-1.5 px-3 py-2 rounded font-mono text-xs border transition-colors cursor-pointer ${
                autoRun
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              {autoRun ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {autoRun ? 'Pause Auto-Run' : 'Auto-Run'}
            </button>

            <button
              onClick={() => resetProgram(preset)}
              className="flex items-center gap-1.5 px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-mono text-xs transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset CPU
            </button>
          </div>

          {/* 5-Phase Pipeline Progress Indicator */}
          <div className="flex items-center gap-1.5 font-mono text-xs">
            {phasesOrder.map((p, idx) => (
              <React.Fragment key={p}>
                <span
                  className={`px-2.5 py-1 rounded border ${
                    phase === p
                      ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-300'
                      : 'bg-slate-950 text-slate-500 border-slate-800'
                  }`}
                >
                  {p}
                </span>
                {idx < phasesOrder.length - 1 && (
                  <ArrowRight className="w-3 h-3 text-slate-600" />
                )}
              </React.Fragment>
            ))}
            {phase === 'HALTED' && (
              <span className="px-2.5 py-1 rounded bg-rose-500/20 border border-rose-500 text-rose-300 font-bold">
                HALTED
              </span>
            )}
          </div>
        </div>

        {/* Live Phase Narrative Banner */}
        <div className="p-2.5 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-200 flex items-center justify-between gap-2">
          <span>{busInfo.phaseExplanation}</span>
          <span className="text-slate-400 shrink-0">Cycles Completed: {cycleCount}</span>
        </div>
      </div>

      {/* 3 Animated System Buses Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div
          className={`p-3 rounded-lg border font-mono text-xs transition-all ${
            busInfo.addressBusActive
              ? 'bg-cyan-950/50 border-cyan-400 shadow-sm'
              : 'bg-slate-950/80 border-slate-800 opacity-75'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-cyan-400 font-bold">
            <span>Address Bus (Unidirectional)</span>
            <span>{busInfo.addressBusActive ? 'ACTIVE →' : 'Hi-Z'}</span>
          </div>
          <div className="text-sm font-bold text-slate-100 mt-1">{busInfo.addressBusVal}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Driven by MAR (5-bit = 32 words)
          </div>
        </div>

        <div
          className={`p-3 rounded-lg border font-mono text-xs transition-all ${
            busInfo.dataBusActive
              ? 'bg-emerald-950/50 border-emerald-400 shadow-sm'
              : 'bg-slate-950/80 border-slate-800 opacity-75'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-emerald-400 font-bold">
            <span>Data Bus (Bidirectional 16-Bit)</span>
            <span>{busInfo.dataBusActive ? '↔ TRANSFERRING' : 'Tri-State Hi-Z'}</span>
          </div>
          <div className="text-sm font-bold text-slate-100 mt-1 truncate">
            {busInfo.dataBusVal}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Connected between MDR & RAM Bitlines
          </div>
        </div>

        <div className="p-3 rounded-lg border border-amber-500/50 bg-amber-950/20 font-mono text-xs">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-amber-400 font-bold">
            <span>Control Bus</span>
            <span>ENERGIZED</span>
          </div>
          <div className="text-sm font-bold text-amber-200 mt-1 truncate">
            {busInfo.controlBusText}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Driven by Control Unit Finite State Machine
          </div>
        </div>
      </div>

      {/* Main CPU Core Schematic (Left 6 Cols) + Editable 32-Word RAM Grid (Right 6 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: CPU Internal Datapath Blocks */}
        <div className="lg:col-span-6 bg-slate-950/90 border border-slate-800 rounded-lg p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-mono uppercase tracking-wider text-cyan-400 flex items-center gap-2 font-semibold">
              <Cpu className="w-4 h-4" />
              CPU Core Datapath (PC, IR, Control Unit, Registers, ALU)
            </h4>
          </div>

          {/* Special CPU Registers: PC, IR, MAR, MDR */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono text-xs">
            <div
              className={`p-2.5 rounded border ${
                phase === 'FETCH' || phase === 'WRITEBACK'
                  ? 'bg-cyan-500/15 border-cyan-400'
                  : 'bg-slate-900 border-slate-800'
              }`}
            >
              <div className="text-[10px] text-slate-400 uppercase">Program Counter (PC)</div>
              <div className="text-sm font-bold text-cyan-300 mt-0.5">
                0x{pc.toString(16).toUpperCase().padStart(2, '0')}
              </div>
            </div>

            <div
              className={`p-2.5 rounded border ${
                phase === 'FETCH' || phase === 'DECODE'
                  ? 'bg-amber-500/15 border-amber-400'
                  : 'bg-slate-900 border-slate-800'
              }`}
            >
              <div className="text-[10px] text-slate-400 uppercase">Instruction Reg (IR)</div>
              <div className="text-sm font-bold text-amber-300 mt-0.5">
                0x{ir.toString(16).toUpperCase().padStart(4, '0')}
              </div>
            </div>

            <div
              className={`p-2.5 rounded border ${
                busInfo.addressBusActive
                  ? 'bg-cyan-500/15 border-cyan-400'
                  : 'bg-slate-900 border-slate-800'
              }`}
            >
              <div className="text-[10px] text-slate-400 uppercase">Mem Addr Reg (MAR)</div>
              <div className="text-sm font-bold text-cyan-200 mt-0.5">
                0x{mar.toString(16).toUpperCase().padStart(2, '0')}
              </div>
            </div>

            <div
              className={`p-2.5 rounded border ${
                busInfo.dataBusActive
                  ? 'bg-emerald-500/15 border-emerald-400'
                  : 'bg-slate-900 border-slate-800'
              }`}
            >
              <div className="text-[10px] text-slate-400 uppercase">Mem Data Reg (MDR)</div>
              <div className="text-sm font-bold text-emerald-300 mt-0.5">
                0x{mdr.toString(16).toUpperCase().padStart(4, '0')}
              </div>
            </div>
          </div>

          {/* Decoded Instruction & Control Unit Block */}
          <div className="p-3 rounded bg-slate-900/90 border border-slate-800 space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Control Unit Decoder (IR[15:0]):</span>
              <span className="text-amber-300 font-bold">{decoded.asmText}</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center text-[11px]">
              <div className="p-1.5 rounded bg-slate-950 border border-slate-800">
                <div className="text-slate-500">Opcode[15:12]</div>
                <div className="text-amber-300 font-bold">
                  0x{decoded.opcode.toString(16).toUpperCase()} ({decoded.mnemonic})
                </div>
              </div>
              <div className="p-1.5 rounded bg-slate-950 border border-slate-800">
                <div className="text-slate-500">Rd/Rs[11:9]</div>
                <div className="text-cyan-300 font-bold">R{decoded.rd}</div>
              </div>
              <div className="p-1.5 rounded bg-slate-950 border border-slate-800">
                <div className="text-slate-500">Rs1[8:6]</div>
                <div className="text-slate-200 font-bold">R{decoded.rs1}</div>
              </div>
              <div className="p-1.5 rounded bg-slate-950 border border-slate-800">
                <div className="text-slate-500">Addr/Imm</div>
                <div className="text-emerald-300 font-bold">
                  0x{(decoded.opcode === 5 ? decoded.imm8 : decoded.addr)
                    .toString(16)
                    .toUpperCase()
                    .padStart(2, '0')}
                </div>
              </div>
            </div>
          </div>

          {/* 8-Register File (R0..R7) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400 uppercase">Register File (R0–R7, R0 Hardwired 0):</span>
              <span className="text-emerald-400">
                ALU Latch: {aluOut} (0x{aluOut.toString(16).toUpperCase().padStart(4, '0')})
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 font-mono text-xs">
              {regs.map((val, idx) => {
                const isModified = lastChangedReg === idx;
                return (
                  <div
                    key={idx}
                    className={`p-2 rounded border transition-colors ${
                      isModified
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-slate-900 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-cyan-300">R{idx}</span>
                      <span className="text-slate-400">
                        0x{val.toString(16).toUpperCase().padStart(2, '0')}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-slate-100 mt-0.5">DEC {val}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Editable 32-Word RAM Grid (0x00..0x1F) */}
        <div className="lg:col-span-6 bg-slate-950/90 border border-slate-800 rounded-lg p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-emerald-400 flex items-center gap-2 font-semibold">
              <HardDrive className="w-4 h-4" />
              Unified Von Neumann RAM Grid (0x00–0x1F)
            </h4>

            <div className="flex items-center gap-1.5 text-xs font-mono">
              <button
                onClick={() => setRamViewRadix('hex')}
                className={`px-2.5 py-1 rounded border cursor-pointer ${
                  ramViewRadix === 'hex'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                Hex View
              </button>
              <button
                onClick={() => setRamViewRadix('bin')}
                className={`px-2.5 py-1 rounded border cursor-pointer ${
                  ramViewRadix === 'bin'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                Binary View
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5 max-h-[295px] overflow-y-auto pr-1 font-mono text-xs">
            {ram.map((word, addr) => {
              const isPcHere = pc === addr;
              const isMarHere = mar === addr && busInfo.addressBusActive;
              const isRecentlyWritten = lastChangedRam === addr;
              const cellDecoded = decodeInstruction(word);

              return (
                <button
                  key={addr}
                  type="button"
                  onClick={() => {
                    setEditingCell(addr);
                    setEditHexInput(word.toString(16).toUpperCase().padStart(4, '0'));
                  }}
                  className={`p-2 rounded border text-left transition-all cursor-pointer ${
                    isMarHere
                      ? 'bg-cyan-500/25 border-cyan-400'
                      : isPcHere
                      ? 'bg-amber-500/20 border-amber-400'
                      : isRecentlyWritten
                      ? 'bg-emerald-500/20 border-emerald-400'
                      : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-400">
                      0x{addr.toString(16).toUpperCase().padStart(2, '0')}
                    </span>
                    {isPcHere && <span className="text-amber-300 font-bold">PC</span>}
                    {isMarHere && !isPcHere && (
                      <span className="text-cyan-300 font-bold">MAR</span>
                    )}
                  </div>
                  <div className="font-bold text-slate-100 mt-0.5 truncate">
                    {ramViewRadix === 'hex'
                      ? `0x${word.toString(16).toUpperCase().padStart(4, '0')}`
                      : word.toString(2).padStart(16, '0').slice(0, 8) +
                        '_' +
                        word.toString(2).padStart(16, '0').slice(8)}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate mt-0.5">
                    {addr < 0x08 && word !== 0 ? cellDecoded.asmText : `DEC ${word}`}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Inline RAM Word Editor */}
          {editingCell !== null && (
            <div className="p-2.5 rounded bg-slate-900 border border-emerald-500/50 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span>
                Edit RAM[0x{editingCell.toString(16).toUpperCase().padStart(2, '0')}] (16-bit Hex):
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={4}
                  value={editHexInput}
                  onChange={(e) => setEditHexInput(e.target.value)}
                  className="w-24 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-emerald-300 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    const parsed = parseInt(editHexInput, 16);
                    if (!Number.isNaN(parsed)) {
                      setRam((prev) => {
                        const next = [...prev];
                        next[editingCell] = parsed & 0xffff;
                        return next;
                      });
                      setLastChangedRam(editingCell);
                    }
                    setEditingCell(null);
                  }}
                  className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                >
                  Write Word
                </button>
                <button
                  type="button"
                  onClick={() => setEditingCell(null)}
                  className="px-2 py-1 rounded bg-slate-800 text-slate-400 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hint Overlay: Control Unit Signals & Bus Bandwidth Formula */}
      {showHint && (
        <div className="p-4 rounded-lg bg-amber-950/30 border border-amber-500/40 space-y-3">
          <div className="text-xs font-mono uppercase tracking-wider text-amber-300 font-semibold">
            Active Control Unit Signals & Bus Bandwidth Law
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-xs">
            {Object.entries(busInfo.signals).map(([sigName, val]) => (
              <div
                key={sigName}
                className={`p-2.5 rounded border ${
                  val === 1
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-slate-950 border-slate-800 text-slate-500'
                }`}
              >
                <div className="font-bold">
                  {sigName} = {val}
                </div>
                <div className="text-[10px] mt-1">
                  {sigName === 'MemRead'
                    ? 'Enables RAM Tri-State output onto Data Bus'
                    : sigName === 'MemWrite'
                    ? 'Strobes Data Bus into RAM[MAR]'
                    : sigName === 'RegWrite'
                    ? 'Enables destination register WE'
                    : sigName === 'ALUSrc'
                    ? '1=Immediate/Addr, 0=Reg B'
                    : 'Advances PC <- PC + 1'}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-950/80 p-3 rounded border border-slate-800">
            <MathBlock
              latex="\\text{Max Addressable Words} = 2^{W_{\\text{addr}}}, \\qquad \\text{Bandwidth (GB/s)} = \\frac{W_{\\text{data (bits)}}}{8} \\times f_{\\text{transfers/sec}}"
              displayMode={true}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default CpuDatapathLab;
