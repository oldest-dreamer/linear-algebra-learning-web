import React, { useState, useEffect } from 'react';
import {
  Layers,
  AlertTriangle,
  Eye,
  Play,
  Pause,
  RotateCcw,
  StepForward,
  StepBack,
  ShieldAlert,
  Cpu,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface StackFrameCallLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type TraceScenario = 'leaf_nonleaf' | 'recursive_fact4' | 'stack_overflow';
type IsaSyntax = 'riscv' | 'x86_64';

interface StackSlot {
  addrHex: string;
  frameOwner: string;
  colorClass: string;
  contents: string;
  isSpHere?: boolean;
  isFpHere?: boolean;
  isGuardZone?: boolean;
}

interface TraceFrameStep {
  title: string;
  phaseTag: 'CALLER' | 'PROLOGUE' | 'BODY' | 'LEAF' | 'EPILOGUE' | 'CRASH';
  riscvLine: string;
  x86Line: string;
  spHex: string;
  fpHex: string;
  raVal: string;
  a0Val: string;
  s0Val: string;
  narrative: string;
  activeSlots: {
    addrHex: string;
    frameOwner: string;
    colorClass: string;
    contents: string;
  }[];
}

const STACK_ADDRESSES = [
  '0x7FFF_F000',
  '0x7FFF_EFF8',
  '0x7FFF_EFF0',
  '0x7FFF_EFE8',
  '0x7FFF_EFE0',
  '0x7FFF_EFD8',
  '0x7FFF_EFD0',
  '0x7FFF_EFC8',
  '0x7FFF_EFC0',
  '0x7FFF_EFB8',
];

export const StackFrameCallLab: React.FC<StackFrameCallLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [scenario, setScenario] = useState<TraceScenario>('leaf_nonleaf');
  const [isaSyntax, setIsaSyntax] = useState<IsaSyntax>('riscv');
  const [forgetSaveRaBug, setForgetSaveRaBug] = useState<boolean>(false);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [stepIdx, setStepIdx] = useState<number>(0);
  const [autoRun, setAutoRun] = useState<boolean>(false);

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHint(externalHintToggle);
    }
  }, [externalHintToggle]);

  // Build step sequence based on scenario & forgetSaveRaBug
  const getTraceSteps = (): TraceFrameStep[] => {
    if (scenario === 'leaf_nonleaf') {
      if (!forgetSaveRaBug) {
        return [
          {
            title: '1. main() Calls Non-Leaf compute(10)',
            phaseTag: 'CALLER',
            riscvLine: 'addi a0, x0, 10  ; jal ra, compute (ra <- 0x0408)',
            x86Line: 'mov edi, 10      ; call compute (pushes RIP=0x0408)',
            spHex: '0x7FFF_F000',
            fpHex: '0x7FFF_F000',
            raVal: '0x0408 (main+4)',
            a0Val: '10',
            s0Val: '99 (main preserved)',
            narrative:
              'main() places argument 10 in a0/EDI and executes `jal ra, compute` (`call`), storing return address 0x0408 into `ra` (or pushing it onto the stack in x86-64).',
            activeSlots: [
              {
                addrHex: '0x7FFF_F000',
                frameOwner: 'main()',
                colorClass: 'border-slate-700 bg-slate-900',
                contents: 'main() caller frame base',
              },
            ],
          },
          {
            title: '2. compute() Prologue: Allocate 16B Frame & Spill ra + s0',
            phaseTag: 'PROLOGUE',
            riscvLine: 'addi sp, sp, -16 ; sw ra, 8(sp) ; sw s0, 0(sp)',
            x86Line: 'push rbp ; mov rbp, rsp ; push rbx ; sub rsp, 8',
            spHex: '0x7FFF_EFF0',
            fpHex: '0x7FFF_F000',
            raVal: '0x0408 (main+4)',
            a0Val: '10',
            s0Val: '99 (saved on stack)',
            narrative:
              'Because compute() is a NON-LEAF function (it calls helper) AND uses callee-saved register s0/RBX, its Prologue decrements sp by 16 bytes (16-byte aligned!) and saves BOTH `ra` (0x0408) and old `s0` (99) onto the stack.',
            activeSlots: [
              {
                addrHex: '0x7FFF_F000',
                frameOwner: 'main()',
                colorClass: 'border-slate-700 bg-slate-900',
                contents: 'main() caller frame base',
              },
              {
                addrHex: '0x7FFF_EFF8',
                frameOwner: 'compute()',
                colorClass: 'border-cyan-500/60 bg-cyan-950/40',
                contents: 'Saved ra = 0x0408 (Return to main)',
              },
              {
                addrHex: '0x7FFF_EFF0',
                frameOwner: 'compute()',
                colorClass: 'border-cyan-500/60 bg-cyan-950/40',
                contents: 'Saved s0/RBX = 99 (Callee-Saved)',
              },
            ],
          },
          {
            title: '3. compute() Body: Save Local in s0 & Call Leaf helper(10)',
            phaseTag: 'BODY',
            riscvLine: 'mv s0, a0        ; jal ra, helper (ra <- 0x0420!)',
            x86Line: 'mov ebx, edi     ; call helper (RIP=0x0420)',
            spHex: '0x7FFF_EFF0',
            fpHex: '0x7FFF_F000',
            raVal: '0x0420 (compute+12)',
            a0Val: '10',
            s0Val: '10 (safe in s0)',
            narrative:
              'compute() copies argument 10 into `s0` (which helper is forbidden to corrupt!) and calls `jal ra, helper`. Notice that `ra` is now overwritten with `0x0420`—which is why saving `0x0408` at `0x7FFF_EFF8` was mandatory!',
            activeSlots: [
              {
                addrHex: '0x7FFF_F000',
                frameOwner: 'main()',
                colorClass: 'border-slate-700 bg-slate-900',
                contents: 'main() caller frame base',
              },
              {
                addrHex: '0x7FFF_EFF8',
                frameOwner: 'compute()',
                colorClass: 'border-cyan-500/60 bg-cyan-950/40',
                contents: 'Saved ra = 0x0408 (Return to main)',
              },
              {
                addrHex: '0x7FFF_EFF0',
                frameOwner: 'compute()',
                colorClass: 'border-cyan-500/60 bg-cyan-950/40',
                contents: 'Saved s0/RBX = 99 (Callee-Saved)',
              },
            ],
          },
          {
            title: '4. Leaf Function helper(10): Zero Stack Allocation!',
            phaseTag: 'LEAF',
            riscvLine: 'slli a0, a0, 1   ; ret (jalr x0, 0(ra) -> 0x0420)',
            x86Line: 'lea eax, [rdi+rdi] ; ret',
            spHex: '0x7FFF_EFF0',
            fpHex: '0x7FFF_F000',
            raVal: '0x0420 (compute+12)',
            a0Val: '20 (10 * 2)',
            s0Val: '10 (preserved)',
            narrative:
              'helper() is a LEAF function (it makes no calls) and only touches caller-saved/argument register `a0`. It needs ZERO stack space and returns `a0 = 20` directly to `ra = 0x0420`!',
            activeSlots: [
              {
                addrHex: '0x7FFF_F000',
                frameOwner: 'main()',
                colorClass: 'border-slate-700 bg-slate-900',
                contents: 'main() caller frame base',
              },
              {
                addrHex: '0x7FFF_EFF8',
                frameOwner: 'compute()',
                colorClass: 'border-cyan-500/60 bg-cyan-950/40',
                contents: 'Saved ra = 0x0408 (Return to main)',
              },
              {
                addrHex: '0x7FFF_EFF0',
                frameOwner: 'compute()',
                colorClass: 'border-cyan-500/60 bg-cyan-950/40',
                contents: 'Saved s0/RBX = 99 (Callee-Saved)',
              },
            ],
          },
          {
            title: '5. compute() Epilogue: Restore s0 & ra, Deallocate sp, Return',
            phaseTag: 'EPILOGUE',
            riscvLine: 'add a0, a0, s0 ; lw s0, 0(sp) ; lw ra, 8(sp) ; addi sp, sp, 16 ; ret',
            x86Line: 'add eax, ebx   ; add rsp, 8 ; pop rbx ; pop rbp ; ret',
            spHex: '0x7FFF_F000',
            fpHex: '0x7FFF_F000',
            raVal: '0x0408 (Restored!)',
            a0Val: '30 (20 + 10)',
            s0Val: '99 (Restored!)',
            narrative:
              'compute() adds `a0 = 20 + s0(10) = 30`. Then its Epilogue restores `s0 = 99` and `ra = 0x0408` from the stack, adds `+16` to `sp` (`0x7FFF_F000`), and executes `ret` back to `main()`!',
            activeSlots: [
              {
                addrHex: '0x7FFF_F000',
                frameOwner: 'main()',
                colorClass: 'border-emerald-500/60 bg-emerald-950/30',
                contents: 'main() resumed cleanly (a0=30, s0=99)',
              },
            ],
          },
        ];
      }

      // Buggy Non-Leaf trace when forgetSaveRaBug === true
      return [
        {
          title: '1. [BUG MODE] main() Calls compute(10) (ra = 0x0408)',
          phaseTag: 'CALLER',
          riscvLine: 'jal ra, compute  ; ra = 0x0408',
          x86Line: 'call compute',
          spHex: '0x7FFF_F000',
          fpHex: '0x7FFF_F000',
          raVal: '0x0408 (main+4)',
          a0Val: '10',
          s0Val: '99',
          narrative:
            'main() calls compute(10) and puts return address 0x0408 into `ra`. Watch what happens next when compute() FORGETS to save `ra` on the stack!',
          activeSlots: [
            {
              addrHex: '0x7FFF_F000',
              frameOwner: 'main()',
              colorClass: 'border-slate-700 bg-slate-900',
              contents: 'main() caller frame (ra NOT saved!)',
            },
          ],
        },
        {
          title: '2. [BUG!] compute() Calls helper() WITHOUT Saving ra!',
          phaseTag: 'CRASH',
          riscvLine: 'jal ra, helper   ; CLOBBERS ra: 0x0408 -> 0x0420!',
          x86Line: '/* Buggy overwritten return address -> 0x0420 */',
          spHex: '0x7FFF_F000',
          fpHex: '0x7FFF_F000',
          raVal: '0x0420 (0x0408 LOST FOREVER!)',
          a0Val: '20',
          s0Val: '10 (99 LOST!)',
          narrative:
            'FATAL ABI BUG: Because compute() did not spill `ra` (0x0408) onto the stack before executing `jal ra, helper`, `ra` is overwritten with `0x0420` (inside compute)!',
          activeSlots: [
            {
              addrHex: '0x7FFF_F000',
              frameOwner: 'BUG!',
              colorClass: 'border-rose-500 bg-rose-950/50',
              contents: '0x0408 return address to main() LOST!',
            },
          ],
        },
        {
          title: '3. [INFINITE LOOP!] compute() Executes ret (Jumps Back to Itself!)',
          phaseTag: 'CRASH',
          riscvLine: 'ret (jalr x0, 0(ra)) -> Jumps to 0x0420 inside compute()!',
          x86Line: 'ret -> Infinite Return-Address Loop!',
          spHex: '0x7FFF_F000',
          fpHex: '0x7FFF_F000',
          raVal: '0x0420 (Infinite Loop!)',
          a0Val: '30 -> 40 -> 50...',
          s0Val: 'Corrupted',
          narrative:
            'When compute() finishes and executes `ret` (`jalr x0, 0(ra)`), `ra` still holds `0x0420` (the line inside compute right after `jal helper`)! The CPU jumps back into compute() forever instead of returning to main()!',
          activeSlots: [
            {
              addrHex: '0x7FFF_F000',
              frameOwner: 'CRASH',
              colorClass: 'border-rose-500 bg-rose-950/60',
              contents: 'INFINITE LOOP: ret jumps to 0x0420 instead of main!',
            },
          ],
        },
      ];
    }

    if (scenario === 'recursive_fact4') {
      return [
        {
          title: '1. Call fact(4): Frame 1 Pushed (sp = 0x7FFF_EFF0)',
          phaseTag: 'PROLOGUE',
          riscvLine: 'addi sp, sp, -16 ; sw ra, 8(sp) ; sw a0, 0(sp) [n=4]',
          x86Line: 'push rbp ; push rdi (n=4) ; call fact(3)',
          spHex: '0x7FFF_EFF0',
          fpHex: '0x7FFF_F000',
          raVal: '0x0408 (main)',
          a0Val: '4 -> 3',
          s0Val: '—',
          narrative:
            'fact(4) allocates 16 bytes, saves `ra = 0x0408` and `n = 4` on the stack, sets `a0 = 3`, and calls `fact(3)`.',
          activeSlots: [
            {
              addrHex: '0x7FFF_F000',
              frameOwner: 'main()',
              colorClass: 'border-slate-700 bg-slate-900',
              contents: 'main() caller base',
            },
            {
              addrHex: '0x7FFF_EFF8',
              frameOwner: 'fact(4)',
              colorClass: 'border-cyan-500/60 bg-cyan-950/40',
              contents: 'fact(4): Saved ra = 0x0408',
            },
            {
              addrHex: '0x7FFF_EFF0',
              frameOwner: 'fact(4)',
              colorClass: 'border-cyan-500/60 bg-cyan-950/40',
              contents: 'fact(4): Saved n = 4',
            },
          ],
        },
        {
          title: '2. Call fact(3): Frame 2 Pushed (sp = 0x7FFF_EFE0)',
          phaseTag: 'PROLOGUE',
          riscvLine: 'addi sp, sp, -16 ; sw ra, 8(sp) ; sw a0, 0(sp) [n=3]',
          x86Line: 'push rbp ; push rdi (n=3) ; call fact(2)',
          spHex: '0x7FFF_EFE0',
          fpHex: '0x7FFF_EFF0',
          raVal: '0x0518 (fact+24)',
          a0Val: '3 -> 2',
          s0Val: '—',
          narrative:
            'fact(3) grows the stack downward by another 16 bytes to `0x7FFF_EFE0`, storing `ra = 0x0518` and `n = 3`.',
          activeSlots: [
            {
              addrHex: '0x7FFF_F000',
              frameOwner: 'main()',
              colorClass: 'border-slate-700 bg-slate-900',
              contents: 'main() caller base',
            },
            {
              addrHex: '0x7FFF_EFF8',
              frameOwner: 'fact(4)',
              colorClass: 'border-cyan-500/60 bg-cyan-950/40',
              contents: 'fact(4): Saved ra = 0x0408',
            },
            {
              addrHex: '0x7FFF_EFF0',
              frameOwner: 'fact(4)',
              colorClass: 'border-cyan-500/60 bg-cyan-950/40',
              contents: 'fact(4): Saved n = 4',
            },
            {
              addrHex: '0x7FFF_EFE8',
              frameOwner: 'fact(3)',
              colorClass: 'border-emerald-500/60 bg-emerald-950/40',
              contents: 'fact(3): Saved ra = 0x0518',
            },
            {
              addrHex: '0x7FFF_EFE0',
              frameOwner: 'fact(3)',
              colorClass: 'border-emerald-500/60 bg-emerald-950/40',
              contents: 'fact(3): Saved n = 3',
            },
          ],
        },
        {
          title: '3. Call fact(2) & Base Case fact(1) (sp = 0x7FFF_EFD0)',
          phaseTag: 'LEAF',
          riscvLine: 'fact(2) saves n=2 -> calls fact(1) [Base Case: a0 = 1, ret!]',
          x86Line: 'cmp edi, 1 ; jle base_case -> mov eax, 1 ; ret',
          spHex: '0x7FFF_EFD0',
          fpHex: '0x7FFF_EFE0',
          raVal: '0x0518 (fact+24)',
          a0Val: '1 (Base Case!)',
          s0Val: '—',
          narrative:
            'fact(2) pushes its frame at `0x7FFF_EFD0` and calls `fact(1)`. Because `n <= 1`, `fact(1)` hits the base case immediately and returns `a0 = 1` without further recursion!',
          activeSlots: [
            {
              addrHex: '0x7FFF_F000',
              frameOwner: 'main()',
              colorClass: 'border-slate-700 bg-slate-900',
              contents: 'main() caller base',
            },
            {
              addrHex: '0x7FFF_EFF8',
              frameOwner: 'fact(4)',
              colorClass: 'border-cyan-500/60 bg-cyan-950/40',
              contents: 'fact(4): Saved ra = 0x0408',
            },
            {
              addrHex: '0x7FFF_EFF0',
              frameOwner: 'fact(4)',
              colorClass: 'border-cyan-500/60 bg-cyan-950/40',
              contents: 'fact(4): Saved n = 4',
            },
            {
              addrHex: '0x7FFF_EFE8',
              frameOwner: 'fact(3)',
              colorClass: 'border-emerald-500/60 bg-emerald-950/40',
              contents: 'fact(3): Saved ra = 0x0518',
            },
            {
              addrHex: '0x7FFF_EFE0',
              frameOwner: 'fact(3)',
              colorClass: 'border-emerald-500/60 bg-emerald-950/40',
              contents: 'fact(3): Saved n = 3',
            },
            {
              addrHex: '0x7FFF_EFD8',
              frameOwner: 'fact(2)',
              colorClass: 'border-purple-500/60 bg-purple-950/40',
              contents: 'fact(2): Saved ra = 0x0518',
            },
            {
              addrHex: '0x7FFF_EFD0',
              frameOwner: 'fact(2)',
              colorClass: 'border-purple-500/60 bg-purple-950/40',
              contents: 'fact(2): Saved n = 2',
            },
          ],
        },
        {
          title: '4. Unwind Stack Upward: 1 * 2 * 3 * 4 = 24 (sp -> 0x7FFF_F000)',
          phaseTag: 'EPILOGUE',
          riscvLine: 'lw t0, 0(sp) ; mul a0, a0, t0 ; lw ra, 8(sp) ; addi sp, sp, 16 ; ret',
          x86Line: 'pop rdi ; imul eax, edi ; pop rbp ; ret (x3 frames)',
          spHex: '0x7FFF_F000',
          fpHex: '0x7FFF_F000',
          raVal: '0x0408 (Back in main!)',
          a0Val: '24 (4! = 24)',
          s0Val: '—',
          narrative:
            'Each frame pops its saved `n`, multiplies `a0 = a0 * n` (`1*2=2 -> 2*3=6 -> 6*4=24`), restores `ra`, increments `sp + 16`, and returns cleanly to `main()`!',
          activeSlots: [
            {
              addrHex: '0x7FFF_F000',
              frameOwner: 'main()',
              colorClass: 'border-emerald-500 bg-emerald-950/40',
              contents: 'All frames unwound! Final a0 / EAX = 24',
            },
          ],
        },
      ];
    }

    // Scenario 3: Stack Overflow Demo
    return [
      {
        title: '1. Unbounded Recursion: bad_recurse() Depth 1..2',
        phaseTag: 'PROLOGUE',
        riscvLine: 'bad_recurse: addi sp, sp, -16 ; sw ra, 8(sp) ; jal ra, bad_recurse',
        x86Line: 'bad_recurse: push rbp ; sub rsp, 8 ; call bad_recurse',
        spHex: '0x7FFF_EFE0',
        fpHex: '0x7FFF_F000',
        raVal: '0x060C',
        a0Val: '—',
        s0Val: '—',
        narrative:
          'A recursive function with a missing or unreachable base case allocates 16 bytes on every call without ever executing an epilogue.',
        activeSlots: [
          {
            addrHex: '0x7FFF_F000',
            frameOwner: 'main()',
            colorClass: 'border-slate-700 bg-slate-900',
            contents: 'main() base',
          },
          {
            addrHex: '0x7FFF_EFF8',
            frameOwner: 'Depth 1',
            colorClass: 'border-amber-500/60 bg-amber-950/40',
            contents: 'bad_recurse() Frame #1',
          },
          {
            addrHex: '0x7FFF_EFF0',
            frameOwner: 'Depth 1',
            colorClass: 'border-amber-500/60 bg-amber-950/40',
            contents: 'Saved ra = 0x060C',
          },
          {
            addrHex: '0x7FFF_EFE8',
            frameOwner: 'Depth 2',
            colorClass: 'border-amber-500/60 bg-amber-950/40',
            contents: 'bad_recurse() Frame #2',
          },
          {
            addrHex: '0x7FFF_EFE0',
            frameOwner: 'Depth 2',
            colorClass: 'border-amber-500/60 bg-amber-950/40',
            contents: 'Saved ra = 0x060C',
          },
        ],
      },
      {
        title: '2. Stack Pointer Plummets Toward Guard Page (sp = 0x7FFF_EFC0)',
        phaseTag: 'PROLOGUE',
        riscvLine: 'addi sp, sp, -16 ; sw ra, 8(sp) ; jal ra, bad_recurse (Depth 4)',
        x86Line: 'push rbp ; sub rsp, 8 ; call bad_recurse',
        spHex: '0x7FFF_EFC0',
        fpHex: '0x7FFF_F000',
        raVal: '0x060C',
        a0Val: '—',
        s0Val: '—',
        narrative:
          'Every call pushes `sp` 16 bytes lower in memory toward the OS Guard Page (`0x7FFF_EFB8`).',
        activeSlots: STACK_ADDRESSES.slice(0, 9).map((addr, i) => ({
          addrHex: addr,
          frameOwner: i === 0 ? 'main()' : `Depth ${Math.ceil(i / 2)}`,
          colorClass: 'border-amber-500/60 bg-amber-950/40',
          contents: i === 0 ? 'main() base' : 'Unfreed recursive frame',
        })),
      },
      {
        title: '3. STACK OVERFLOW (SIGSEGV / Page Fault at 0x7FFF_EFB8)!',
        phaseTag: 'CRASH',
        riscvLine: 'sw ra, 8(sp) -> Page Fault at Unmapped OS Guard Page 0x7FFF_EFB8!',
        x86Line: 'call bad_recurse -> SIGSEGV (Stack Overflow Exception)',
        spHex: '0x7FFF_EFB8',
        fpHex: '0x7FFF_F000',
        raVal: 'CRASH (SIGSEGV)',
        a0Val: '—',
        s0Val: '—',
        narrative:
          'STACK OVERFLOW: `sp` crosses into the unmapped Guard Page (`0x7FFF_EFB8`) below the stack segment. The CPU hardware MMU raises a Page Fault and the OS terminates the process with `SIGSEGV`!',
        activeSlots: STACK_ADDRESSES.map((addr, i) => ({
          addrHex: addr,
          frameOwner: i === 9 ? 'SIGSEGV!' : `Depth ${Math.ceil(i / 2)}`,
          colorClass:
            i === 9
              ? 'border-rose-500 bg-rose-950/80 text-rose-200'
              : 'border-rose-500/40 bg-rose-950/30',
          contents:
            i === 9
              ? 'STACK GUARD PAGE COLLISION (SIGSEGV)!'
              : 'Exhausted Stack Frame',
        })),
      },
    ];
  };

  const traceSteps = getTraceSteps();
  const clampedIdx = Math.min(stepIdx, traceSteps.length - 1);
  const currentStep = traceSteps[clampedIdx];

  useEffect(() => {
    if (!autoRun) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % traceSteps.length);
    }, 1000);
    return () => clearInterval(timer);
  }, [autoRun, traceSteps.length]);

  useEffect(() => {
    if (onStateChange) {
      onStateChange(
        `StackFrameCallLab [${scenario}/${isaSyntax}]: Step="${currentStep.title}", SP=${currentStep.spHex}, RA=${currentStep.raVal}, A0=${currentStep.a0Val}, BugMode=${forgetSaveRaBug}`
      );
    }
  }, [
    scenario,
    isaSyntax,
    currentStep.title,
    currentStep.spHex,
    currentStep.raVal,
    currentStep.a0Val,
    forgetSaveRaBug,
    onStateChange,
  ]);

  return (
    <div className="space-y-5 text-slate-200">
      {/* Top Toolbar: Scenario Presets, ISA Toggle & Hint Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/90 border border-slate-800 p-3 rounded-lg">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => {
              setScenario('leaf_nonleaf');
              setStepIdx(0);
              setAutoRun(false);
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
              scenario === 'leaf_nonleaf'
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            1. Leaf vs. Non-Leaf Call (main → compute → helper)
          </button>

          <button
            onClick={() => {
              setScenario('recursive_fact4');
              setStepIdx(0);
              setAutoRun(false);
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
              scenario === 'recursive_fact4'
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            2. Recursive factorial(4) Unwind
          </button>

          <button
            onClick={() => {
              setScenario('stack_overflow');
              setStepIdx(0);
              setAutoRun(false);
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition-colors cursor-pointer ${
              scenario === 'stack_overflow'
                ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            3. Stack Overflow Guard Demo
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsaSyntax((s) => (s === 'riscv' ? 'x86_64' : 'riscv'))}
            className="px-3 py-1.5 rounded text-xs font-mono bg-slate-900 border border-slate-700 text-cyan-300 hover:border-cyan-400 cursor-pointer"
          >
            ISA: {isaSyntax === 'riscv' ? 'RISC-V (sp/ra/a0)' : 'x86-64 (RSP/RBP/RDI)'}
          </button>

          <button
            onClick={() => setShowHint((h) => !h)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-mono border transition-colors cursor-pointer ${
              showHint
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            {showHint ? 'Hide Prologue/Epilogue Hints' : 'Hint Toggle (ABI & Alignment)'}
          </button>
        </div>
      </div>

      {/* Execution Stepper & Bug Toggle Deck */}
      <div className="bg-slate-900/70 border border-slate-800 p-3.5 rounded-lg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setStepIdx((p) => Math.max(0, p - 1))}
              disabled={clampedIdx === 0}
              className="flex items-center gap-1 px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-slate-200 font-mono text-xs cursor-pointer"
            >
              <StepBack className="w-3.5 h-3.5" />
              Prev
            </button>

            <button
              onClick={() => setStepIdx((p) => (p + 1) % traceSteps.length)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-semibold cursor-pointer"
            >
              <StepForward className="w-4 h-4" />
              Step Call Stack ({clampedIdx + 1} / {traceSteps.length})
            </button>

            <button
              onClick={() => setAutoRun((a) => !a)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded font-mono text-xs border cursor-pointer ${
                autoRun
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              {autoRun ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {autoRun ? 'Pause' : 'Auto-Step'}
            </button>

            <button
              onClick={() => {
                setAutoRun(false);
                setStepIdx(0);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-mono text-xs cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {scenario === 'leaf_nonleaf' && (
            <button
              onClick={() => {
                setForgetSaveRaBug((b) => !b);
                setStepIdx(0);
                setAutoRun(false);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded font-mono text-xs border transition-colors cursor-pointer ${
                forgetSaveRaBug
                  ? 'bg-rose-500/25 border-rose-400 text-rose-200 font-bold'
                  : 'bg-slate-950 border-slate-700 text-slate-300 hover:border-rose-400'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              {forgetSaveRaBug
                ? 'BUG ACTIVE: Forgot to Save ra (Click to Fix)'
                : 'Toggle Bug: Forget to Save ra in Non-Leaf'}
            </button>
          )}
        </div>

        {/* Active Instruction & Phase Banner */}
        <div className="p-3 rounded bg-slate-950 border border-slate-800 space-y-1.5 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-amber-300 font-bold">{currentStep.title}</span>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                currentStep.phaseTag === 'CRASH'
                  ? 'bg-rose-500/20 border border-rose-500 text-rose-300'
                  : currentStep.phaseTag === 'PROLOGUE'
                  ? 'bg-cyan-500/20 border border-cyan-500 text-cyan-200'
                  : currentStep.phaseTag === 'EPILOGUE'
                  ? 'bg-emerald-500/20 border border-emerald-500 text-emerald-200'
                  : 'bg-purple-500/20 border border-purple-500 text-purple-200'
              }`}
            >
              PHASE: {currentStep.phaseTag}
            </span>
          </div>
          <div className="text-emerald-300 font-semibold">
            {isaSyntax === 'riscv' ? currentStep.riscvLine : currentStep.x86Line}
          </div>
          <p className="text-slate-300 font-sans text-xs leading-relaxed pt-1">
            {currentStep.narrative}
          </p>
        </div>
      </div>

      {/* Main Grid: Downward-Growing Stack Diagram (Left 7 Cols) + ABI Register Contract (Right 5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left 7 Cols: Vertical Stack Memory Diagram (High Address Top -> Low Address Bottom) */}
        <div className="lg:col-span-7 bg-slate-950/90 border border-slate-800 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-cyan-400 font-semibold uppercase flex items-center gap-1.5">
              <Layers className="w-4 h-4" />
              Downward-Growing Hardware Stack (High Addr → Low Addr)
            </span>
            <span className="text-slate-400">sp / rsp = {currentStep.spHex}</span>
          </div>

          <div className="space-y-1.5 font-mono text-xs">
            {STACK_ADDRESSES.map((addr, idx) => {
              const slotData = currentStep.activeSlots.find((s) => s.addrHex === addr);
              const isSp = currentStep.spHex === addr;
              const isFp = currentStep.fpHex === addr;
              const isGuard = idx === STACK_ADDRESSES.length - 1;

              return (
                <div
                  key={addr}
                  className={`p-2.5 rounded border flex items-center justify-between transition-all ${
                    slotData
                      ? slotData.colorClass
                      : isGuard
                      ? 'border-rose-900/60 bg-rose-950/20 text-rose-400/80'
                      : 'border-slate-800/70 bg-slate-900/40 text-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-slate-400">{addr}</span>
                    {slotData && (
                      <span className="text-[11px] font-bold text-slate-200">
                        [{slotData.frameOwner}]
                      </span>
                    )}
                  </div>

                  <div className="truncate mx-2 font-semibold">
                    {slotData
                      ? slotData.contents
                      : isGuard
                      ? 'Unmapped OS Stack Guard Page (SIGSEGV Boundary)'
                      : 'Free Stack Space (Below sp)'}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isFp && (
                      <span className="px-2 py-0.5 rounded bg-purple-500/20 border border-purple-400 text-purple-200 text-[10px] font-bold">
                        ← FP / RBP
                      </span>
                    )}
                    {isSp && (
                      <span className="px-2 py-0.5 rounded bg-cyan-500/25 border border-cyan-300 text-cyan-100 text-[10px] font-bold">
                        ← SP / RSP
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 5 Cols: Live Registers + ABI Calling-Convention Contract */}
        <div className="lg:col-span-5 space-y-4">
          {/* Active Register Readout */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-4 space-y-2.5 font-mono text-xs">
            <div className="text-emerald-400 font-semibold uppercase flex items-center gap-1.5">
              <Cpu className="w-4 h-4" />
              Live Call-Stack Register State
            </div>

            <div className="grid grid-cols-1 gap-2">
              <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="text-cyan-300 font-bold">sp / RSP (Stack Ptr):</span>
                <span className="text-slate-100 font-bold">{currentStep.spHex}</span>
              </div>
              <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="text-amber-300 font-bold">ra / Saved RIP (Return):</span>
                <span className="text-slate-100 font-bold">{currentStep.raVal}</span>
              </div>
              <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="text-emerald-300 font-bold">a0 / RDI/RAX (Arg/Ret):</span>
                <span className="text-slate-100 font-bold">{currentStep.a0Val}</span>
              </div>
              <div className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-center justify-between">
                <span className="text-purple-300 font-bold">s0 / RBX (Callee-Saved):</span>
                <span className="text-slate-100 font-bold">{currentStep.s0Val}</span>
              </div>
            </div>
          </div>

          {/* ABI Calling Convention Reference Card */}
          <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-4 space-y-2.5 font-mono text-xs">
            <div className="text-cyan-400 font-semibold uppercase flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4" />
              ABI Register Preservation Contract
            </div>

            <div className="p-2.5 rounded bg-emerald-950/30 border border-emerald-500/40 space-y-1">
              <div className="font-bold text-emerald-300">
                1. Arguments & Return Values (Caller-Saved)
              </div>
              <div className="text-[11px] text-slate-300">
                • RISC-V: <code>a0–a7</code> (Args), <code>a0–a1</code> (Return)
              </div>
              <div className="text-[11px] text-slate-300">
                • x86-64 (SysV): <code>RDI, RSI, RDX, RCX, R8, R9</code>; Return in <code>RAX</code>
              </div>
            </div>

            <div className="p-2.5 rounded bg-amber-950/30 border border-amber-500/40 space-y-1">
              <div className="font-bold text-amber-300">
                2. Caller-Saved / Volatile Temporaries
              </div>
              <div className="text-[11px] text-slate-300">
                • RISC-V: <code>t0–t6, ra</code> | x86-64: <code>R10, R11</code>
              </div>
              <div className="text-[11px] text-slate-400">
                Callee may freely overwrite; Caller must spill if needed after call.
              </div>
            </div>

            <div className="p-2.5 rounded bg-purple-950/30 border border-purple-500/40 space-y-1">
              <div className="font-bold text-purple-300">
                3. Callee-Saved / Preserved Registers
              </div>
              <div className="text-[11px] text-slate-300">
                • RISC-V: <code>s0–s11, sp</code> | x86-64: <code>RBX, RBP, R12–R15, RSP</code>
              </div>
              <div className="text-[11px] text-slate-400">
                Callee MUST save in Prologue & restore in Epilogue before <code>ret</code>!
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hint Overlay: Prologue/Epilogue Structure & 16-Byte Stack Alignment */}
      {showHint && (
        <div className="p-4 rounded-lg bg-amber-950/30 border border-amber-500/40 space-y-3 text-xs">
          <div className="font-mono uppercase tracking-wider text-amber-300 font-semibold">
            Standard Non-Leaf Prologue / Epilogue Skeleton & 16-Byte Alignment Rule
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div className="font-mono space-y-1 text-slate-200 bg-slate-950 p-3 rounded border border-slate-800">
              <div className="text-cyan-300 font-bold"># PROLOGUE (Entry):</div>
              <div>addi sp, sp, -16   # 1. Grow stack down (multiple of 16B!)</div>
              <div>sw   ra, 12(sp)    # 2. Save Return Address (if non-leaf)</div>
              <div>sw   s0, 8(sp)     # 3. Save any Callee-Saved s0..s11 used</div>
              <div className="text-emerald-300 font-bold pt-1"># EPILOGUE (Exit):</div>
              <div>lw   s0, 8(sp)     # 1. Restore Callee-Saved s0..s11</div>
              <div>lw   ra, 12(sp)    # 2. Restore Return Address ra</div>
              <div>addi sp, sp, 16    # 3. Pop stack frame (restore sp!)</div>
              <div>ret                # 4. Jump back to caller (jalr x0, 0(ra))</div>
            </div>
            <div className="space-y-2 text-slate-300">
              <p>
                <strong>Why 16-Byte Stack Alignment Is Mandatory:</strong> Both the RISC-V ABI and the System V / Windows x86-64 ABI require <code>sp / rsp</code> to be a multiple of <strong>16 bytes</strong> (hex ending in <code>0</code>) at every function call boundary so 128-bit SIMD vector instructions can load/store stack variables without alignment faults.
              </p>
              <div className="bg-slate-950/80 p-2.5 rounded border border-slate-800">
                <MathBlock
                  latex="\\text{SP}_{\\text{prologue}} = \\text{SP}_{\\text{entry}} - 16k \\; (\\text{mod } 16 = 0), \\qquad \\text{SP}_{\\text{epilogue}} = \\text{SP}_{\\text{entry}}"
                  displayMode={true}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StackFrameCallLab;
