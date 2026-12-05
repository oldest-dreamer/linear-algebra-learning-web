import React, { useState, useEffect } from 'react';
import {
  GitBranch,
  Cpu,
  Eye,
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Compass,
  ArrowRight,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface ControlFlowBranchLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type ProgramId = 'signed_unsigned_trap' | 'for_loop_sum' | 'switch_jump_table';

interface RFlagsState {
  ZF: number; // Zero Flag
  SF: number; // Sign Flag (Negative)
  CF: number; // Unsigned Carry / Borrow Flag
  OF: number; // Signed Overflow Flag
}

interface InstructionRow {
  addrHex: string;
  label?: string;
  riscv: string;
  x86: string;
  comment: string;
}

export const ControlFlowBranchLab: React.FC<ControlFlowBranchLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<'branch_stepper' | 'pc_relative'>('branch_stepper');
  const [programId, setProgramId] = useState<ProgramId>('signed_unsigned_trap');
  const [showHint, setShowHint] = useState<boolean>(false);
  const [autoRun, setAutoRun] = useState<boolean>(false);

  // Program 1: Signed vs Unsigned Trap customizable inputs
  const [trapCompareMode, setTrapCompareMode] = useState<'signed' | 'unsigned'>('signed');
  const [switchCaseVal, setSwitchCaseVal] = useState<number>(2); // 0, 1, 2, 3

  // Execution state
  const [lineIdx, setLineIdx] = useState<number>(0);
  const [pcAddress, setPcAddress] = useState<number>(0x0400);
  const [flags, setFlags] = useState<RFlagsState>({ ZF: 0, SF: 0, CF: 0, OF: 0 });
  const [branchStatus, setBranchStatus] = useState<'NONE' | 'TAKEN' | 'NOT_TAKEN'>('NONE');
  const [branchReason, setBranchReason] = useState<string>(
    'Ready to step through control flow.'
  );
  const [regs, setRegs] = useState<Record<string, string>>({
    't0 / EAX': '0xFFFFFFFF (-1 / 4294967295u)',
    't1 / EBX': '0x00000005 (+5)',
    'a0 / ECX': '0 (Result)',
  });

  // Loop state for Program 2
  const [loopI, setLoopI] = useState<number>(0);
  const [loopSum, setLoopSum] = useState<number>(0);
  const loopArray = [10, 20, 30, 40];

  // Tab 2: PC-Relative Branch Offset Calculator State
  const [branchPcBase, setBranchPcBase] = useState<number>(0x1010);
  const [targetLabelBase, setTargetLabelBase] = useState<number>(0x0FF8);
  const [codeRelocationShift, setCodeRelocationShift] = useState<number>(0);

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHint(externalHintToggle);
    }
  }, [externalHintToggle]);

  // Program Instruction Listings
  const getProgramListing = (): InstructionRow[] => {
    if (programId === 'signed_unsigned_trap') {
      const riscvBranch =
        trapCompareMode === 'signed'
          ? 'bge  t0, t1, else_branch'
          : 'bgeu t0, t1, else_branch';
      const x86Branch =
        trapCompareMode === 'signed'
          ? 'cmp  eax, ebx ; jge else_branch'
          : 'cmp  eax, ebx ; jae else_branch';
      return [
        {
          addrHex: '0x0400',
          label: 'init:',
          riscv: 'addi t0, x0, -1      ; addi t1, x0, 5',
          x86: 'mov  eax, -1         ; mov  ebx, 5',
          comment: 't0/EAX = 0xFFFFFFFF (-1 signed, 4.29B unsigned); t1/EBX = 5',
        },
        {
          addrHex: '0x0404',
          label: 'check:',
          riscv: riscvBranch,
          x86: x86Branch,
          comment:
            trapCompareMode === 'signed'
              ? 'Inverted IF (t0 < t1 signed): jump to else if t0 >= t1 (SF == OF)'
              : 'Inverted IF (t0 < t1 unsigned): jump to else if t0 >=u t1 (CF == 0)',
        },
        {
          addrHex: '0x0408',
          label: 'then_body:',
          riscv: 'addi a0, x0, 1       ; a0 = 1 (t0 IS less than t1)',
          x86: 'mov  ecx, 1          ; ECX = 1 (EAX < EBX)',
          comment: 'Then-branch executes only when branch at 0x0404 is NOT taken',
        },
        {
          addrHex: '0x040C',
          riscv: 'j    done_if         ; PC-relative jump +8 bytes',
          x86: 'jmp  done_if         ; Unconditional jump over else_branch',
          comment: 'Skips over else_branch to 0x0414',
        },
        {
          addrHex: '0x0410',
          label: 'else_branch:',
          riscv: 'addi a0, x0, 0       ; a0 = 0 (t0 is NOT less than t1)',
          x86: 'mov  ecx, 0          ; ECX = 0 (EAX >= EBX)',
          comment: 'Target of conditional branch (+12 bytes from 0x0404)',
        },
        {
          addrHex: '0x0414',
          label: 'done_if:',
          riscv: 'ret',
          x86: 'ret',
          comment: 'End of if/else diamond',
        },
      ];
    }

    if (programId === 'for_loop_sum') {
      return [
        {
          addrHex: '0x0500',
          label: 'loop_init:',
          riscv: 'addi t0, x0, 0       ; addi s0, x0, 0 (i=0, sum=0)',
          x86: 'xor  ecx, ecx        ; xor  eax, eax  (i=0, sum=0)',
          comment: 'Initialize loop counter i = 0 and accumulator sum = 0 (N = 4)',
        },
        {
          addrHex: '0x0504',
          label: 'loop_header:',
          riscv: 'bge  t0, t1, loop_exit',
          x86: 'cmp  ecx, 4          ; jge loop_exit',
          comment: 'Exit loop when i >= 4 (forward PC-relative offset +16 -> 0x0514)',
        },
        {
          addrHex: '0x0508',
          label: 'loop_body:',
          riscv: 'slli t2, t0, 2       ; lw t3, A(t2) ; add s0, s0, t3',
          x86: 'add  eax, DWORD PTR [rbx + rcx*4]',
          comment: 'Load A[i] at byte offset i*4 and accumulate into sum',
        },
        {
          addrHex: '0x050C',
          riscv: 'addi t0, t0, 1       ; i++',
          x86: 'inc  ecx             ; i++',
          comment: 'Increment loop index i',
        },
        {
          addrHex: '0x0510',
          riscv: 'j    loop_header     ; PC-relative backward offset -12 bytes',
          x86: 'jmp  loop_header     ; Jump backward to 0x0504',
          comment: 'Unconditional backward jump to re-test loop condition',
        },
        {
          addrHex: '0x0514',
          label: 'loop_exit:',
          riscv: 'mv   a0, s0          ; ret',
          x86: 'ret                  ; Return sum (100) in EAX',
          comment: 'Loop terminated cleanly after 4 iterations',
        },
      ];
    }

    // Program 3: switch Jump Table Dispatch
    return [
      {
        addrHex: '0x0600',
        label: 'switch_entry:',
        riscv: 'bltu a0, t1, table_lookup ; Bounds check: 0 <= case < 4',
        x86: 'cmp  edi, 3          ; ja default_case',
        comment: 'Single unsigned bounds check handles both case < 0 and case > 3!',
      },
      {
        addrHex: '0x0604',
        label: 'table_lookup:',
        riscv: 'slli t0, a0, 2       ; lw t2, JTABLE(t0) ; jr t2',
        x86: 'jmp  QWORD PTR [JTABLE + rdi*8]',
        comment: 'O(1) Indirect Jump: fetches target code address from Jump Table in RAM',
      },
      {
        addrHex: '0x0608',
        label: 'case_0:',
        riscv: 'addi a1, x0, 100     ; j switch_done',
        x86: 'mov  eax, 100        ; jmp switch_done',
        comment: 'Case 0 handler (JTABLE[0] = 0x0608)',
      },
      {
        addrHex: '0x060C',
        label: 'case_1:',
        riscv: 'addi a1, x0, 200     ; j switch_done',
        x86: 'mov  eax, 200        ; jmp switch_done',
        comment: 'Case 1 handler (JTABLE[1] = 0x060C)',
      },
      {
        addrHex: '0x0610',
        label: 'case_2:',
        riscv: 'addi a1, x0, 300     ; j switch_done',
        x86: 'mov  eax, 300        ; jmp switch_done',
        comment: 'Case 2 handler (JTABLE[2] = 0x0610)',
      },
      {
        addrHex: '0x0614',
        label: 'default_case:',
        riscv: 'addi a1, x0, -1      ; switch_done: ret',
        x86: 'mov  eax, -1         ; switch_done: ret',
        comment: 'Default case / switch exit',
      },
    ];
  };

  const listing = getProgramListing();

  const resetExecution = (
    targetProg: ProgramId = programId,
    targetMode: 'signed' | 'unsigned' = trapCompareMode,
    targetCase: number = switchCaseVal
  ) => {
    setAutoRun(false);
    setLineIdx(0);
    setBranchStatus('NONE');

    if (targetProg === 'signed_unsigned_trap') {
      setPcAddress(0x0400);
      setFlags({ ZF: 0, SF: 0, CF: 0, OF: 0 });
      setRegs({
        't0 / EAX': '0xFFFFFFFF (-1 signed / 4294967295u)',
        't1 / EBX': '0x00000005 (+5)',
        'a0 / ECX': '0 (Pending)',
        Mode: targetMode.toUpperCase(),
      });
      setBranchReason(
        'Initialized t0/EAX = -1 (0xFFFFFFFF) and t1/EBX = 5. Step to evaluate branch.'
      );
    } else if (targetProg === 'for_loop_sum') {
      setPcAddress(0x0500);
      setLoopI(0);
      setLoopSum(0);
      setFlags({ ZF: 0, SF: 0, CF: 0, OF: 0 });
      setRegs({
        't0 / ECX (i)': '0',
        't1 / Limit (N)': '4',
        's0 / EAX (sum)': '0',
        'A[0..3]': '[10, 20, 30, 40]',
      });
      setBranchReason('Loop initialized: i = 0, sum = 0. Step to run loop iterations.');
    } else {
      setPcAddress(0x0600);
      setFlags({ ZF: 0, SF: 0, CF: 0, OF: 0 });
      setRegs({
        'a0 / EDI (case)': `${targetCase}`,
        'JTABLE[0..2]': '[0x0608, 0x060C, 0x0610]',
        'a1 / EAX (out)': '0 (Pending)',
      });
      setBranchReason(`Switch input case = ${targetCase}. Step to test O(1) Jump Table dispatch.`);
    }
  };

  const stepProgram = () => {
    if (programId === 'signed_unsigned_trap') {
      if (lineIdx === 0) {
        setLineIdx(1);
        setPcAddress(0x0404);
        // cmp eax (-1 = 0xFFFFFFFF), ebx (5): (-1) - 5 = -6 (0xFFFFFFFA)
        // Unsigned: 0xFFFFFFFF >= 5 -> No borrow, so CF = 0!
        // Signed: -1 - 5 = -6 -> SF = 1, OF = 0
        setFlags({ ZF: 0, SF: 1, CF: 0, OF: 0 });
        setBranchStatus('NONE');
        setBranchReason(
          'CMP(-1, 5) computes -1 - 5 = -6 (0xFFFFFFFA): ZF=0, SF=1, CF=0 (no unsigned borrow!), OF=0.'
        );
      } else if (lineIdx === 1) {
        if (trapCompareMode === 'signed') {
          // bge / jge jumps if SF == OF. Here SF=1, OF=0 (SF != OF), so branch is NOT taken!
          setLineIdx(2);
          setPcAddress(0x0408);
          setBranchStatus('NOT_TAKEN');
          setBranchReason(
            'SIGNED (bge / jge): Checks SF == OF (1 == 0 is False). Since -1 < 5 signed, branch to else_branch is NOT TAKEN -> enters then_body!'
          );
        } else {
          // bgeu / jae jumps if CF == 0. Here 0xFFFFFFFF >= 5 unsigned so CF=0 -> branch IS TAKEN!
          setLineIdx(4);
          setPcAddress(0x0410);
          setBranchStatus('TAKEN');
          setBranchReason(
            'UNSIGNED TRAP (bgeu / jae): Checks CF == 0 (True!). Unsigned 0xFFFFFFFF (4.29B) >= 5, so branch to else_branch IS TAKEN (PC <- 0x0404 + 12 = 0x0410)!'
          );
        }
      } else if (lineIdx === 2) {
        setRegs((prev) => ({ ...prev, 'a0 / ECX': '1 (Signed: -1 < 5 is TRUE)' }));
        setLineIdx(3);
        setPcAddress(0x040C);
        setBranchStatus('NONE');
        setBranchReason('Then-body executed: set result a0 / ECX = 1.');
      } else if (lineIdx === 3) {
        setLineIdx(5);
        setPcAddress(0x0414);
        setBranchStatus('TAKEN');
        setBranchReason('Unconditional jump `j done_if` (PC <- 0x040C + 8 = 0x0414).');
      } else if (lineIdx === 4) {
        setRegs((prev) => ({
          ...prev,
          'a0 / ECX': '0 (Unsigned Trap: 0xFFFFFFFF < 5 is FALSE!)',
        }));
        setLineIdx(5);
        setPcAddress(0x0414);
        setBranchStatus('NONE');
        setBranchReason('Else-branch executed: set result a0 / ECX = 0.');
      } else {
        resetExecution(programId, trapCompareMode, switchCaseVal);
      }
      return;
    }

    if (programId === 'for_loop_sum') {
      if (lineIdx === 0) {
        setLineIdx(1);
        setPcAddress(0x0504);
        setFlags({ ZF: 0, SF: 1, CF: 1, OF: 0 });
        setBranchReason('Entering loop_header with i = 0, N = 4.');
      } else if (lineIdx === 1) {
        // Test i >= 4
        if (loopI >= 4) {
          setFlags({ ZF: 1, SF: 0, CF: 0, OF: 0 });
          setLineIdx(5);
          setPcAddress(0x0514);
          setBranchStatus('TAKEN');
          setBranchReason(
            'i == 4: `bge t0, t1, loop_exit` / `jge` IS TAKEN (PC <- 0x0504 + 16 = 0x0514)! Loop exits.'
          );
        } else {
          setFlags({ ZF: 0, SF: 1, CF: 1, OF: 0 });
          setLineIdx(2);
          setPcAddress(0x0508);
          setBranchStatus('NOT_TAKEN');
          setBranchReason(
            `i = ${loopI} < 4: Exit branch NOT TAKEN. Proceeding into loop_body.`
          );
        }
      } else if (lineIdx === 2) {
        const added = loopArray[loopI] ?? 0;
        const nextSum = loopSum + added;
        setLoopSum(nextSum);
        setRegs((prev) => ({
          ...prev,
          's0 / EAX (sum)': `${nextSum} (+A[${loopI}]=${added})`,
        }));
        setLineIdx(3);
        setPcAddress(0x050C);
        setBranchStatus('NONE');
        setBranchReason(`Loaded A[${loopI}] = ${added} at byte offset +${loopI * 4}; sum = ${nextSum}.`);
      } else if (lineIdx === 3) {
        const nextI = loopI + 1;
        setLoopI(nextI);
        setRegs((prev) => ({
          ...prev,
          't0 / ECX (i)': `${nextI}`,
        }));
        setLineIdx(4);
        setPcAddress(0x0510);
        setBranchStatus('NONE');
        setBranchReason(`Incremented loop index i -> ${nextI}.`);
      } else if (lineIdx === 4) {
        setLineIdx(1);
        setPcAddress(0x0504);
        setBranchStatus('TAKEN');
        setBranchReason(
          'Backward jump `j loop_header` TAKEN (PC <- 0x0510 - 12 = 0x0504)!'
        );
      } else {
        resetExecution(programId, trapCompareMode, switchCaseVal);
      }
      return;
    }

    // Program 3: switch Jump Table
    if (lineIdx === 0) {
      if (switchCaseVal < 0 || switchCaseVal > 2) {
        setFlags({ ZF: 0, SF: 0, CF: 0, OF: 0 });
        setLineIdx(5);
        setPcAddress(0x0614);
        setBranchStatus('TAKEN');
        setBranchReason(
          `case = ${switchCaseVal} is out of bounds [0..2] -> jumps directly to default_case (0x0614)!`
        );
      } else {
        setFlags({ ZF: 0, SF: 1, CF: 1, OF: 0 });
        setLineIdx(1);
        setPcAddress(0x0604);
        setBranchStatus('TAKEN');
        setBranchReason(
          `Bounds check passed (0 <= ${switchCaseVal} < 3). Proceeding to Jump Table lookup.`
        );
      }
    } else if (lineIdx === 1) {
      const targetLine = 2 + switchCaseVal; // lines 2, 3, 4
      const targetAddr = 0x0608 + switchCaseVal * 4;
      setLineIdx(targetLine);
      setPcAddress(targetAddr);
      setBranchStatus('TAKEN');
      setBranchReason(
        `O(1) Indirect Jump: Read JTABLE[${switchCaseVal}] = 0x${targetAddr
          .toString(16)
          .toUpperCase()
          .padStart(4, '0')} -> PC jumps directly to case_${switchCaseVal}!`
      );
    } else if (lineIdx >= 2 && lineIdx <= 4) {
      const outVal = (lineIdx - 1) * 100;
      setRegs((prev) => ({
        ...prev,
        'a1 / EAX (out)': `${outVal} (Handled by case_${lineIdx - 2})`,
      }));
      setLineIdx(5);
      setPcAddress(0x0614);
      setBranchStatus('TAKEN');
      setBranchReason(`case_${lineIdx - 2} set output = ${outVal} and jumped to switch_done.`);
    } else {
      resetExecution(programId, trapCompareMode, switchCaseVal);
    }
  };

  useEffect(() => {
    if (!autoRun) return;
    const timer = setInterval(() => {
      stepProgram();
    }, 850);
    return () => clearInterval(timer);
  });

  // Tab 2 calculations
  const relocatedPc = branchPcBase + codeRelocationShift;
  const relocatedTarget = targetLabelBase + codeRelocationShift;
  const pcRelativeOffsetBytes = relocatedTarget - relocatedPc;
  const pcRelativeInstructions = pcRelativeOffsetBytes / 4;

  useEffect(() => {
    if (onStateChange) {
      onStateChange(
        `ControlFlowBranchLab [${activeTab}/${programId}]: PC=0x${pcAddress
          .toString(16)
          .toUpperCase()
          .padStart(4, '0')}, Branch=${branchStatus}, RFLAGS=[ZF=${flags.ZF}, SF=${
          flags.SF
        }, CF=${flags.CF}, OF=${flags.OF}], RelOffset=${pcRelativeOffsetBytes}B`
      );
    }
  }, [
    activeTab,
    programId,
    pcAddress,
    branchStatus,
    flags,
    pcRelativeOffsetBytes,
    onStateChange,
  ]);

  return (
    <div className="space-y-5 text-slate-200">
      {/* Top Bar: Tabs & Hint Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/90 border border-slate-800 p-3 rounded-lg">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('branch_stepper')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
              activeTab === 'branch_stepper'
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" />
            Tab 1: Dual-ISA Branch, Flags & Loop Stepper
          </button>

          <button
            onClick={() => setActiveTab('pc_relative')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
              activeTab === 'pc_relative'
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Tab 2: PC-Relative Branch Offset Calculator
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
          {showHint ? 'Hide Flag Conditions & Compiler Hints' : 'Hint Toggle (Flag Logic & Inversion)'}
        </button>
      </div>

      {/* ====================================================================
          TAB 1: DUAL-ISA BRANCH, FLAGS & LOOP STEPPER
         ==================================================================== */}
      {activeTab === 'branch_stepper' && (
        <div className="space-y-4">
          {/* Program Selector & Controls */}
          <div className="bg-slate-900/70 border border-slate-800 p-3.5 rounded-lg space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setProgramId('signed_unsigned_trap');
                    resetExecution('signed_unsigned_trap', trapCompareMode, switchCaseVal);
                  }}
                  className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                    programId === 'signed_unsigned_trap'
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  1. if/else Signed vs. Unsigned Trap (-1 vs. 5)
                </button>
                <button
                  onClick={() => {
                    setProgramId('for_loop_sum');
                    resetExecution('for_loop_sum', trapCompareMode, switchCaseVal);
                  }}
                  className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                    programId === 'for_loop_sum'
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  2. for-Loop Array Sum (Backward Branch)
                </button>
                <button
                  onClick={() => {
                    setProgramId('switch_jump_table');
                    resetExecution('switch_jump_table', trapCompareMode, switchCaseVal);
                  }}
                  className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                    programId === 'switch_jump_table'
                      ? 'bg-purple-500/20 border-purple-400 text-purple-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  3. switch Jump Table O(1) Dispatch
                </button>
              </div>

              {/* Sub-controls for Program 1 or Program 3 */}
              {programId === 'signed_unsigned_trap' && (
                <div className="flex items-center gap-1.5 font-mono text-xs">
                  <span className="text-slate-400">Branch Type:</span>
                  <button
                    onClick={() => {
                      setTrapCompareMode('signed');
                      resetExecution('signed_unsigned_trap', 'signed', switchCaseVal);
                    }}
                    className={`px-2.5 py-1 rounded border cursor-pointer ${
                      trapCompareMode === 'signed'
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Signed (bge / jge)
                  </button>
                  <button
                    onClick={() => {
                      setTrapCompareMode('unsigned');
                      resetExecution('signed_unsigned_trap', 'unsigned', switchCaseVal);
                    }}
                    className={`px-2.5 py-1 rounded border cursor-pointer ${
                      trapCompareMode === 'unsigned'
                        ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    Unsigned Trap (bgeu / jae)
                  </button>
                </div>
              )}

              {programId === 'switch_jump_table' && (
                <div className="flex items-center gap-1.5 font-mono text-xs">
                  <span className="text-slate-400">Input case (a0/EDI):</span>
                  {[0, 1, 2, 5].map((cVal) => (
                    <button
                      key={cVal}
                      onClick={() => {
                        setSwitchCaseVal(cVal);
                        resetExecution('switch_jump_table', trapCompareMode, cVal);
                      }}
                      className={`px-2.5 py-1 rounded border cursor-pointer ${
                        switchCaseVal === cVal
                          ? 'bg-purple-500/20 border-purple-400 text-purple-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      case {cVal}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Step / Auto-Run / Reset Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  onClick={stepProgram}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-semibold transition-colors cursor-pointer"
                >
                  <StepForward className="w-4 h-4" />
                  Step Instruction (PC = 0x{pcAddress.toString(16).toUpperCase().padStart(4, '0')})
                </button>

                <button
                  onClick={() => setAutoRun((a) => !a)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded font-mono text-xs border transition-colors cursor-pointer ${
                    autoRun
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  {autoRun ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {autoRun ? 'Pause' : 'Auto-Step'}
                </button>

                <button
                  onClick={() => resetExecution(programId, trapCompareMode, switchCaseVal)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-mono text-xs transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-slate-400">
                  Branch Outcome:{' '}
                  <strong
                    className={
                      branchStatus === 'TAKEN'
                        ? 'text-emerald-400'
                        : branchStatus === 'NOT_TAKEN'
                        ? 'text-amber-400'
                        : 'text-slate-500'
                    }
                  >
                    {branchStatus}
                  </strong>
                </span>
              </div>
            </div>

            <div className="p-2.5 rounded bg-slate-950 border border-slate-800 text-xs font-mono text-cyan-200">
              {branchReason}
            </div>
          </div>

          {/* Main Grid: Dual-ISA Code Listing (Left 7 Cols) + RFLAGS & Register State (Right 5 Cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 bg-slate-950/90 border border-slate-800 rounded-lg p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-cyan-400 font-semibold uppercase">
                  Live Control-Flow Assembly Trace (RISC-V vs. x86-64)
                </span>
                <span className="text-amber-300 font-bold">
                  PC / RIP → 0x{pcAddress.toString(16).toUpperCase().padStart(4, '0')}
                </span>
              </div>

              <div className="space-y-1.5 font-mono text-xs">
                {listing.map((row, idx) => {
                  const isCurrent = idx === lineIdx;
                  return (
                    <div
                      key={row.addrHex}
                      className={`p-2.5 rounded-lg border transition-all ${
                        isCurrent
                          ? 'bg-cyan-950/50 border-cyan-400 shadow-sm'
                          : 'bg-slate-900/70 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-bold ${
                              isCurrent ? 'text-cyan-300' : 'text-slate-500'
                            }`}
                          >
                            {isCurrent ? '▶ PC' : '    '} {row.addrHex}
                          </span>
                          {row.label && (
                            <span className="text-amber-300 font-bold">{row.label}</span>
                          )}
                        </div>
                        <span className="text-slate-400 text-[10px]">{row.comment}</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-slate-800/80">
                        <div>
                          <span className="text-[10px] text-emerald-400 uppercase block">
                            RISC-V (Flagless Compare-and-Branch):
                          </span>
                          <span className="text-emerald-200 font-semibold">{row.riscv}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-purple-400 uppercase block">
                            x86-64 (CMP + RFLAGS + Jcc):
                          </span>
                          <span className="text-purple-200 font-semibold">{row.x86}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right 5 Cols: x86-64 RFLAGS LEDs + Live Register Watch */}
            <div className="lg:col-span-5 space-y-4">
              {/* x86-64 RFLAGS Status Panel */}
              <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-purple-400 font-semibold uppercase flex items-center gap-1.5">
                    <Cpu className="w-4 h-4" />
                    x86-64 RFLAGS Condition Codes
                  </span>
                  <span className="text-slate-400">Set by CMP (A - B)</span>
                </div>

                <div className="grid grid-cols-4 gap-2 font-mono text-xs text-center">
                  {[
                    { key: 'ZF' as const, label: 'ZF (Zero)', desc: 'A == B' },
                    { key: 'SF' as const, label: 'SF (Sign)', desc: 'MSB of A-B' },
                    { key: 'CF' as const, label: 'CF (Carry)', desc: 'A <u B Borrow' },
                    { key: 'OF' as const, label: 'OF (Overflow)', desc: 'Signed Ovfl' },
                  ].map((f) => {
                    const val = flags[f.key];
                    return (
                      <div
                        key={f.key}
                        className={`p-2.5 rounded border ${
                          val === 1
                            ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                            : 'bg-slate-900 border-slate-800 text-slate-500'
                        }`}
                      >
                        <div className="text-[10px]">{f.label}</div>
                        <div className="text-base font-bold my-0.5">{val}</div>
                        <div className="text-[9px] opacity-80">{f.desc}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="p-2.5 rounded bg-slate-900 border border-slate-800 font-mono text-[11px] text-slate-300 space-y-1">
                  <div>
                    <strong className="text-emerald-300">Signed Branch (jl / jge):</strong> Compares{' '}
                    <code>SF != OF</code> ({flags.SF} != {flags.OF} is{' '}
                    <strong>{flags.SF !== flags.OF ? 'TRUE → A <s B' : 'FALSE → A >=s B'}</strong>)
                  </div>
                  <div>
                    <strong className="text-rose-300">Unsigned Branch (jb / jae):</strong> Checks{' '}
                    <code>CF == 1</code> (CF={flags.CF} is{' '}
                    <strong>{flags.CF === 1 ? 'TRUE → A <u B' : 'FALSE → A >=u B'}</strong>)
                  </div>
                </div>
              </div>

              {/* Register & Variable Watch */}
              <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-4 space-y-2.5 font-mono text-xs">
                <div className="text-emerald-400 font-semibold uppercase">
                  Live Register & Loop State Watch
                </div>
                {Object.entries(regs).map(([k, v]) => (
                  <div
                    key={k}
                    className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between"
                  >
                    <span className="text-cyan-300 font-bold">{k}</span>
                    <span className="text-slate-100">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: PC-RELATIVE BRANCH OFFSET CALCULATOR
         ==================================================================== */}
      {activeTab === 'pc_relative' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-slate-950/90 border border-slate-800 rounded-lg p-4 space-y-4 font-mono text-xs">
            <h4 className="text-cyan-400 font-semibold uppercase">
              Interactive PC-Relative Branch Offset Calculator (Target - PC)
            </h4>

            <div className="space-y-3 bg-slate-900/90 border border-slate-800 p-3.5 rounded">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">
                  Branch Instruction Address (Base PC):{' '}
                  <strong className="text-cyan-300">
                    0x{branchPcBase.toString(16).toUpperCase().padStart(4, '0')}
                  </strong>
                </span>
                <input
                  type="range"
                  min={0x1000}
                  max={0x1040}
                  step={4}
                  value={branchPcBase}
                  onChange={(e) => setBranchPcBase(Number(e.target.value))}
                  className="w-40 accent-cyan-400"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-300">
                  Target Label Address (loop / else):{' '}
                  <strong className="text-emerald-300">
                    0x{targetLabelBase.toString(16).toUpperCase().padStart(4, '0')}
                  </strong>
                </span>
                <input
                  type="range"
                  min={0x0fe0}
                  max={0x1040}
                  step={4}
                  value={targetLabelBase}
                  onChange={(e) => setTargetLabelBase(Number(e.target.value))}
                  className="w-40 accent-emerald-400"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <span className="text-slate-300">
                  OS ASLR Relocation Shift (+0x
                  {codeRelocationShift.toString(16).toUpperCase().padStart(4, '0')}):
                </span>
                <input
                  type="range"
                  min={0}
                  max={0x4000}
                  step={0x0400}
                  value={codeRelocationShift}
                  onChange={(e) => setCodeRelocationShift(Number(e.target.value))}
                  className="w-40 accent-purple-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center">
              <div className="p-3 rounded bg-slate-900 border border-slate-800">
                <div className="text-[10px] text-slate-400">Relocated Branch PC</div>
                <div className="text-sm font-bold text-cyan-300 mt-1">
                  0x{relocatedPc.toString(16).toUpperCase().padStart(4, '0')}
                </div>
              </div>
              <div className="p-3 rounded bg-slate-900 border border-slate-800">
                <div className="text-[10px] text-slate-400">Relocated Target Label</div>
                <div className="text-sm font-bold text-emerald-300 mt-1">
                  0x{relocatedTarget.toString(16).toUpperCase().padStart(4, '0')}
                </div>
              </div>
              <div className="p-3 rounded bg-amber-500/15 border border-amber-400">
                <div className="text-[10px] text-amber-300">PC-Relative Byte Offset</div>
                <div className="text-sm font-bold text-amber-200 mt-1">
                  {pcRelativeOffsetBytes >= 0
                    ? `+${pcRelativeOffsetBytes}`
                    : pcRelativeOffsetBytes}{' '}
                  bytes ({pcRelativeInstructions >= 0 ? `+${pcRelativeInstructions}` : pcRelativeInstructions}{' '}
                  instrs)
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-slate-950/90 border border-slate-800 rounded-lg p-4 space-y-3 text-xs">
            <h4 className="font-mono text-emerald-400 font-semibold uppercase">
              Why Position-Independent Code Uses PC-Relative Offsets
            </h4>
            <p className="text-slate-300 leading-relaxed">
              Slide the <strong>OS ASLR Relocation Shift</strong> slider on the left! Notice that even when the Operating System loads your program or shared library (`.dll` / `.so`) at a completely different base address in RAM, the relative distance{' '}
              <code className="text-amber-300">Target - PC</code> stays strictly constant at{' '}
              <strong className="text-amber-300">{pcRelativeOffsetBytes} bytes</strong>!
            </p>
            <div className="bg-slate-900 p-3 rounded border border-slate-800">
              <MathBlock
                latex="\\text{PC}_{\\text{next}} = \\begin{cases} \\text{PC} + \\text{Offset}_{\\text{bytes}} & \\text{if Condition True (Taken)} \\\\ \\text{PC} + 4 & \\text{if Condition False (Not Taken)} \\end{cases}"
                displayMode={true}
              />
            </div>
          </div>
        </div>
      )}

      {/* Hint Overlay: x86-64 Flag Table & Compiler Branch Inversion */}
      {showHint && (
        <div className="p-4 rounded-lg bg-amber-950/30 border border-amber-500/40 space-y-3 text-xs">
          <div className="font-mono uppercase tracking-wider text-amber-300 font-semibold flex items-center gap-2">
            <span>Signed vs. Unsigned Branch Matrix & Compiler Condition Inversion</span>
            <ArrowRight className="w-3.5 h-3.5" />
            <span>Why Compilers Invert C++ if-Conditions</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono">
            <div className="p-3 rounded bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="text-cyan-300 font-bold">
                Signed Comparisons (Two&apos;s Complement int32_t):
              </div>
              <div>• A == B: RISC-V <code>beq</code> | x86 <code>je</code> (ZF == 1)</div>
              <div>• A &lt; B:  RISC-V <code>blt</code> | x86 <code>jl</code> (SF != OF)</div>
              <div>• A &ge; B: RISC-V <code>bge</code> | x86 <code>jge</code> (SF == OF)</div>
            </div>
            <div className="p-3 rounded bg-slate-950 border border-slate-800 space-y-1.5">
              <div className="text-emerald-300 font-bold">
                Unsigned Comparisons (uint32_t / Pointers / Bounds):
              </div>
              <div>• A &lt;u B:  RISC-V <code>bltu</code> | x86 <code>jb</code> (CF == 1)</div>
              <div>• A &ge;u B: RISC-V <code>bgeu</code> | x86 <code>jae</code> (CF == 0)</div>
              <div>• Compiler Rule: For <code>if (A &lt; B) &#123; then &#125;</code>, emit <code>bge/jge else_label</code> to fall straight into the then-block!</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ControlFlowBranchLab;
