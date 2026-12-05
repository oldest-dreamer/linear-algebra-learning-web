import React, { useState, useEffect, useMemo } from 'react';
import {
  Cpu,
  Zap,
  Layers,
  Sparkles,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Gauge,
  Code2,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface CompilerOptLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type IsaMode = 'x86_64' | 'riscv';
type OptLevel = 'O0' | 'O2' | 'O3';
type PresetId = 'loop_collapse' | 'strength_reduction' | 'inline_branchless' | 'licm_simd';

interface CppSourceLine {
  lineNum: number;
  code: string;
  colorGroup: number; // 0 = structural/brace, 1..5 = color-synced semantic group
  passBadge?: string;
}

interface AsmLine {
  lineNum: number;
  code: string;
  comment: string;
  colorGroup: number;
  passBadge?: string;
}

interface OptVariantData {
  instructionCount: string;
  stackAccesses: string;
  estimatedSpeedup: string;
  activePasses: string[];
  compilerInsight: string;
  asmLines: AsmLine[];
}

interface CompilerPreset {
  id: PresetId;
  title: string;
  subtitle: string;
  cppLines: CppSourceLine[];
  variants: Record<IsaMode, Record<OptLevel, OptVariantData>>;
}

const GROUP_COLORS: Record<
  number,
  { bg: string; border: string; text: string; badge: string }
> = {
  0: {
    bg: 'bg-transparent',
    border: 'border-transparent',
    text: 'text-slate-400',
    badge: 'bg-slate-800 text-slate-300',
  },
  1: {
    bg: 'bg-sky-500/15',
    border: 'border-sky-400',
    text: 'text-sky-200',
    badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  },
  2: {
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-400',
    text: 'text-emerald-200',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
  3: {
    bg: 'bg-amber-500/15',
    border: 'border-amber-400',
    text: 'text-amber-200',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  },
  4: {
    bg: 'bg-violet-500/15',
    border: 'border-violet-400',
    text: 'text-violet-200',
    badge: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
  },
  5: {
    bg: 'bg-rose-500/15',
    border: 'border-rose-400',
    text: 'text-rose-200',
    badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
  },
};

const COMPILER_PRESETS: CompilerPreset[] = [
  {
    id: 'loop_collapse',
    title: '1. Sum 1..N Loop Collapse',
    subtitle: 'O(N) stack-heavy branch loop (-O0) vs. O(1) closed-form Gauss formula (-O2/-O3)',
    cppLines: [
      { lineNum: 1, code: 'int32_t sum_to_n(int32_t n) {', colorGroup: 1, passBadge: 'Prologue / Entry' },
      { lineNum: 2, code: '    int32_t total = 0;', colorGroup: 2, passBadge: 'Dead Stack Store Eliminated' },
      { lineNum: 3, code: '    for (int32_t i = 1; i <= n; ++i) {', colorGroup: 3, passBadge: 'Induction Variable Collapse' },
      { lineNum: 4, code: '        total += i;', colorGroup: 4, passBadge: 'Gauss Formula: n*(n+1)/2' },
      { lineNum: 5, code: '    }', colorGroup: 0 },
      { lineNum: 6, code: '    return total;', colorGroup: 5, passBadge: 'Return in EAX / a0' },
      { lineNum: 7, code: '}', colorGroup: 1 },
    ],
    variants: {
      x86_64: {
        O0: {
          instructionCount: '16 + 7N instrs',
          stackAccesses: '3 + 3N RAM touches',
          estimatedSpeedup: '1.0x (Baseline)',
          activePasses: ['None (-O0 Debug Frame)'],
          compilerInsight:
            'At -O0, the compiler spills n, total, and i onto the stack frame [rbp-4..12] and reloads/stores them from RAM on every single iteration of the loop!',
          asmLines: [
            { lineNum: 1, code: 'sum_to_n(int):', comment: 'rdi/edi = n', colorGroup: 1 },
            { lineNum: 2, code: '  push  rbp', comment: 'Save caller frame pointer', colorGroup: 1 },
            { lineNum: 3, code: '  mov   rbp, rsp', comment: 'Establish stack frame', colorGroup: 1 },
            { lineNum: 4, code: '  mov   DWORD PTR [rbp-20], edi', comment: 'Spill arg n to stack!', colorGroup: 1 },
            { lineNum: 5, code: '  mov   DWORD PTR [rbp-4], 0', comment: 'total = 0 on stack', colorGroup: 2 },
            { lineNum: 6, code: '  mov   DWORD PTR [rbp-8], 1', comment: 'i = 1 on stack', colorGroup: 3 },
            { lineNum: 7, code: '.L_loop:', comment: 'Top of O(N) loop', colorGroup: 3 },
            { lineNum: 8, code: '  mov   eax, DWORD PTR [rbp-8]', comment: 'Reload i from stack', colorGroup: 3 },
            { lineNum: 9, code: '  cmp   eax, DWORD PTR [rbp-20]', comment: 'Compare i vs n', colorGroup: 3 },
            { lineNum: 10, code: '  jg    .L_exit', comment: 'Exit if i > n', colorGroup: 3 },
            { lineNum: 11, code: '  mov   eax, DWORD PTR [rbp-8]', comment: 'Reload i again', colorGroup: 4 },
            { lineNum: 12, code: '  add   DWORD PTR [rbp-4], eax', comment: 'total += i in memory', colorGroup: 4 },
            { lineNum: 13, code: '  add   DWORD PTR [rbp-8], 1', comment: '++i in memory', colorGroup: 3 },
            { lineNum: 14, code: '  jmp   .L_loop', comment: 'Unconditional jump back', colorGroup: 3 },
            { lineNum: 15, code: '.L_exit:', comment: 'Loop finished', colorGroup: 5 },
            { lineNum: 16, code: '  mov   eax, DWORD PTR [rbp-4]', comment: 'Load return value total', colorGroup: 5 },
            { lineNum: 17, code: '  pop   rbp', comment: 'Restore rbp', colorGroup: 1 },
            { lineNum: 18, code: '  ret', comment: 'Return eax', colorGroup: 5 },
          ],
        },
        O2: {
          instructionCount: '8 instrs (O(1) constant!)',
          stackAccesses: '0 RAM touches',
          estimatedSpeedup: '420x faster (for N=1,000)',
          activePasses: ['Scalar Evolution (SCEV)', 'Closed-Form Loop Collapse', 'Mem2Reg'],
          compilerInsight:
            'Scalar Evolution (SCEV) recognizes the arithmetic series sum_{i=1}^n i and replaces the entire O(N) loop with the O(1) closed-form expression n*(n+1)/2!',
          asmLines: [
            { lineNum: 1, code: 'sum_to_n(int):', comment: 'edi = n (0 stack bytes allocated!)', colorGroup: 1, passBadge: 'Zero-Stack Leaf' },
            { lineNum: 2, code: '  test  edi, edi', comment: 'Check if n <= 0', colorGroup: 3, passBadge: 'Guard Check' },
            { lineNum: 3, code: '  jle   .L_zero', comment: 'If n <= 0, return 0', colorGroup: 3 },
            { lineNum: 4, code: '  lea   eax, [rdi - 1]', comment: 'eax = n - 1 (64-bit safe)', colorGroup: 4, passBadge: 'LEA Fast Math' },
            { lineNum: 5, code: '  lea    edx, [rdi - 2]', comment: 'edx = n - 2', colorGroup: 4 },
            { lineNum: 6, code: '  imul  rax, rdx', comment: 'rax = (n-1)*(n-2)', colorGroup: 4, passBadge: 'SCEV Closed-Form' },
            { lineNum: 7, code: '  shr   rax, 1', comment: 'Divide by 2 via 1-cycle bit shift!', colorGroup: 4, passBadge: 'Strength Reduction' },
            { lineNum: 8, code: '  lea   eax, [rax + rdi*2 - 1]', comment: 'Complete n*(n+1)/2 in 1 cycle', colorGroup: 4 },
            { lineNum: 9, code: '  ret', comment: 'Return O(1) result in EAX', colorGroup: 5 },
            { lineNum: 10, code: '.L_zero:', comment: 'Fallback for n <= 0', colorGroup: 2 },
            { lineNum: 11, code: '  xor   eax, eax', comment: 'total = 0 (2-byte xor idiom)', colorGroup: 2, passBadge: 'Zero Idiom' },
            { lineNum: 12, code: '  ret', comment: 'Return 0', colorGroup: 5 },
          ],
        },
        O3: {
          instructionCount: '7 instrs (Branchless O(1) with cmov)',
          stackAccesses: '0 RAM touches',
          estimatedSpeedup: '460x faster (0 branches)',
          activePasses: ['Scalar Evolution (SCEV)', 'Closed-Form Collapse', 'Branchless CMOV'],
          compilerInsight:
            'At -O3, the compiler eliminates even the entry guard branch using `cmovle`, computing n*(n+1)/2 completely branchlessly in 7 instructions!',
          asmLines: [
            { lineNum: 1, code: 'sum_to_n(int):', comment: 'edi = n (100% branchless O(1))', colorGroup: 1, passBadge: 'Branchless O(1)' },
            { lineNum: 2, code: '  lea   eax, [rdi + 1]', comment: 'eax = n + 1', colorGroup: 4, passBadge: 'LEA Fast Math' },
            { lineNum: 3, code: '  imul  eax, edi', comment: 'eax = n * (n + 1)', colorGroup: 4, passBadge: 'Closed-Form Gauss' },
            { lineNum: 4, code: '  shr   eax, 1', comment: 'eax = n * (n + 1) / 2', colorGroup: 4, passBadge: 'Strength Reduction' },
            { lineNum: 5, code: '  xor   ecx, ecx', comment: 'ecx = 0', colorGroup: 2 },
            { lineNum: 6, code: '  test  edi, edi', comment: 'Set SF/ZF for n <= 0', colorGroup: 3 },
            { lineNum: 7, code: '  cmovle eax, ecx', comment: 'Branchless: if (n <= 0) eax = 0', colorGroup: 5, passBadge: 'Branchless CMOV' },
            { lineNum: 8, code: '  ret', comment: 'Return EAX in ~4 clock cycles total!', colorGroup: 5 },
          ],
        },
      },
      riscv: {
        O0: {
          instructionCount: '18 + 8N instrs',
          stackAccesses: '4 + 3N RAM touches',
          estimatedSpeedup: '1.0x (Baseline)',
          activePasses: ['None (-O0 Debug Frame)'],
          compilerInsight:
            'RISC-V -O0 allocates 32 bytes on the stack and repeatedly executes lw/sw for n, total, and i inside the loop.',
          asmLines: [
            { lineNum: 1, code: 'sum_to_n:', comment: 'a0 = n', colorGroup: 1 },
            { lineNum: 2, code: '  addi  sp, sp, -32', comment: 'Allocate 32B debug frame', colorGroup: 1 },
            { lineNum: 3, code: '  sw    s0, 28(sp)', comment: 'Save frame pointer s0/fp', colorGroup: 1 },
            { lineNum: 4, code: '  addi  s0, sp, 32', comment: 's0 = frame base', colorGroup: 1 },
            { lineNum: 5, code: '  sw    a0, -20(s0)', comment: 'Spill n to stack', colorGroup: 1 },
            { lineNum: 6, code: '  sw    x0, -12(s0)', comment: 'total = 0 on stack', colorGroup: 2 },
            { lineNum: 7, code: '  li    t0, 1', comment: 'i = 1', colorGroup: 3 },
            { lineNum: 8, code: '  sw    t0, -16(s0)', comment: 'Spill i to stack', colorGroup: 3 },
            { lineNum: 9, code: '.L_loop:', comment: 'Loop header', colorGroup: 3 },
            { lineNum: 10, code: '  lw    t0, -16(s0)', comment: 'Reload i', colorGroup: 3 },
            { lineNum: 11, code: '  lw    t1, -20(s0)', comment: 'Reload n', colorGroup: 3 },
            { lineNum: 12, code: '  bgt   t0, t1, .L_exit', comment: 'Exit if i > n', colorGroup: 3 },
            { lineNum: 13, code: '  lw    t0, -12(s0)', comment: 'Reload total', colorGroup: 4 },
            { lineNum: 14, code: '  lw    t1, -16(s0)', comment: 'Reload i', colorGroup: 4 },
            { lineNum: 15, code: '  add   t0, t0, t1', comment: 'total += i', colorGroup: 4 },
            { lineNum: 16, code: '  sw    t0, -12(s0)', comment: 'Store total to stack', colorGroup: 4 },
            { lineNum: 17, code: '  addi  t1, t1, 1', comment: 'i++', colorGroup: 3 },
            { lineNum: 18, code: '  sw    t1, -16(s0)', comment: 'Store i to stack', colorGroup: 3 },
            { lineNum: 19, code: '  j     .L_loop', comment: 'Repeat loop', colorGroup: 3 },
            { lineNum: 20, code: '.L_exit:', comment: 'Epilogue', colorGroup: 5 },
            { lineNum: 21, code: '  lw    a0, -12(s0)', comment: 'Load return value total', colorGroup: 5 },
            { lineNum: 22, code: '  lw    s0, 28(sp)', comment: 'Restore s0', colorGroup: 1 },
            { lineNum: 23, code: '  addi  sp, sp, 32', comment: 'Deallocate stack', colorGroup: 1 },
            { lineNum: 24, code: '  ret', comment: 'Return a0', colorGroup: 5 },
          ],
        },
        O2: {
          instructionCount: '7 instrs (O(1) constant!)',
          stackAccesses: '0 RAM touches',
          estimatedSpeedup: '410x faster (for N=1,000)',
          activePasses: ['Scalar Evolution (SCEV)', 'Closed-Form Collapse', 'Mem2Reg'],
          compilerInsight:
            'RISC-V -O2 collapses the loop into `addi + mul + srli`, returning n*(n+1)>>1 in a0 without touching RAM.',
          asmLines: [
            { lineNum: 1, code: 'sum_to_n:', comment: 'a0 = n (Zero-stack leaf function)', colorGroup: 1, passBadge: 'Zero-Stack Leaf' },
            { lineNum: 2, code: '  ble   a0, x0, .L_zero', comment: 'If n <= 0 jump to return 0', colorGroup: 3, passBadge: 'Guard Check' },
            { lineNum: 3, code: '  addi  t0, a0, 1', comment: 't0 = n + 1', colorGroup: 4, passBadge: 'Closed-Form Gauss' },
            { lineNum: 4, code: '  mul   a0, a0, t0', comment: 'a0 = n * (n + 1)', colorGroup: 4 },
            { lineNum: 5, code: '  srli  a0, a0, 1', comment: 'a0 = n * (n + 1) >> 1 (divide by 2)', colorGroup: 4, passBadge: 'Strength Reduction' },
            { lineNum: 6, code: '  ret', comment: 'Return O(1) sum in a0', colorGroup: 5 },
            { lineNum: 7, code: '.L_zero:', comment: 'n <= 0 path', colorGroup: 2 },
            { lineNum: 8, code: '  li    a0, 0', comment: 'a0 = 0', colorGroup: 2 },
            { lineNum: 9, code: '  ret', comment: 'Return 0', colorGroup: 5 },
          ],
        },
        O3: {
          instructionCount: '7 instrs (Branchless mask)',
          stackAccesses: '0 RAM touches',
          estimatedSpeedup: '445x faster (0 branches)',
          activePasses: ['Closed-Form Collapse', 'SLT Bitmask Selection'],
          compilerInsight:
            'Using `slt` and arithmetic negation to build a bitmask, RISC-V computes the clamped O(1) sum with zero conditional branches.',
          asmLines: [
            { lineNum: 1, code: 'sum_to_n:', comment: 'a0 = n (100% branchless RISC-V)', colorGroup: 1, passBadge: 'Branchless O(1)' },
            { lineNum: 2, code: '  slt   t1, x0, a0', comment: 't1 = (0 < n) ? 1 : 0', colorGroup: 3, passBadge: 'SLT Predicate' },
            { lineNum: 3, code: '  neg   t1, t1', comment: 't1 = (n > 0) ? 0xFFFFFFFF : 0x00000000', colorGroup: 3, passBadge: 'All-Ones Mask' },
            { lineNum: 4, code: '  addi  t0, a0, 1', comment: 't0 = n + 1', colorGroup: 4 },
            { lineNum: 5, code: '  mul   a0, a0, t0', comment: 'a0 = n * (n + 1)', colorGroup: 4, passBadge: 'Closed-Form Gauss' },
            { lineNum: 6, code: '  srli  a0, a0, 1', comment: 'a0 = n * (n + 1) / 2', colorGroup: 4, passBadge: 'Strength Reduction' },
            { lineNum: 7, code: '  and   a0, a0, t1', comment: 'Zero out result if n <= 0', colorGroup: 5, passBadge: 'Branchless Mask' },
            { lineNum: 8, code: '  ret', comment: 'Return a0', colorGroup: 5 },
          ],
        },
      },
    },
  },
  {
    id: 'strength_reduction',
    title: '2. Strength Reduction & Magic Division',
    subtitle: 'Replacing slow imul/idiv (~20-40 cycles) with 1-cycle LEA, shifts & multiplicative inverses',
    cppLines: [
      { lineNum: 1, code: 'int32_t fast_math_ops(int32_t x) {', colorGroup: 1, passBadge: 'Register Arg (edi / a0)' },
      { lineNum: 2, code: '    int32_t a = x * 10;', colorGroup: 2, passBadge: 'Strength Reduction: LEA + Shift' },
      { lineNum: 3, code: '    int32_t b = x / 8;', colorGroup: 3, passBadge: 'Power-of-2 Signed Shift (SAR)' },
      { lineNum: 4, code: '    int32_t c = x / 3;', colorGroup: 4, passBadge: 'Magic Multiplier 0x55555556 (~2^32/3)' },
      { lineNum: 5, code: '    return a + b + c;', colorGroup: 5, passBadge: 'Combined Return' },
      { lineNum: 6, code: '}', colorGroup: 1 },
    ],
    variants: {
      x86_64: {
        O0: {
          instructionCount: '23 instrs (2 slow IDIVs!)',
          stackAccesses: '10 RAM touches',
          estimatedSpeedup: '1.0x (~65 clock cycles)',
          activePasses: ['None (-O0 emits raw IMUL and 25-cycle IDIV)'],
          compilerInsight:
            'Hardware integer division (`idiv`) takes 15-40 clock cycles and cannot be pipelined! At -O0, even dividing by 8 or 3 executes `idiv`.',
          asmLines: [
            { lineNum: 1, code: 'fast_math_ops(int):', comment: 'edi = x', colorGroup: 1 },
            { lineNum: 2, code: '  push  rbp; mov rbp, rsp', comment: 'Stack frame setup', colorGroup: 1 },
            { lineNum: 3, code: '  mov   DWORD PTR [rbp-20], edi', comment: 'Spill x to stack', colorGroup: 1 },
            { lineNum: 4, code: '  mov   eax, DWORD PTR [rbp-20]', comment: 'Load x', colorGroup: 2 },
            { lineNum: 5, code: '  imul  eax, eax, 10', comment: '3-cycle integer multiply by 10', colorGroup: 2 },
            { lineNum: 6, code: '  mov   DWORD PTR [rbp-4], eax', comment: 'Store a = x * 10', colorGroup: 2 },
            { lineNum: 7, code: '  mov   eax, DWORD PTR [rbp-20]', comment: 'Reload x for x / 8', colorGroup: 3 },
            { lineNum: 8, code: '  cdq', comment: 'Sign-extend EAX into EDX:EAX', colorGroup: 3 },
            { lineNum: 9, code: '  mov   ecx, 8', comment: 'Divisor = 8', colorGroup: 3 },
            { lineNum: 10, code: '  idiv  ecx', comment: 'SLOW 20-cycle hardware division by 8!', colorGroup: 3 },
            { lineNum: 11, code: '  mov   DWORD PTR [rbp-8], eax', comment: 'Store b = x / 8', colorGroup: 3 },
            { lineNum: 12, code: '  mov   eax, DWORD PTR [rbp-20]', comment: 'Reload x for x / 3', colorGroup: 4 },
            { lineNum: 13, code: '  cdq; mov ecx, 3', comment: 'Prepare EDX:EAX / 3', colorGroup: 4 },
            { lineNum: 14, code: '  idiv  ecx', comment: 'SLOW 20-cycle hardware division by 3!', colorGroup: 4 },
            { lineNum: 15, code: '  add   eax, DWORD PTR [rbp-4]', comment: 'c + a', colorGroup: 5 },
            { lineNum: 16, code: '  add   eax, DWORD PTR [rbp-8]', comment: '(c + a) + b', colorGroup: 5 },
            { lineNum: 17, code: '  pop   rbp; ret', comment: 'Return result', colorGroup: 5 },
          ],
        },
        O2: {
          instructionCount: '11 instrs (ZERO idiv/imul!)',
          stackAccesses: '0 RAM touches',
          estimatedSpeedup: '9.5x faster (~7 clock cycles)',
          activePasses: ['Strength Reduction (LEA)', 'Signed Shift Rounding', 'Granlund-Montgomery Magic Div'],
          compilerInsight:
            'Look at the 3 classic tricks: (1) `x*10` becomes `lea [rdi + rdi*4]` (`5x`) doubled; (2) `x/8` adds a +7 bias for negative numbers then executes `sar 3`; (3) `x/3` multiplies by the fixed-point reciprocal `0x55555556` (`ceil(2^32 / 3)`) and shifts right by 32!',
          asmLines: [
            { lineNum: 1, code: 'fast_math_ops(int):', comment: 'edi = x', colorGroup: 1 },
            { lineNum: 2, code: '  lea   ecx, [rdi + rdi*4]', comment: 'ecx = 5 * x in 1 cycle via LEA!', colorGroup: 2, passBadge: 'Strength Reduction (LEA)' },
            { lineNum: 3, code: '  add   ecx, ecx', comment: 'ecx = 10 * x (a)', colorGroup: 2 },
            { lineNum: 4, code: '  lea   eax, [rdi + 7]', comment: 'Bias +7 so negative x/8 truncates toward 0', colorGroup: 3, passBadge: 'Signed Shift Bias' },
            { lineNum: 5, code: '  test  edi, edi', comment: 'Check if x < 0', colorGroup: 3 },
            { lineNum: 6, code: '  cmovns eax, edi', comment: 'Branchless select: x < 0 ? (x+7) : x', colorGroup: 3, passBadge: 'Branchless CMOV' },
            { lineNum: 7, code: '  sar   eax, 3', comment: 'b = x / 8 via 1-cycle arithmetic shift >> 3!', colorGroup: 3, passBadge: 'SAR Shift / 8' },
            { lineNum: 8, code: '  movsxd rdx, edi', comment: 'Sign-extend x to 64-bit rdx', colorGroup: 4 },
            { lineNum: 9, code: '  imul  rdx, rdx, 1431655766', comment: 'Multiply by magic 0x55555556 (~2^32 / 3)', colorGroup: 4, passBadge: 'Magic Reciprocal * 2^32/3' },
            { lineNum: 10, code: '  shr   rdx, 32', comment: 'Upper 32 bits hold x / 3!', colorGroup: 4 },
            { lineNum: 11, code: '  mov   esi, edi; shr esi, 31; add edx, esi', comment: 'Add sign bit correction for negative x/3', colorGroup: 4 },
            { lineNum: 12, code: '  lea   eax, [rax + rcx]', comment: 'eax = b + a', colorGroup: 5 },
            { lineNum: 13, code: '  add   eax, edx; ret', comment: 'Return a + b + c', colorGroup: 5 },
          ],
        },
        O3: {
          instructionCount: '11 instrs (Fully Pipelined ALU)',
          stackAccesses: '0 RAM touches',
          estimatedSpeedup: '9.5x faster (~7 clock cycles)',
          activePasses: ['Strength Reduction (LEA)', 'Signed Shift Rounding', 'Granlund-Montgomery Magic Div'],
          compilerInsight:
            'Because `lea`, `sar`, and `imul` are fully pipelined across multiple execution ports, the CPU overlaps `x*10`, `x/8`, and `x/3` simultaneously!',
          asmLines: [
            { lineNum: 1, code: 'fast_math_ops(int):', comment: 'edi = x (Instruction-Level Parallelism)', colorGroup: 1 },
            { lineNum: 2, code: '  lea   ecx, [rdi + rdi*4]', comment: 'Port 1: ecx = 5 * x', colorGroup: 2, passBadge: 'Strength Reduction (LEA)' },
            { lineNum: 3, code: '  lea   eax, [rdi + 7]', comment: 'Port 5: eax = x + 7 (parallel!)', colorGroup: 3 },
            { lineNum: 4, code: '  movsxd rdx, edi', comment: 'Port 0: rdx =int64(x) (parallel!)', colorGroup: 4 },
            { lineNum: 5, code: '  imul  rdx, rdx, 1431655766', comment: 'Magic reciprocal 0x55555556 (~2^32/3)', colorGroup: 4, passBadge: 'Magic Reciprocal' },
            { lineNum: 6, code: '  test  edi, edi; cmovns eax, edi', comment: 'Branchless negative rounding bias', colorGroup: 3, passBadge: 'Branchless CMOV' },
            { lineNum: 7, code: '  sar   eax, 3', comment: 'b = x / 8 in 1 cycle', colorGroup: 3, passBadge: 'SAR Shift / 8' },
            { lineNum: 8, code: '  shr   rdx, 32', comment: 'Extract quotient x / 3', colorGroup: 4 },
            { lineNum: 9, code: '  shr   edi, 31; add edx, edi', comment: 'Sign-bit adjustment for negative quotient', colorGroup: 4 },
            { lineNum: 10, code: '  lea   eax, [rax + rcx*2]', comment: 'Combines *2 (10x) and +b in ONE LEA!', colorGroup: 5, passBadge: 'Fused Scale+Add LEA' },
            { lineNum: 11, code: '  add   eax, edx; ret', comment: 'Return 10x + x/8 + x/3', colorGroup: 5 },
          ],
        },
      },
      riscv: {
        O0: {
          instructionCount: '22 instrs (2 slow DIVs)',
          stackAccesses: '10 RAM touches',
          estimatedSpeedup: '1.0x (~60 clock cycles)',
          activePasses: ['None (-O0 Debug Frame)'],
          compilerInsight:
            'RISC-V -O0 loads constants 10, 8, and 3 into registers and executes multi-cycle `mul` and `div` instructions with stack spills.',
          asmLines: [
            { lineNum: 1, code: 'fast_math_ops:', comment: 'a0 = x', colorGroup: 1 },
            { lineNum: 2, code: '  addi  sp, sp, -32; sw s0, 28(sp)', comment: 'Allocate frame', colorGroup: 1 },
            { lineNum: 3, code: '  sw    a0, 12(sp)', comment: 'Spill x', colorGroup: 1 },
            { lineNum: 4, code: '  li    t0, 10; mul t1, a0, t0', comment: 'a = x * 10 via MUL', colorGroup: 2 },
            { lineNum: 5, code: '  sw    t1, 16(sp)', comment: 'Spill a', colorGroup: 2 },
            { lineNum: 6, code: '  li    t0, 8; div t1, a0, t0', comment: 'b = x / 8 via slow hardware DIV!', colorGroup: 3 },
            { lineNum: 7, code: '  sw    t1, 20(sp)', comment: 'Spill b', colorGroup: 3 },
            { lineNum: 8, code: '  li    t0, 3; div t1, a0, t0', comment: 'c = x / 3 via slow hardware DIV!', colorGroup: 4 },
            { lineNum: 9, code: '  lw    t0, 16(sp); lw t2, 20(sp)', comment: 'Reload a and b', colorGroup: 5 },
            { lineNum: 10, code: '  add   t0, t0, t2; add a0, t0, t1', comment: 'a0 = a + b + c', colorGroup: 5 },
            { lineNum: 11, code: '  lw    s0, 28(sp); addi sp, sp, 32; ret', comment: 'Epilogue', colorGroup: 5 },
          ],
        },
        O2: {
          instructionCount: '12 instrs (Shift + MULH magic)',
          stackAccesses: '0 RAM touches',
          estimatedSpeedup: '8.8x faster',
          activePasses: ['Shift-and-Add Multiply', 'SRAI Signed Shift', 'MULH Magic Division'],
          compilerInsight:
            'In RISC-V, `x*10` becomes `(x << 2) + x` shifted left by 1; `x/8` uses `srai` by 3; and `x/3` uses `mulh` (Multiply High Signed 32x32 -> upper 32 bits) with `0x55555556`!',
          asmLines: [
            { lineNum: 1, code: 'fast_math_ops:', comment: 'a0 = x', colorGroup: 1 },
            { lineNum: 2, code: '  slli  t0, a0, 2', comment: 't0 = 4 * x', colorGroup: 2, passBadge: 'Shift-and-Add' },
            { lineNum: 3, code: '  add   t0, t0, a0', comment: 't0 = 5 * x', colorGroup: 2 },
            { lineNum: 4, code: '  slli  t0, t0, 1', comment: 't0 = 10 * x (a)', colorGroup: 2 },
            { lineNum: 5, code: '  srai  t1, a0, 31', comment: 't1 = all 1s if x < 0, else 0', colorGroup: 3, passBadge: 'Sign Mask' },
            { lineNum: 6, code: '  srli  t1, t1, 29', comment: 't1 = +7 bias if x < 0, else 0', colorGroup: 3 },
            { lineNum: 7, code: '  add   t1, a0, t1', comment: 'Add rounding bias', colorGroup: 3 },
            { lineNum: 8, code: '  srai  t1, t1, 3', comment: 'b = x / 8 via arithmetic right shift!', colorGroup: 3, passBadge: 'SRAI Shift / 8' },
            { lineNum: 9, code: '  li    t2, 0x55555556', comment: 'Load magic reciprocal ceil(2^32 / 3)', colorGroup: 4, passBadge: 'Magic Reciprocal' },
            { lineNum: 10, code: '  mulh  t2, a0, t2', comment: 'Upper 32 bits of (x * 0x55555556)', colorGroup: 4, passBadge: 'MULH High Multiply' },
            { lineNum: 11, code: '  srli  t3, a0, 31; add t2, t2, t3', comment: 'c = x / 3 with sign correction', colorGroup: 4 },
            { lineNum: 12, code: '  add   a0, t0, t1; add a0, a0, t2; ret', comment: 'Return a + b + c', colorGroup: 5 },
          ],
        },
        O3: {
          instructionCount: '12 instrs (Zero-Division Pipeline)',
          stackAccesses: '0 RAM touches',
          estimatedSpeedup: '9.0x faster',
          activePasses: ['Shift-and-Add Multiply', 'SRAI Signed Shift', 'MULH Magic Division'],
          compilerInsight:
            'By replacing two 30-cycle `div` instructions with shift-and-add and `mulh`, throughput increases nearly 9x.',
          asmLines: [
            { lineNum: 1, code: 'fast_math_ops:', comment: 'a0 = x (Pipelined RV32IM)', colorGroup: 1 },
            { lineNum: 2, code: '  slli  t0, a0, 2; add t0, t0, a0; slli t0, t0, 1', comment: 'a = 10 * x (3-cycle shift-add)', colorGroup: 2, passBadge: 'Shift-and-Add' },
            { lineNum: 3, code: '  srai  t1, a0, 31; srli t1, t1, 29', comment: 'Negative bias = (x < 0) ? 7 : 0', colorGroup: 3 },
            { lineNum: 4, code: '  add   t1, a0, t1; srai t1, t1, 3', comment: 'b = (x + bias) >> 3', colorGroup: 3, passBadge: 'SRAI Shift / 8' },
            { lineNum: 5, code: '  li    t2, 0x55555556; mulh t2, a0, t2', comment: 'Magic reciprocal multiply high', colorGroup: 4, passBadge: 'MULH Magic Div' },
            { lineNum: 6, code: '  srli  t3, a0, 31; add t2, t2, t3', comment: 'c = x / 3', colorGroup: 4 },
            { lineNum: 7, code: '  add   a0, t0, t1; add a0, a0, t2; ret', comment: 'Return a + b + c', colorGroup: 5 },
          ],
        },
      },
    },
  },
  {
    id: 'inline_branchless',
    title: '3. Function Inlining & Branchless Pixel Clamp',
    subtitle: 'Eliminating call/ret overhead and turning if/else into branchless CMOV for 4K video buffers',
    cppLines: [
      { lineNum: 1, code: 'static int32_t clamp_u8(int32_t v) {', colorGroup: 2, passBadge: 'Inlined at -O2/-O3' },
      { lineNum: 2, code: '    if (v < 0)   return 0;', colorGroup: 3, passBadge: 'Branchless CMOVNS / MAX' },
      { lineNum: 3, code: '    if (v > 255) return 255;', colorGroup: 4, passBadge: 'Branchless CMOVG / MIN' },
      { lineNum: 4, code: '    return v;', colorGroup: 2 },
      { lineNum: 5, code: '}', colorGroup: 0 },
      { lineNum: 6, code: 'int32_t brighten_pixel(int32_t px, int32_t bias) {', colorGroup: 1 },
      { lineNum: 7, code: '    return clamp_u8(px + bias);', colorGroup: 5, passBadge: 'Call Eliminated via Inlining' },
      { lineNum: 8, code: '}', colorGroup: 1 },
    ],
    variants: {
      x86_64: {
        O0: {
          instructionCount: '22 instrs (Call + 2 Jumps)',
          stackAccesses: '6 RAM touches',
          estimatedSpeedup: '1.0x (Misprediction Risk)',
          activePasses: ['None (-O0 emits separate CALL + 2 conditional branches)'],
          compilerInsight:
            'At -O0, `brighten_pixel` sets up a stack frame, calls `clamp_u8` via `call`, and executes two conditional jumps (`jns`, `jle`) that can flush the CPU pipeline on noisy pixel values.',
          asmLines: [
            { lineNum: 1, code: 'clamp_u8(int):', comment: 'Separate function in binary', colorGroup: 2 },
            { lineNum: 2, code: '  push  rbp; mov rbp, rsp', comment: 'Callee prologue', colorGroup: 2 },
            { lineNum: 3, code: '  mov   DWORD PTR [rbp-4], edi', comment: 'Spill v to stack', colorGroup: 2 },
            { lineNum: 4, code: '  cmp   DWORD PTR [rbp-4], 0', comment: 'Compare v vs 0', colorGroup: 3 },
            { lineNum: 5, code: '  jns   .L_check_hi', comment: 'Branch #1: jump if v >= 0', colorGroup: 3 },
            { lineNum: 6, code: '  mov   eax, 0; jmp .L_ret', comment: 'Return 0', colorGroup: 3 },
            { lineNum: 7, code: '.L_check_hi:', comment: 'Check upper bound 255', colorGroup: 4 },
            { lineNum: 8, code: '  cmp   DWORD PTR [rbp-4], 255', comment: 'Compare v vs 255', colorGroup: 4 },
            { lineNum: 9, code: '  jle   .L_in_range', comment: 'Branch #2: jump if v <= 255', colorGroup: 4 },
            { lineNum: 10, code: '  mov   eax, 255; jmp .L_ret', comment: 'Return 255', colorGroup: 4 },
            { lineNum: 11, code: '.L_in_range: mov eax, DWORD PTR [rbp-4]', comment: 'Return v', colorGroup: 2 },
            { lineNum: 12, code: '.L_ret: pop rbp; ret', comment: 'Callee epilogue', colorGroup: 2 },
            { lineNum: 13, code: 'brighten_pixel(int, int):', comment: 'edi = px, esi = bias', colorGroup: 1 },
            { lineNum: 14, code: '  push  rbp; mov rbp, rsp', comment: 'Caller prologue', colorGroup: 1 },
            { lineNum: 15, code: '  add   edi, esi', comment: 'edi = px + bias', colorGroup: 5 },
            { lineNum: 16, code: '  call  clamp_u8(int)', comment: 'Full function call overhead!', colorGroup: 5 },
            { lineNum: 17, code: '  pop   rbp; ret', comment: 'Caller epilogue', colorGroup: 1 },
          ],
        },
        O2: {
          instructionCount: '7 instrs (0 calls, 0 branches!)',
          stackAccesses: '0 RAM touches',
          estimatedSpeedup: '6.8x faster (Zero Pipeline Flushes)',
          activePasses: ['Function Inlining', 'Dead Function Elimination', 'If-Conversion (Branchless CMOV)'],
          compilerInsight:
            '`clamp_u8` is completely inlined into `brighten_pixel`, and both `if` statements are converted into branchless conditional moves (`cmovns`, `cmovg`)!',
          asmLines: [
            { lineNum: 1, code: 'brighten_pixel(int, int):', comment: 'edi = px, esi = bias (clamp_u8 inlined!)', colorGroup: 1, passBadge: 'Function Inlining' },
            { lineNum: 2, code: '  add   edi, esi', comment: 'v = px + bias ( sets SF flag automatically!)', colorGroup: 5, passBadge: 'Flag Reuse' },
            { lineNum: 3, code: '  xor   eax, eax', comment: 'eax = 0 (lower clamp floor)', colorGroup: 3 },
            { lineNum: 4, code: '  cmovns eax, edi', comment: 'Branchless! if (v >= 0) eax = v', colorGroup: 3, passBadge: 'Branchless CMOVNS' },
            { lineNum: 5, code: '  cmp   eax, 255', comment: 'Compare clamped v against 255', colorGroup: 4 },
            { lineNum: 6, code: '  mov   ecx, 255', comment: 'ecx = 255 (upper clamp ceiling)', colorGroup: 4 },
            { lineNum: 7, code: '  cmovg eax, ecx', comment: 'Branchless! if (eax > 255) eax = 255', colorGroup: 4, passBadge: 'Branchless CMOVG' },
            { lineNum: 8, code: '  ret', comment: 'Return clamped pixel in 4 cycles!', colorGroup: 5 },
          ],
        },
        O3: {
          instructionCount: '7 instrs (Ready for AVX2 vpmaxsd/vpminsd)',
          stackAccesses: '0 RAM touches',
          estimatedSpeedup: '6.8x scalar / 48x SIMD loop',
          activePasses: ['Function Inlining', 'Branchless CMOV', 'SIMD Pack-Ready'],
          compilerInsight:
            'Because the body of `brighten_pixel` has no function calls and no branches, when called inside a 4K pixel loop at -O3, the compiler packs 8 pixels at a time using AVX2 `vpaddd` + `vpmaxsd` + `vpminsd`!',
          asmLines: [
            { lineNum: 1, code: 'brighten_pixel(int, int):', comment: 'Inlined & branchless scalar entry', colorGroup: 1, passBadge: 'Inlined + Branchless' },
            { lineNum: 2, code: '  add   edi, esi', comment: 'v = px + bias', colorGroup: 5 },
            { lineNum: 3, code: '  xor   eax, eax', comment: 'floor = 0', colorGroup: 3 },
            { lineNum: 4, code: '  cmovns eax, edi', comment: 'eax = max(0, v)', colorGroup: 3, passBadge: 'Branchless Max(0, v)' },
            { lineNum: 5, code: '  cmp   eax, 255; mov ecx, 255', comment: 'ceiling = 255', colorGroup: 4 },
            { lineNum: 6, code: '  cmovg eax, ecx', comment: 'eax = min(255, eax)', colorGroup: 4, passBadge: 'Branchless Min(255, v)' },
            { lineNum: 7, code: '  ret', comment: 'In an array loop, vectorizes to AVX2 vpmaxsd/vpminsd!', colorGroup: 5 },
          ],
        },
      },
      riscv: {
        O0: {
          instructionCount: '20 instrs (jal + 2 branches)',
          stackAccesses: '6 RAM touches',
          estimatedSpeedup: '1.0x',
          activePasses: ['None (-O0 Debug)'],
          compilerInsight:
            'At -O0, RISC-V saves `ra` to the stack, jumps to `clamp_u8` via `jal ra, clamp_u8`, and executes `bge` and `ble` branches.',
          asmLines: [
            { lineNum: 1, code: 'clamp_u8:', comment: 'a0 = v', colorGroup: 2 },
            { lineNum: 2, code: '  bge   a0, x0, .L_hi', comment: 'Branch #1: if v >= 0 check 255', colorGroup: 3 },
            { lineNum: 3, code: '  li    a0, 0; ret', comment: 'Return 0', colorGroup: 3 },
            { lineNum: 4, code: '.L_hi: li t0, 255', comment: 'Load 255', colorGroup: 4 },
            { lineNum: 5, code: '  ble   a0, t0, .L_ok', comment: 'Branch #2: if v <= 255 return v', colorGroup: 4 },
            { lineNum: 6, code: '  li    a0, 255', comment: 'Return 255', colorGroup: 4 },
            { lineNum: 7, code: '.L_ok: ret', comment: 'Return a0', colorGroup: 2 },
            { lineNum: 8, code: 'brighten_pixel:', comment: 'a0 = px, a1 = bias', colorGroup: 1 },
            { lineNum: 9, code: '  addi  sp, sp, -16; sw ra, 12(sp)', comment: 'Non-leaf prologue!', colorGroup: 1 },
            { lineNum: 10, code: '  add   a0, a0, a1', comment: 'a0 = px + bias', colorGroup: 5 },
            { lineNum: 11, code: '  jal   ra, clamp_u8', comment: 'Call clamp_u8', colorGroup: 5 },
            { lineNum: 12, code: '  lw    ra, 12(sp); addi sp, sp, 16; ret', comment: 'Non-leaf epilogue', colorGroup: 1 },
          ],
        },
        O2: {
          instructionCount: '6 instrs (Inlined & Zero-Stack!)',
          stackAccesses: '0 RAM touches',
          estimatedSpeedup: '6.2x faster',
          activePasses: ['Function Inlining', 'Prologue/Epilogue Elimination', 'Bitmask Clamp'],
          compilerInsight:
            'Inlining `clamp_u8` turns `brighten_pixel` from a Non-Leaf function into a Leaf function, eliminating the 16-byte stack frame and `sw/lw ra`!',
          asmLines: [
            { lineNum: 1, code: 'brighten_pixel:', comment: 'a0 = px, a1 = bias (Now a zero-stack Leaf!)', colorGroup: 1, passBadge: 'Inlined Leaf Promotion' },
            { lineNum: 2, code: '  add   a0, a0, a1', comment: 'v = px + bias', colorGroup: 5 },
            { lineNum: 3, code: '  srai  t0, a0, 31', comment: 't0 = (v < 0) ? 0xFFFFFFFF : 0', colorGroup: 3, passBadge: 'Branchless Floor Mask' },
            { lineNum: 4, code: '  not   t0, t0; and a0, a0, t0', comment: 'a0 = max(0, v) branchlessly!', colorGroup: 3 },
            { lineNum: 5, code: '  li    t1, 255; slt t2, t1, a0', comment: 't2 = (255 < a0) ? 1 : 0', colorGroup: 4, passBadge: 'SLT Ceiling Check' },
            { lineNum: 6, code: '  neg   t2, t2; or a0, a0, t2; andi a0, a0, 255', comment: 'Saturate to 255 if > 255', colorGroup: 4, passBadge: 'Bitwise Saturation' },
            { lineNum: 7, code: '  ret', comment: 'Return clamped value in a0', colorGroup: 5 },
          ],
        },
        O3: {
          instructionCount: '4 instrs (RISC-V Zbb max/min extension)',
          stackAccesses: '0 RAM touches',
          estimatedSpeedup: '8.5x faster',
          activePasses: ['Function Inlining', 'Zbb Hardware MAX/MIN Selection'],
          compilerInsight:
            'With RISC-V bit-manipulation (`Zbb`), `max` and `min` are single-cycle hardware ALU instructions!',
          asmLines: [
            { lineNum: 1, code: 'brighten_pixel:', comment: 'a0 = px, a1 = bias', colorGroup: 1, passBadge: 'Inlined Leaf' },
            { lineNum: 2, code: '  add   a0, a0, a1', comment: 'v = px + bias', colorGroup: 5 },
            { lineNum: 3, code: '  max   a0, a0, x0', comment: '1-cycle hardware max(v, 0)', colorGroup: 3, passBadge: 'Zbb Hardware MAX' },
            { lineNum: 4, code: '  li    t0, 255; min a0, a0, t0', comment: '1-cycle hardware min(a0, 255)', colorGroup: 4, passBadge: 'Zbb Hardware MIN' },
            { lineNum: 5, code: '  ret', comment: 'Return in 4 cycles total', colorGroup: 5 },
          ],
        },
      },
    },
  },
  {
    id: 'licm_simd',
    title: '4. Loop-Invariant Hoisting & __restrict SIMD',
    subtitle: 'Hoisting constant work out of loops (LICM) and unlocking 4-wide SIMD vectorization via __restrict',
    cppLines: [
      { lineNum: 1, code: 'void apply_lut(float* __restrict out, const float* __restrict in,', colorGroup: 1, passBadge: '__restrict No-Aliasing Guarantee' },
      { lineNum: 2, code: '               int n, float gain, float exposure) {', colorGroup: 1 },
      { lineNum: 3, code: '    for (int i = 0; i < n; ++i) {', colorGroup: 2, passBadge: '4-Wide SIMD Unroll at -O3' },
      { lineNum: 4, code: '        float scale = (gain * exposure) + 0.5f;', colorGroup: 3, passBadge: 'LICM: Hoisted Outside Loop!' },
      { lineNum: 5, code: '        out[i] = in[i] * scale;', colorGroup: 4, passBadge: 'SIMD mulps (4 floats/cycle)' },
      { lineNum: 6, code: '    }', colorGroup: 0 },
      { lineNum: 7, code: '}', colorGroup: 1 },
    ],
    variants: {
      x86_64: {
        O0: {
          instructionCount: '12 + 11N instrs',
          stackAccesses: '5N RAM touches',
          estimatedSpeedup: '1.0x (Recomputes scale N times!)',
          activePasses: ['None (-O0 recomputes gain*exposure+0.5f on every pixel!)'],
          compilerInsight:
            'Even though `gain * exposure + 0.5f` never changes during the loop, `-O0` faithfully multiplies and adds inside every single iteration!',
          asmLines: [
            { lineNum: 1, code: 'apply_lut:', comment: 'rdi=out, rsi=in, edx=n, xmm0=gain, xmm1=exp', colorGroup: 1 },
            { lineNum: 2, code: '  push  rbp; mov rbp, rsp', comment: 'Debug frame setup', colorGroup: 1 },
            { lineNum: 3, code: '  mov   DWORD PTR [rbp-4], 0', comment: 'i = 0 on stack', colorGroup: 2 },
            { lineNum: 4, code: '.L_loop:', comment: 'Scalar 1-float-at-a-time loop', colorGroup: 2 },
            { lineNum: 5, code: '  cmp   DWORD PTR [rbp-4], edx; jge .L_done', comment: 'Check i < n', colorGroup: 2 },
            { lineNum: 6, code: '  movss xmm2, DWORD PTR [rbp-24]', comment: 'Reload gain inside loop!', colorGroup: 3 },
            { lineNum: 7, code: '  mulss xmm2, DWORD PTR [rbp-28]', comment: 'WASTEFUL: Recompute gain * exposure!', colorGroup: 3 },
            { lineNum: 8, code: '  addss xmm2, DWORD PTR .LC_HALF[rip]', comment: 'WASTEFUL: Recompute + 0.5f!', colorGroup: 3 },
            { lineNum: 9, code: '  movsxd rax, DWORD PTR [rbp-4]', comment: 'Load index i', colorGroup: 4 },
            { lineNum: 10, code: '  movss xmm0, DWORD PTR [rsi + rax*4]', comment: 'Load 1 scalar float in[i]', colorGroup: 4 },
            { lineNum: 11, code: '  mulss xmm0, xmm2', comment: '1 scalar float multiply', colorGroup: 4 },
            { lineNum: 12, code: '  movss DWORD PTR [rdi + rax*4], xmm0', comment: 'Store 1 scalar float out[i]', colorGroup: 4 },
            { lineNum: 13, code: '  add   DWORD PTR [rbp-4], 1; jmp .L_loop', comment: 'i++', colorGroup: 2 },
            { lineNum: 14, code: '.L_done: pop rbp; ret', comment: 'Done', colorGroup: 1 },
          ],
        },
        O2: {
          instructionCount: '6 + 5N instrs (Scale Hoisted!)',
          stackAccesses: '0 stack spills',
          estimatedSpeedup: '3.4x faster (LICM active)',
          activePasses: ['Loop-Invariant Code Motion (LICM)', 'Register Promotion'],
          compilerInsight:
            'Loop-Invariant Code Motion (LICM) proves `scale = gain * exposure + 0.5f` does not depend on `i` and hoists it BEFORE `.L_loop` so it is computed only ONCE!',
          asmLines: [
            { lineNum: 1, code: 'apply_lut:', comment: 'rdi=out, rsi=in, edx=n, xmm0=gain, xmm1=exp', colorGroup: 1 },
            { lineNum: 2, code: '  test  edx, edx; jle .L_done', comment: 'Guard for n <= 0', colorGroup: 2 },
            { lineNum: 3, code: '  mulss xmm0, xmm1', comment: 'HOISTED BY LICM: compute gain * exposure ONCE!', colorGroup: 3, passBadge: 'LICM Hoisted' },
            { lineNum: 4, code: '  addss xmm0, DWORD PTR .LC_HALF[rip]', comment: 'HOISTED BY LICM: xmm0 = scale (computed once!)', colorGroup: 3, passBadge: 'LICM Hoisted' },
            { lineNum: 5, code: '  xor   eax, eax', comment: 'i = 0', colorGroup: 2 },
            { lineNum: 6, code: '.L_loop:', comment: 'Clean inner loop', colorGroup: 2 },
            { lineNum: 7, code: '  movss xmm1, DWORD PTR [rsi + rax*4]', comment: 'Load in[i]', colorGroup: 4 },
            { lineNum: 8, code: '  mulss xmm1, xmm0', comment: 'Multiply by precomputed scale in xmm0', colorGroup: 4 },
            { lineNum: 9, code: '  movss DWORD PTR [rdi + rax*4], xmm1', comment: 'Store out[i]', colorGroup: 4 },
            { lineNum: 10, code: '  inc   rax; cmp eax, edx; jl .L_loop', comment: 'i++ and backward branch', colorGroup: 2 },
            { lineNum: 11, code: '.L_done: ret', comment: 'Return', colorGroup: 1 },
          ],
        },
        O3: {
          instructionCount: '6 + 5*(N/4) instrs (4-Wide SIMD!)',
          stackAccesses: '0 stack spills (128-bit Vectorized)',
          estimatedSpeedup: '12.8x faster (LICM + 4x SIMD)',
          activePasses: ['Loop-Invariant Code Motion (LICM)', '__restrict Aliasing Proof', 'SSE/AVX Auto-Vectorization'],
          compilerInsight:
            'Because `__restrict` promises `out` and `in` do not overlap in RAM, `-O3` broadcasts `scale` into all 4 lanes of `xmm0` (`shufps`) and processes 4 floats per instruction using `movups` + `mulps`!',
          asmLines: [
            { lineNum: 1, code: 'apply_lut:', comment: '__restrict enables zero-check SIMD vectorization!', colorGroup: 1, passBadge: '__restrict Vectorized' },
            { lineNum: 2, code: '  mulss  xmm0, xmm1; addss xmm0, DWORD PTR .LC_HALF[rip]', comment: 'HOISTED: compute scalar scale once', colorGroup: 3, passBadge: 'LICM Hoisted' },
            { lineNum: 3, code: '  shufps xmm0, xmm0, 0', comment: 'Broadcast [scale, scale, scale, scale] across 128-bit XMM0!', colorGroup: 3, passBadge: 'SIMD Broadcast' },
            { lineNum: 4, code: '  xor    eax, eax', comment: 'byte_offset = 0', colorGroup: 2 },
            { lineNum: 5, code: '.L_simd_loop:', comment: 'Steps by 4 floats (16 bytes) per iteration!', colorGroup: 2, passBadge: '4x Loop Stride' },
            { lineNum: 6, code: '  movups xmm1, XMMWORD PTR [rsi + rax]', comment: 'Load 4 floats at once: in[i..i+3]', colorGroup: 4, passBadge: '128-Bit Vector Load' },
            { lineNum: 7, code: '  mulps  xmm1, xmm0', comment: 'Multiply 4 floats in parallel in 1 cycle!', colorGroup: 4, passBadge: 'SIMD MULPS (4-Wide)' },
            { lineNum: 8, code: '  movups XMMWORD PTR [rdi + rax], xmm1', comment: 'Store 4 floats at once: out[i..i+3]', colorGroup: 4, passBadge: '128-Bit Vector Store' },
            { lineNum: 9, code: '  add    rax, 16; cmp rax, rcx; jne .L_simd_loop', comment: 'Advance by 16 bytes (4 floats)', colorGroup: 2 },
            { lineNum: 10, code: '  ret', comment: 'Return (with scalar tail cleanup)', colorGroup: 1 },
          ],
        },
      },
      riscv: {
        O0: {
          instructionCount: '11 + 10N instrs',
          stackAccesses: '4N RAM touches',
          estimatedSpeedup: '1.0x',
          activePasses: ['None (-O0 Debug)'],
          compilerInsight:
            'RISC-V -O0 recomputes `fmul.s` and `fadd.s` for `scale` inside every single iteration of the loop.',
          asmLines: [
            { lineNum: 1, code: 'apply_lut:', comment: 'a0=out, a1=in, a2=n, fa0=gain, fa1=exp', colorGroup: 1 },
            { lineNum: 2, code: '  li     t0, 0', comment: 'i = 0', colorGroup: 2 },
            { lineNum: 3, code: '.L_loop: bge t0, a2, .L_done', comment: 'Exit if i >= n', colorGroup: 2 },
            { lineNum: 4, code: '  fmul.s ft0, fa0, fa1', comment: 'WASTEFUL: Recompute gain * exposure!', colorGroup: 3 },
            { lineNum: 5, code: '  fadd.s ft0, ft0, fa2', comment: 'WASTEFUL: Recompute + 0.5f!', colorGroup: 3 },
            { lineNum: 6, code: '  slli   t1, t0, 2; add t2, a1, t1', comment: '&in[i]', colorGroup: 4 },
            { lineNum: 7, code: '  flw    ft1, 0(t2)', comment: 'Load scalar in[i]', colorGroup: 4 },
            { lineNum: 8, code: '  fmul.s ft1, ft1, ft0', comment: 'in[i] * scale', colorGroup: 4 },
            { lineNum: 9, code: '  add    t3, a0, t1; fsw ft1, 0(t3)', comment: 'Store scalar out[i]', colorGroup: 4 },
            { lineNum: 10, code: '  addi   t0, t0, 1; j .L_loop', comment: 'i++', colorGroup: 2 },
            { lineNum: 11, code: '.L_done: ret', comment: 'Return', colorGroup: 1 },
          ],
        },
        O2: {
          instructionCount: '5 + 6N instrs (LICM Hoisted)',
          stackAccesses: '0 stack spills',
          estimatedSpeedup: '3.2x faster',
          activePasses: ['Loop-Invariant Code Motion (LICM)', 'Pointer Induction Strength Reduction'],
          compilerInsight:
            'RISC-V -O2 hoists `fmul.s + fadd.s` outside the loop and increments the pointers `a0` and `a1` directly by `+4` bytes per iteration!',
          asmLines: [
            { lineNum: 1, code: 'apply_lut:', comment: 'a0=out, a1=in, a2=n, fa0=gain, fa1=exp', colorGroup: 1 },
            { lineNum: 2, code: '  ble    a2, x0, .L_done', comment: 'Guard n <= 0', colorGroup: 2 },
            { lineNum: 3, code: '  fmul.s ft0, fa0, fa1; fadd.s ft0, ft0, fa2', comment: 'HOISTED BY LICM: ft0 = scale once!', colorGroup: 3, passBadge: 'LICM Hoisted' },
            { lineNum: 4, code: '  slli   t0, a2, 2; add t0, a0, t0', comment: 't0 = out_end pointer', colorGroup: 2, passBadge: 'Pointer Induction' },
            { lineNum: 5, code: '.L_loop:', comment: 'Tight pointer-increment loop', colorGroup: 2 },
            { lineNum: 6, code: '  flw    ft1, 0(a1); fmul.s ft1, ft1, ft0; fsw ft1, 0(a0)', comment: 'Load, multiply by hoisted ft0, store', colorGroup: 4 },
            { lineNum: 7, code: '  addi   a0, a0, 4; addi a1, a1, 4', comment: 'Advance pointers by 4 bytes', colorGroup: 2 },
            { lineNum: 8, code: '  bne    a0, t0, .L_loop', comment: '1 backward branch', colorGroup: 2 },
            { lineNum: 9, code: '.L_done: ret', comment: 'Return', colorGroup: 1 },
          ],
        },
        O3: {
          instructionCount: 'RVV Vector Loop (vle32.v + vfmul.vf)',
          stackAccesses: '0 stack spills',
          estimatedSpeedup: '14.0x faster (RVV Vector Extension)',
          activePasses: ['LICM Hoisting', '__restrict Aliasing Proof', 'RISC-V Vector (RVV) Strip-Mining'],
          compilerInsight:
            'With `__restrict`, RISC-V Vector (`RVV`) executes strip-mined vector loads (`vle32.v`) and vector-scalar float multiplies (`vfmul.vf ft0`) across 4 to 16 floats per cycle!',
          asmLines: [
            { lineNum: 1, code: 'apply_lut:', comment: '__restrict unlocks RVV strip-mined loop', colorGroup: 1, passBadge: '__restrict RVV' },
            { lineNum: 2, code: '  fmul.s ft0, fa0, fa1; fadd.s ft0, ft0, fa2', comment: 'HOISTED BY LICM: scalar ft0 = scale', colorGroup: 3, passBadge: 'LICM Hoisted' },
            { lineNum: 3, code: '.L_rvv_loop:', comment: 'Vector strip-mined loop', colorGroup: 2 },
            { lineNum: 4, code: '  vsetvli t0, a2, e32, m1', comment: 'Configure vector length t0 for 32-bit floats', colorGroup: 2, passBadge: 'RVV Strip-Mine' },
            { lineNum: 5, code: '  vle32.v v0, (a1)', comment: 'Vector load t0 floats from in[]', colorGroup: 4, passBadge: 'Vector Load' },
            { lineNum: 6, code: '  vfmul.vf v0, v0, ft0', comment: 'Multiply entire vector register v0 by scalar ft0!', colorGroup: 4, passBadge: 'SIMD VFMUL.VF' },
            { lineNum: 7, code: '  vse32.v v0, (a0)', comment: 'Vector store t0 floats to out[]', colorGroup: 4, passBadge: 'Vector Store' },
            { lineNum: 8, code: '  sub a2, a2, t0; slli t0, t0, 2; add a0, a0, t0; add a1, a1, t0', comment: 'Advance pointers by t0 * 4 bytes', colorGroup: 2 },
            { lineNum: 9, code: '  bnez a2, .L_rvv_loop; ret', comment: 'Repeat until 0 elements remain', colorGroup: 2 },
          ],
        },
      },
    },
  },
];

// ============================================================================
// TAB 2: STRUCT ALIGNMENT & MEMORY PADDING ENGINE
// ============================================================================
type CppFieldType = 'bool' | 'char' | 'int16_t' | 'int32_t' | 'float' | 'double' | 'void*';

interface FieldSpec {
  id: string;
  name: string;
  type: CppFieldType;
  size: number;
  align: number;
  colorClass: string;
}

const TYPE_CATALOG: Record<
  CppFieldType,
  { size: number; align: number; colorClass: string }
> = {
  bool: { size: 1, align: 1, colorClass: 'bg-emerald-500/30 border-emerald-400 text-emerald-200' },
  char: { size: 1, align: 1, colorClass: 'bg-teal-500/30 border-teal-400 text-teal-200' },
  int16_t: { size: 2, align: 2, colorClass: 'bg-cyan-500/30 border-cyan-400 text-cyan-200' },
  int32_t: { size: 4, align: 4, colorClass: 'bg-sky-500/30 border-sky-400 text-sky-200' },
  float: { size: 4, align: 4, colorClass: 'bg-indigo-500/30 border-indigo-400 text-indigo-200' },
  double: { size: 8, align: 8, colorClass: 'bg-violet-500/30 border-violet-400 text-violet-200' },
  'void*': { size: 8, align: 8, colorClass: 'bg-fuchsia-500/30 border-fuchsia-400 text-fuchsia-200' },
};

const NAIVE_PARTICLE_FIELDS: FieldSpec[] = [
  { id: 'f1', name: 'active', type: 'bool', ...TYPE_CATALOG['bool'] },
  { id: 'f2', name: 'energy', type: 'double', ...TYPE_CATALOG['double'] },
  { id: 'f3', name: 'layer_id', type: 'int32_t', ...TYPE_CATALOG['int32_t'] },
  { id: 'f4', name: 'mesh_ptr', type: 'void*', ...TYPE_CATALOG['void*'] },
  { id: 'f5', name: 'flags', type: 'char', ...TYPE_CATALOG['char'] },
];

interface PlacedField {
  field: FieldSpec;
  startOffset: number;
  paddingBefore: number;
}

interface ByteCell {
  byteIndex: number;
  isPadding: boolean;
  isTailPadding: boolean;
  label: string;
  colorClass: string;
}

function computeStructLayout(fields: FieldSpec[]) {
  let offset = 0;
  let maxAlign = 1;
  let internalPadding = 0;
  let payloadBytes = 0;
  const placed: PlacedField[] = [];
  const cells: ByteCell[] = [];

  for (const f of fields) {
    maxAlign = Math.max(maxAlign, f.align);
    const rem = offset % f.align;
    const pad = rem === 0 ? 0 : f.align - rem;

    for (let p = 0; p < pad; p++) {
      cells.push({
        byteIndex: offset + p,
        isPadding: true,
        isTailPadding: false,
        label: 'PAD',
        colorClass: 'bg-rose-500/30 border-rose-500 text-rose-200',
      });
    }

    internalPadding += pad;
    offset += pad;

    placed.push({ field: f, startOffset: offset, paddingBefore: pad });

    for (let b = 0; b < f.size; b++) {
      cells.push({
        byteIndex: offset + b,
        isPadding: false,
        isTailPadding: false,
        label: `${f.name}[${b}]`,
        colorClass: f.colorClass,
      });
    }

    offset += f.size;
    payloadBytes += f.size;
  }

  const tailRem = offset % maxAlign;
  const tailPadding = tailRem === 0 ? 0 : maxAlign - tailRem;
  for (let t = 0; t < tailPadding; t++) {
    cells.push({
      byteIndex: offset + t,
      isPadding: true,
      isTailPadding: true,
      label: 'TAIL',
      colorClass: 'bg-rose-600/35 border-rose-400 text-rose-100',
    });
  }

  const totalSize = offset + tailPadding;
  const totalPadding = internalPadding + tailPadding;

  return {
    placed,
    cells,
    maxAlign,
    payloadBytes,
    internalPadding,
    tailPadding,
    totalPadding,
    totalSize,
  };
}

export const CompilerOptLab: React.FC<CompilerOptLabProps> = ({
  onStateChange,
  externalHintToggle = false,
}) => {
  const [activeTab, setActiveTab] = useState<'explorer' | 'struct_padding'>('explorer');
  const [presetId, setPresetId] = useState<PresetId>('loop_collapse');
  const [isa, setIsa] = useState<IsaMode>('x86_64');
  const [optLevel, setOptLevel] = useState<OptLevel>('O2');
  const [hoveredGroup, setHoveredGroup] = useState<number | null>(4);
  const [showHint, setShowHint] = useState<boolean>(externalHintToggle);

  // Tab 2 State
  const [fields, setFields] = useState<FieldSpec[]>(NAIVE_PARTICLE_FIELDS);
  const [newFieldName, setNewFieldName] = useState<string>('tag');
  const [newFieldType, setNewFieldType] = useState<CppFieldType>('int16_t');

  useEffect(() => {
    if (externalHintToggle) setShowHint(true);
  }, [externalHintToggle]);

  const activePreset = useMemo(
    () => COMPILER_PRESETS.find((p) => p.id === presetId) || COMPILER_PRESETS[0],
    [presetId]
  );

  const activeVariant = activePreset.variants[isa][optLevel];

  const structLayout = useMemo(() => computeStructLayout(fields), [fields]);
  const optimalLayout = useMemo(() => {
    const sorted = [...fields].sort((a, b) => b.align - a.align || b.size - a.size);
    return computeStructLayout(sorted);
  }, [fields]);

  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'explorer') {
      onStateChange(
        `CompilerOptLab [Tab 1: ${activePreset.title} | ISA=${isa} | -${optLevel}] -> ${activeVariant.instructionCount}, Speedup=${activeVariant.estimatedSpeedup}, Active Passes: ${activeVariant.activePasses.join(', ')}`
      );
    } else {
      onStateChange(
        `CompilerOptLab [Tab 2: Struct Alignment] -> sizeof(Struct)=${structLayout.totalSize}B (Payload=${structLayout.payloadBytes}B, Wasted Padding=${structLayout.totalPadding}B [Internal=${structLayout.internalPadding}B, Tail=${structLayout.tailPadding}B], Optimal sizeof=${optimalLayout.totalSize}B)`
      );
    }
  }, [
    activeTab,
    activePreset,
    isa,
    optLevel,
    activeVariant,
    structLayout,
    optimalLayout,
    onStateChange,
  ]);

  const handleMoveField = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= fields.length) return;
    const copy = [...fields];
    const temp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = temp;
    setFields(copy);
  };

  const handleRemoveField = (id: string) => {
    if (fields.length <= 1) return;
    setFields(fields.filter((f) => f.id !== id));
  };

  const handleAddField = () => {
    if (fields.length >= 9) return;
    const cleanName = newFieldName.trim().replace(/[^a-zA-Z0-9_]/g, '') || `field_${fields.length + 1}`;
    const spec = TYPE_CATALOG[newFieldType];
    setFields([
      ...fields,
      {
        id: `f_${Date.now()}`,
        name: cleanName,
        type: newFieldType,
        ...spec,
      },
    ]);
    setNewFieldName(`var_${fields.length + 1}`);
  };

  const handleOptimizeOrder = () => {
    const sorted = [...fields].sort((a, b) => b.align - a.align || b.size - a.size);
    setFields(sorted);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Header & Top Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
            <Cpu className="w-4 h-4" />
            <span>INTERACTIVE COMPILER EXPLORER & STRUCT ALIGNMENT WORKBENCH</span>
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            C++20 ↔ Assembly Optimization Passes (`-O0` vs. `-O2`/`-O3`) & Struct Memory Padding
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('explorer')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all ${
              activeTab === 'explorer'
                ? 'bg-sky-500 text-slate-950 border-sky-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Tab 1: Compiler Explorer (-O0 / -O2 / -O3)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('struct_padding')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all ${
              activeTab === 'struct_padding'
                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Tab 2: Struct Alignment & Padding Lab</span>
          </button>

          <button
            type="button"
            onClick={() => setShowHint((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-all ${
              showHint
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{showHint ? 'Hide Compiler Pass Hints' : 'Hint: Badge Active Passes'}</span>
          </button>
        </div>
      </div>

      {/* ====================================================================
          TAB 1: COMPILER EXPLORER (-O0 vs -O2 vs -O3)
         ==================================================================== */}
      {activeTab === 'explorer' && (
        <div className="space-y-4">
          {/* Preset Selector + ISA + Optimization Flag Controls */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2">
              {COMPILER_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPresetId(p.id);
                    setHoveredGroup(null);
                  }}
                  className={`text-left p-3 rounded-xl border transition-all ${
                    presetId === p.id
                      ? 'bg-sky-500/15 border-sky-400 text-slate-100'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:bg-slate-900'
                  }`}
                >
                  <div className="text-xs font-bold">{p.title}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{p.subtitle}</div>
                </button>
              ))}
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-slate-400">TARGET ISA:</span>
                <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-0.5">
                  <button
                    type="button"
                    onClick={() => setIsa('x86_64')}
                    className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition-all ${
                      isa === 'x86_64'
                        ? 'bg-sky-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    x86-64 (Intel)
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsa('riscv')}
                    className={`px-3 py-1 rounded-md text-xs font-mono font-semibold transition-all ${
                      isa === 'riscv'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    RISC-V (RV32I)
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-slate-400">COMPILER FLAG:</span>
                <div className="inline-flex rounded-lg border border-slate-800 bg-slate-950 p-0.5">
                  {(['O0', 'O2', 'O3'] as OptLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setOptLevel(lvl)}
                      className={`px-3 py-1 rounded-md text-xs font-mono font-bold transition-all ${
                        optLevel === lvl
                          ? lvl === 'O0'
                            ? 'bg-rose-500 text-slate-950'
                            : lvl === 'O2'
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-violet-500 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      -{lvl} {lvl === 'O0' ? '(Debug)' : lvl === 'O2' ? '(Prod)' : '(SIMD)'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Live Telemetry Meters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono text-slate-400">DYNAMIC INSTRUCTION COUNT</div>
                <div className="text-sm font-mono font-bold text-sky-300 mt-0.5">
                  {activeVariant.instructionCount}
                </div>
              </div>
              <Code2 className="w-5 h-5 text-sky-400/70" />
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono text-slate-400">STACK FRAME RAM ACCESSES</div>
                <div
                  className={`text-sm font-mono font-bold mt-0.5 ${
                    optLevel === 'O0' ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  {activeVariant.stackAccesses}
                </div>
              </div>
              <Layers className="w-5 h-5 text-emerald-400/70" />
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono text-slate-400">ESTIMATED THROUGHPUT SPEEDUP</div>
                <div className="text-sm font-mono font-bold text-amber-300 mt-0.5">
                  {activeVariant.estimatedSpeedup}
                </div>
              </div>
              <Gauge className="w-5 h-5 text-amber-400/70" />
            </div>
          </div>

          {/* Side-by-Side Color-Synced C++ Source & Generated Assembly */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Pane: C++20 Source Code */}
            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/80 overflow-hidden flex flex-col">
              <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-mono font-semibold text-slate-200">
                  C++20 Source (Hover any line to sync assembly →)
                </span>
                <span className="text-[11px] font-mono text-sky-400">source.cpp</span>
              </div>
              <div className="p-3 space-y-1 font-mono text-xs flex-1">
                {activePreset.cppLines.map((line) => {
                  const grp = GROUP_COLORS[line.colorGroup] || GROUP_COLORS[0];
                  const isHighlighted =
                    hoveredGroup !== null &&
                    hoveredGroup !== 0 &&
                    hoveredGroup === line.colorGroup;

                  return (
                    <div
                      key={line.lineNum}
                      onMouseEnter={() => setHoveredGroup(line.colorGroup)}
                      onClick={() => setHoveredGroup(line.colorGroup)}
                      className={`px-2.5 py-1.5 rounded-lg border-l-4 cursor-pointer transition-all flex items-center justify-between gap-2 ${
                        grp.bg
                      } ${grp.border} ${
                        isHighlighted ? 'ring-1 ring-white/40 scale-[1.01]' : 'opacity-90'
                      }`}
                    >
                      <div className="flex items-center gap-3 overflow-x-auto">
                        <span className="text-slate-500 select-none w-4 text-right">
                          {line.lineNum}
                        </span>
                        <pre className={`${grp.text} whitespace-pre`}>{line.code}</pre>
                      </div>
                      {showHint && line.passBadge && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded border whitespace-nowrap shrink-0 ${grp.badge}`}
                        >
                          {line.passBadge}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Active Optimization Passes Footer */}
              <div className="p-3 bg-slate-950/70 border-t border-slate-800 space-y-2">
                <div className="text-[11px] font-mono text-slate-400">
                  ACTIVE COMPILER OPTIMIZATION PASSES (-{optLevel}):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeVariant.activePasses.map((pass) => (
                    <span
                      key={pass}
                      className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/40 text-[11px] font-mono text-sky-300"
                    >
                      {pass}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed pt-1">
                  {activeVariant.compilerInsight}
                </p>
              </div>
            </div>

            {/* Right Pane: Generated Assembly Output */}
            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/80 overflow-hidden flex flex-col">
              <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-mono font-semibold text-slate-200">
                  {isa === 'x86_64' ? 'clang++ -std=c++20 -masm=intel' : 'riscv64-unknown-elf-g++'}{' '}
                  <strong className="text-emerald-400">-{optLevel}</strong> Output
                </span>
                <span className="text-[11px] font-mono text-emerald-400">
                  {activeVariant.asmLines.length} lines emitted
                </span>
              </div>

              <div className="p-3 space-y-1 font-mono text-xs overflow-x-auto flex-1">
                {activeVariant.asmLines.map((asm) => {
                  const grp = GROUP_COLORS[asm.colorGroup] || GROUP_COLORS[0];
                  const isHighlighted =
                    hoveredGroup !== null &&
                    hoveredGroup !== 0 &&
                    hoveredGroup === asm.colorGroup;

                  return (
                    <div
                      key={asm.lineNum}
                      onMouseEnter={() => setHoveredGroup(asm.colorGroup)}
                      onClick={() => setHoveredGroup(asm.colorGroup)}
                      className={`px-2.5 py-1.5 rounded-lg border-l-4 cursor-pointer transition-all flex flex-wrap items-center justify-between gap-2 ${
                        grp.bg
                      } ${grp.border} ${
                        isHighlighted ? 'ring-1 ring-white/50 bg-slate-800/90' : 'opacity-90'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500 select-none w-5 text-right">
                          {asm.lineNum}
                        </span>
                        <span className="text-slate-100 font-semibold whitespace-pre">
                          {asm.code}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-400">; {asm.comment}</span>
                        {showHint && asm.passBadge && (
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded border font-semibold whitespace-nowrap ${grp.badge}`}
                          >
                            {asm.passBadge}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {showHint && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-300">
                <Zap className="w-4 h-4" />
                <span>KEY COMPILER STRENGTH-REDUCTION & ALIASING identities</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-200">
                <div>
                  <MathBlock
                    latex="x \times 10 = 2 \times (5x) \implies \texttt{lea ecx, [rdi + rdi*4]; add ecx, ecx}"
                  />
                </div>
                <div>
                  <MathBlock
                    latex="\left\lfloor \frac{x}{3} \right\rfloor = \left\lfloor \frac{x \cdot \lceil 2^{32}/3 \rceil}{2^{32}} \right\rfloor = (x \times \texttt{0x55555556}) \gg 32"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          TAB 2: INTERACTIVE STRUCT ALIGNMENT & PADDING EXPLORER
         ==================================================================== */}
      {activeTab === 'struct_padding' && (
        <div className="space-y-5">
          {/* Top Metrics Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="text-[11px] font-mono text-slate-400">LIVE sizeof(Struct)</div>
              <div className="text-xl font-mono font-bold text-slate-100 mt-0.5">
                {structLayout.totalSize} bytes
              </div>
              <div className="text-[11px] font-mono text-sky-400">
                alignof = {structLayout.maxAlign} bytes
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="text-[11px] font-mono text-slate-400">USEFUL PAYLOAD DATA</div>
              <div className="text-xl font-mono font-bold text-emerald-400 mt-0.5">
                {structLayout.payloadBytes} bytes
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                {Math.round((structLayout.payloadBytes / structLayout.totalSize) * 100)}% memory efficiency
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="text-[11px] font-mono text-slate-400">WASTED PADDING BYTES</div>
              <div
                className={`text-xl font-mono font-bold mt-0.5 ${
                  structLayout.totalPadding > optimalLayout.totalPadding
                    ? 'text-rose-400'
                    : 'text-emerald-400'
                }`}
              >
                {structLayout.totalPadding} bytes
              </div>
              <div className="text-[11px] font-mono text-rose-300">
                Internal: {structLayout.internalPadding}B · Tail: {structLayout.tailPadding}B
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3">
              <div className="text-[11px] font-mono text-slate-400">OPTIMAL REORDERED SIZE</div>
              <div className="text-xl font-mono font-bold text-amber-300 mt-0.5">
                {optimalLayout.totalSize} bytes
              </div>
              <div className="text-[11px] font-mono text-emerald-400">
                {structLayout.totalSize > optimalLayout.totalSize
                  ? `Saves ${structLayout.totalSize - optimalLayout.totalSize}B (${Math.round(
                      ((structLayout.totalSize - optimalLayout.totalSize) /
                        structLayout.totalSize) *
                        100
                    )}%) per struct!`
                  : 'Currently at Minimum Possible Size!'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Column: Live C++ Struct Editor & Reordering Controls */}
            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-mono font-bold text-slate-200">
                  struct ParticleNode &#123;
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleOptimizeOrder}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold hover:bg-emerald-400 transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Optimize Order (Largest → Smallest)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFields(NAIVE_PARTICLE_FIELDS)}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 transition-colors"
                    title="Reset to Naive Struct Order"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Field List */}
              <div className="space-y-2 font-mono text-xs">
                {structLayout.placed.map((item, idx) => (
                  <div
                    key={item.field.id}
                    className="space-y-1"
                  >
                    {item.paddingBefore > 0 && (
                      <div className="px-3 py-1 rounded bg-rose-500/15 border border-rose-500/40 text-rose-300 text-[11px] flex items-center justify-between">
                        <span>
                          // COMPILER INSERTS {item.paddingBefore}B INTERNAL PADDING
                        </span>
                        <span>
                          (to align {item.field.type} to multiple of {item.field.align}B)
                        </span>
                      </div>
                    )}
                    <div
                      className={`p-2.5 rounded-lg border flex items-center justify-between gap-2 ${item.field.colorClass}`}
                    >
                      <div>
                        <span className="font-bold">{item.field.type}</span>{' '}
                        <span className="text-white">{item.field.name};</span>
                        <span className="text-[11px] opacity-80 ml-2">
                          // offset +{item.startOffset} ({item.field.size}B, align {item.field.align}B)
                        </span>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMoveField(idx, -1)}
                          className="p-1 rounded bg-slate-950/60 hover:bg-slate-950 disabled:opacity-30"
                          title="Move Field Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === fields.length - 1}
                          onClick={() => handleMoveField(idx, 1)}
                          className="p-1 rounded bg-slate-950/60 hover:bg-slate-950 disabled:opacity-30"
                          title="Move Field Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={fields.length <= 1}
                          onClick={() => handleRemoveField(item.field.id)}
                          className="p-1 rounded bg-slate-950/60 hover:bg-rose-900/70 disabled:opacity-30"
                          title="Remove Field"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {structLayout.tailPadding > 0 && (
                  <div className="px-3 py-1.5 rounded bg-rose-600/20 border border-rose-400/50 text-rose-200 text-[11px] flex items-center justify-between">
                    <span>
                      // COMPILER INSERTS {structLayout.tailPadding}B TAIL PADDING AT END
                    </span>
                    <span>
                      (so sizeof={structLayout.totalSize}B is divisible by alignof={structLayout.maxAlign}B)
                    </span>
                  </div>
                )}
              </div>

              <div className="text-xs font-mono font-bold text-slate-200">
                &#125;; // sizeof(ParticleNode) == {structLayout.totalSize} bytes
              </div>

              {/* Add Field Control */}
              <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2">
                <select
                  value={newFieldType}
                  onChange={(e) => setNewFieldType(e.target.value as CppFieldType)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-slate-200"
                >
                  {(Object.keys(TYPE_CATALOG) as CppFieldType[]).map((t) => (
                    <option key={t} value={t}>
                      {t} ({TYPE_CATALOG[t].size}B)
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newFieldName}
                  onChange={(e) => setNewFieldName(e.target.value)}
                  placeholder="field_name"
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-slate-200 w-28"
                />
                <button
                  type="button"
                  onClick={handleAddField}
                  disabled={fields.length >= 9}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500/20 border border-sky-500/50 text-sky-300 text-xs font-semibold hover:bg-sky-500/30 disabled:opacity-40"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Field</span>
                </button>
              </div>
            </div>

            {/* Right Column: Byte-by-Byte Memory Grid (8 Bytes per 64-Bit Word Row) */}
            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/80 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold text-slate-200">
                  BYTE-BY-BYTE RAM LAYOUT (8 BYTES PER 64-BIT CACHE WORD)
                </span>
                <div className="flex items-center gap-3 text-[11px] font-mono">
                  <span className="inline-flex items-center gap-1 text-emerald-300">
                    <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/50 border border-emerald-400" />
                    Active Field Byte
                  </span>
                  <span className="inline-flex items-center gap-1 text-rose-300">
                    <span className="w-2.5 h-2.5 rounded-sm bg-rose-500/50 border border-rose-400" />
                    Wasted Alignment Padding
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 font-mono">
                {structLayout.cells.map((cell) => (
                  <div
                    key={cell.byteIndex}
                    className={`p-2 rounded-lg border text-center transition-all ${cell.colorClass}`}
                  >
                    <div className="text-[10px] opacity-75">
                      +{cell.byteIndex} (0x{cell.byteIndex.toString(16).toUpperCase().padStart(2, '0')})
                    </div>
                    <div className="text-xs font-bold truncate mt-0.5">{cell.label}</div>
                  </div>
                ))}
              </div>

              {/* Array & L1 Cache Line Impact Summary */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-2 text-xs">
                <div className="flex items-center gap-2 font-mono font-semibold text-sky-300">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>1,000,000-PARTICLE BUFFER & 64-BYTE L1 CACHE LINE IMPACT</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  For an array of <code className="font-mono text-white">1,000,000</code> structs in
                  an After Effects / Unreal particle system: your current ordering consumes{' '}
                  <strong className="text-white">{structLayout.totalSize} MB</strong> of RAM ({' '}
                  <strong className="text-rose-300">{structLayout.totalPadding} MB</strong> wasted
                  padding). Sorting fields from largest alignment (<code className="font-mono">8B</code>)
                  to smallest (<code className="font-mono">1B</code>) shrinks the buffer to{' '}
                  <strong className="text-emerald-400">{optimalLayout.totalSize} MB</strong>!
                </p>
              </div>

              {showHint && (
                <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5 space-y-2">
                  <div className="text-xs font-mono font-bold text-amber-300">
                    TWO HARDWARE STRUCT ALIGNMENT LAWS:
                  </div>
                  <MathBlock
                    latex="\text{Law 1 (Field Offset): } \text{Offset}(\text{field}_k) \bmod \text{alignof}(\text{field}_k) == 0"
                  />
                  <MathBlock
                    latex="\text{Law 2 (Tail Padding): } \text{sizeof}(\text{Struct}) \bmod \max_k \text{alignof}(\text{field}_k) == 0"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
