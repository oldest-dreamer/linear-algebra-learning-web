import React, { useState, useEffect, useMemo } from 'react';
import {
  Code2,
  Cpu,
  HelpCircle,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  GitBranch,
  ArrowRight,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface CompilerPipelineLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type PresetId = 'affine' | 'luma' | 'cse_dce' | 'custom';
type PipelineStageId = 1 | 2 | 3 | 4 | 5 | 6;

interface TokenItem {
  type: 'IDENT' | 'NUM' | 'OP' | 'ASSIGN' | 'LPAREN' | 'RPAREN' | 'SEMI';
  lexeme: string;
}

interface AstNode {
  label: string;
  category: 'assign' | 'op' | 'ident' | 'num';
  children?: AstNode[];
}

interface IrInstruction {
  id: string;
  dest: string;
  op: string;
  arg1: string;
  arg2?: string;
  comment: string;
  status?: 'active' | 'folded' | 'strength_reduced' | 'cse_reused' | 'dead_eliminated';
}

interface MachineCodeRow {
  riscv: string;
  x86: string;
  hex32: string;
  note: string;
}

const PRESET_SOURCES: Record<Exclude<PresetId, 'custom'>, { title: string; source: string }> = {
  affine: {
    title: '1. Affine Linear Math: y = a * x + (2 + 6) * b',
    source: 'y = a * x + (2 + 6) * b',
  },
  luma: {
    title: '2. DaVinci Luma Formula: luma = r * 3 + g * 6 + b * 1',
    source: 'luma = r * 3 + g * 6 + b * 1',
  },
  cse_dce: {
    title: '3. CSE + Strength Reduction + Dead Code: t = (x + 1) * 4; u = (x + 1) * 4 + y; dead = 99 * 2; out = u',
    source: 't = (x + 1) * 4; u = (x + 1) * 4 + y; dead = 99 * 2; out = u',
  },
};

// Virtual Register Live Ranges for Tab 2 (Instructions I1..I6)
interface VirtualRegRange {
  id: string;
  defInstr: number;
  lastUseInstr: number;
  expr: string;
}

const VIRTUAL_REGISTERS: VirtualRegRange[] = [
  { id: '%v1', defInstr: 1, lastUseInstr: 4, expr: '%v1 = load [a]' },
  { id: '%v2', defInstr: 2, lastUseInstr: 5, expr: '%v2 = add %v1, 4' },
  { id: '%v3', defInstr: 3, lastUseInstr: 4, expr: '%v3 = mul %v1, %v2' },
  { id: '%v4', defInstr: 4, lastUseInstr: 6, expr: '%v4 = sub %v3, %v1' },
  { id: '%v5', defInstr: 5, lastUseInstr: 6, expr: '%v5 = add %v2, %v4' },
];

const PHYS_REG_PALETTE = [
  { name: 't0 (x5)', bg: 'bg-sky-500/25', border: 'border-sky-400', text: 'text-sky-300', hex: '#38bdf8' },
  { name: 't1 (x6)', bg: 'bg-emerald-500/25', border: 'border-emerald-400', text: 'text-emerald-300', hex: '#34d399' },
  { name: 't2 (x7)', bg: 'bg-amber-500/25', border: 'border-amber-400', text: 'text-amber-300', hex: '#fbbf24' },
  { name: 't3 (x28)', bg: 'bg-purple-500/25', border: 'border-purple-400', text: 'text-purple-300', hex: '#c084fc' },
  { name: 't4 (x29)', bg: 'bg-pink-500/25', border: 'border-pink-400', text: 'text-pink-300', hex: '#f472b6' },
];

function tokenizeSource(src: string): TokenItem[] {
  const tokens: TokenItem[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let ident = '';
      while (i < src.length && /[a-zA-Z0-9_]/.test(src[i])) {
        ident += src[i++];
      }
      tokens.push({ type: 'IDENT', lexeme: ident });
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let num = '';
      while (i < src.length && /[0-9]/.test(src[i])) {
        num += src[i++];
      }
      tokens.push({ type: 'NUM', lexeme: num });
      continue;
    }
    if (ch === '=') {
      tokens.push({ type: 'ASSIGN', lexeme: '=' });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'LPAREN', lexeme: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'RPAREN', lexeme: ')' });
      i++;
      continue;
    }
    if (ch === ';') {
      tokens.push({ type: 'SEMI', lexeme: ';' });
      i++;
      continue;
    }
    if ('+-*/'.includes(ch)) {
      tokens.push({ type: 'OP', lexeme: ch });
      i++;
      continue;
    }
    i++;
  }
  return tokens;
}

export const CompilerPipelineLab: React.FC<CompilerPipelineLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'regalloc'>('pipeline');
  const [showHints, setShowHints] = useState<boolean>(false);

  // Tab 1 State: 6-Stage Compiler Pipeline
  const [presetId, setPresetId] = useState<PresetId>('affine');
  const [customSource, setCustomSource] = useState<string>('y = a * x + (2 + 6) * b');
  const [activeStage, setActiveStage] = useState<PipelineStageId>(5);

  // Optimizer Pass Toggles
  const [optConstFold, setOptConstFold] = useState<boolean>(true);
  const [optStrengthRed, setOptStrengthRed] = useState<boolean>(true);
  const [optCse, setOptCse] = useState<boolean>(true);
  const [optDce, setOptDce] = useState<boolean>(true);

  // Tab 2 State: Liveness & Chaitin Graph-Coloring Register Allocator
  const [physRegCountK, setPhysRegCountK] = useState<number>(3); // K in [2..5]

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHints(externalHintToggle);
    }
  }, [externalHintToggle]);

  const currentSource =
    presetId === 'custom' ? customSource : PRESET_SOURCES[presetId].source;

  const tokens = useMemo(() => tokenizeSource(currentSource), [currentSource]);

  // Build AST, Symbol Table, Raw SSA IR, Optimized SSA IR, and Machine Code
  const pipelineArtifacts = useMemo(() => {
    if (presetId === 'affine' || (presetId === 'custom' && currentSource.includes('(2 + 6)'))) {
      const ast: AstNode = {
        label: '= (Assign)',
        category: 'assign',
        children: [
          { label: 'y', category: 'ident' },
          {
            label: '+ (Add)',
            category: 'op',
            children: [
              {
                label: '* (Mul)',
                category: 'op',
                children: [
                  { label: 'a', category: 'ident' },
                  { label: 'x', category: 'ident' },
                ],
              },
              {
                label: '* (Mul)',
                category: 'op',
                children: [
                  {
                    label: optConstFold ? '8 (Folded 2+6)' : '+ (Add)',
                    category: optConstFold ? 'num' : 'op',
                    children: optConstFold
                      ? undefined
                      : [
                          { label: '2', category: 'num' },
                          { label: '6', category: 'num' },
                        ],
                  },
                  { label: 'b', category: 'ident' },
                ],
              },
            ],
          },
        ],
      };

      const rawIr: IrInstruction[] = [
        { id: '1', dest: '%t1', op: 'mul i32', arg1: '%a', arg2: '%x', comment: 'a * x' },
        { id: '2', dest: '%t2', op: 'add i32', arg1: '2', arg2: '6', comment: 'compile-time constant 2 + 6' },
        { id: '3', dest: '%t3', op: 'mul i32', arg1: '%t2', arg2: '%b', comment: '(2 + 6) * b' },
        { id: '4', dest: '%y', op: 'add i32', arg1: '%t1', arg2: '%t3', comment: 'final result y' },
      ];

      const optIr: IrInstruction[] = [
        {
          id: '1',
          dest: '%t1',
          op: 'mul i32',
          arg1: '%a',
          arg2: '%x',
          comment: 'a * x (kept)',
          status: 'active',
        },
        {
          id: '2',
          dest: '%t2',
          op: optConstFold ? '; [FOLDED] %t2 = 8' : 'add i32',
          arg1: optConstFold ? '' : '2',
          arg2: optConstFold ? '' : '6',
          comment: optConstFold ? 'Constant Folding eliminated runtime add!' : '2 + 6',
          status: optConstFold ? 'folded' : 'active',
        },
        {
          id: '3',
          dest: '%t3',
          op: optConstFold && optStrengthRed ? 'shl i32' : 'mul i32',
          arg1: '%b',
          arg2: optConstFold && optStrengthRed ? '3' : optConstFold ? '8' : '%t2',
          comment:
            optConstFold && optStrengthRed
              ? 'Strength Reduction: %b * 8 -> %b << 3 (1-cycle shift!)'
              : 'multiply by 8',
          status: optConstFold && optStrengthRed ? 'strength_reduced' : 'active',
        },
        {
          id: '4',
          dest: '%y',
          op: 'add i32',
          arg1: '%t1',
          arg2: '%t3',
          comment: 'y = %t1 + %t3',
          status: 'active',
        },
      ];

      const machineCode: MachineCodeRow[] = [
        {
          riscv: 'mul   t0, a0, a1',
          x86: 'imul  eax, edi, esi',
          hex32: '0x02B502B3',
          note: '%t1 = a * x',
        },
        ...(optConstFold
          ? []
          : [
              {
                riscv: 'addi  t1, zero, 8',
                x86: 'mov   ecx, 8',
                hex32: '0x00800313',
                note: '%t2 = 2 + 6',
              },
            ]),
        {
          riscv: optConstFold && optStrengthRed ? 'slli  t2, a2, 3' : 'mul   t2, a2, t1',
          x86: optConstFold && optStrengthRed ? 'shl   edx, 3' : 'imul  edx, ecx',
          hex32: optConstFold && optStrengthRed ? '0x00361393' : '0x026603B3',
          note: optConstFold && optStrengthRed ? '%t3 = b << 3 (Strength Reduced!)' : '%t3 = b * 8',
        },
        {
          riscv: 'add   a0, t0, t2',
          x86: 'add   eax, edx',
          hex32: '0x00728533',
          note: 'y = %t1 + %t3',
        },
      ];

      return {
        ast,
        symbols: [
          { name: 'a', type: 'i32', role: 'Input Param (a0 / edi)' },
          { name: 'x', type: 'i32', role: 'Input Param (a1 / esi)' },
          { name: 'b', type: 'i32', role: 'Input Param (a2 / edx)' },
          { name: 'y', type: 'i32', role: 'Output Return (a0 / eax)' },
        ],
        rawIr,
        optIr,
        machineCode,
      };
    }

    if (presetId === 'luma') {
      const ast: AstNode = {
        label: '= (Assign)',
        category: 'assign',
        children: [
          { label: 'luma', category: 'ident' },
          {
            label: '+ (Add)',
            category: 'op',
            children: [
              {
                label: '+ (Add)',
                category: 'op',
                children: [
                  {
                    label: '* (Mul)',
                    category: 'op',
                    children: [
                      { label: 'r', category: 'ident' },
                      { label: '3', category: 'num' },
                    ],
                  },
                  {
                    label: '* (Mul)',
                    category: 'op',
                    children: [
                      { label: 'g', category: 'ident' },
                      { label: '6', category: 'num' },
                    ],
                  },
                ],
              },
              {
                label: optStrengthRed ? 'b (Identity *1)' : '* (Mul)',
                category: optStrengthRed ? 'ident' : 'op',
                children: optStrengthRed
                  ? undefined
                  : [
                      { label: 'b', category: 'ident' },
                      { label: '1', category: 'num' },
                    ],
              },
            ],
          },
        ],
      };

      const rawIr: IrInstruction[] = [
        { id: '1', dest: '%t1', op: 'mul i32', arg1: '%r', arg2: '3', comment: 'r * 3' },
        { id: '2', dest: '%t2', op: 'mul i32', arg1: '%g', arg2: '6', comment: 'g * 6' },
        { id: '3', dest: '%t3', op: 'add i32', arg1: '%t1', arg2: '%t2', comment: 'r*3 + g*6' },
        { id: '4', dest: '%t4', op: 'mul i32', arg1: '%b', arg2: '1', comment: 'b * 1 (multiplicative identity)' },
        { id: '5', dest: '%luma', op: 'add i32', arg1: '%t3', arg2: '%t4', comment: 'luma output' },
      ];

      const optIr: IrInstruction[] = [
        { id: '1', dest: '%t1', op: 'mul i32', arg1: '%r', arg2: '3', comment: 'r * 3', status: 'active' },
        { id: '2', dest: '%t2', op: 'mul i32', arg1: '%g', arg2: '6', comment: 'g * 6', status: 'active' },
        { id: '3', dest: '%t3', op: 'add i32', arg1: '%t1', arg2: '%t2', comment: '%t1 + %t2', status: 'active' },
        {
          id: '4',
          dest: '%t4',
          op: optStrengthRed ? '; [IDENTITY] %t4 -> %b' : 'mul i32',
          arg1: optStrengthRed ? '' : '%b',
          arg2: optStrengthRed ? '' : '1',
          comment: optStrengthRed ? 'Algebraic Simplification: %b * 1 = %b' : 'b * 1',
          status: optStrengthRed ? 'strength_reduced' : 'active',
        },
        {
          id: '5',
          dest: '%luma',
          op: 'add i32',
          arg1: '%t3',
          arg2: optStrengthRed ? '%b' : '%t4',
          comment: 'luma = %t3 + %b',
          status: 'active',
        },
      ];

      const machineCode: MachineCodeRow[] = [
        { riscv: 'addi  t3, zero, 3', x86: 'imul  eax, edi, 3', hex32: '0x00300E13', note: 'load coeff 3' },
        { riscv: 'mul   t0, a0, t3', x86: 'imul  esi, esi, 6', hex32: '0x03C502B3', note: '%t1 = r * 3' },
        { riscv: 'addi  t4, zero, 6', x86: 'add   eax, esi', hex32: '0x00600E93', note: 'load coeff 6' },
        { riscv: 'mul   t1, a1, t4', x86: 'add   eax, edx', hex32: '0x03D58333', note: '%t2 = g * 6' },
        { riscv: 'add   t2, t0, t1', x86: '; identity *1 elided', hex32: '0x006283B3', note: '%t3 = %t1 + %t2' },
        { riscv: 'add   a0, t2, a2', x86: 'ret', hex32: '0x00C38533', note: 'luma = %t3 + b' },
      ];

      return {
        ast,
        symbols: [
          { name: 'r', type: 'i32', role: 'Red Channel (a0)' },
          { name: 'g', type: 'i32', role: 'Green Channel (a1)' },
          { name: 'b', type: 'i32', role: 'Blue Channel (a2)' },
          { name: 'luma', type: 'i32', role: 'Output Luma (a0)' },
        ],
        rawIr,
        optIr,
        machineCode,
      };
    }

    // Preset 3 (cse_dce) or general custom
    const ast: AstNode = {
      label: 'Block (4 Statements)',
      category: 'assign',
      children: [
        {
          label: 't = (x + 1) * 4',
          category: 'op',
          children: [
            { label: 'x + 1', category: 'op' },
            { label: optStrengthRed ? '<< 2' : '* 4', category: 'num' },
          ],
        },
        {
          label: optCse ? 'u = t + y (CSE!)' : 'u = (x + 1)*4 + y',
          category: 'op',
          children: [
            { label: optCse ? 't (Reused)' : '(x + 1) * 4', category: 'ident' },
            { label: 'y', category: 'ident' },
          ],
        },
        {
          label: optDce ? '[DEAD ELIMINATED]' : 'dead = 99 * 2',
          category: 'num',
        },
      ],
    };

    const rawIr: IrInstruction[] = [
      { id: '1', dest: '%t1', op: 'add i32', arg1: '%x', arg2: '1', comment: 'x + 1' },
      { id: '2', dest: '%t', op: 'mul i32', arg1: '%t1', arg2: '4', comment: 't = (x + 1) * 4' },
      { id: '3', dest: '%t2', op: 'add i32', arg1: '%x', arg2: '1', comment: 'duplicate x + 1!' },
      { id: '4', dest: '%t3', op: 'mul i32', arg1: '%t2', arg2: '4', comment: 'duplicate (x + 1) * 4!' },
      { id: '5', dest: '%u', op: 'add i32', arg1: '%t3', arg2: '%y', comment: 'u = %t3 + y' },
      { id: '6', dest: '%dead', op: 'mul i32', arg1: '99', arg2: '2', comment: 'dead store (never read!)' },
      { id: '7', dest: '%out', op: 'add i32', arg1: '%u', arg2: '0', comment: 'out = u' },
    ];

    const optIr: IrInstruction[] = [
      { id: '1', dest: '%t1', op: 'add i32', arg1: '%x', arg2: '1', comment: 'x + 1', status: 'active' },
      {
        id: '2',
        dest: '%t',
        op: optStrengthRed ? 'shl i32' : 'mul i32',
        arg1: '%t1',
        arg2: optStrengthRed ? '2' : '4',
        comment: optStrengthRed ? 'Strength Reduction: * 4 -> << 2' : '(x + 1) * 4',
        status: optStrengthRed ? 'strength_reduced' : 'active',
      },
      {
        id: '3',
        dest: '%t2',
        op: optCse ? '; [CSE ELIMINATED] reuse %t1' : 'add i32',
        arg1: optCse ? '' : '%x',
        arg2: optCse ? '' : '1',
        comment: optCse ? 'Common Subexpression Elimination!' : 'duplicate x + 1',
        status: optCse ? 'cse_reused' : 'active',
      },
      {
        id: '4',
        dest: '%t3',
        op: optCse ? '; [CSE ELIMINATED] reuse %t' : 'mul i32',
        arg1: optCse ? '' : '%t2',
        arg2: optCse ? '' : '4',
        comment: optCse ? 'Reuses %t directly!' : 'duplicate * 4',
        status: optCse ? 'cse_reused' : 'active',
      },
      {
        id: '5',
        dest: '%u',
        op: 'add i32',
        arg1: optCse ? '%t' : '%t3',
        arg2: '%y',
        comment: optCse ? 'u = %t + y' : 'u = %t3 + y',
        status: 'active',
      },
      {
        id: '6',
        dest: '%dead',
        op: optDce ? '; [DCE ELIMINATED] dead = 198' : optConstFold ? 'mov i32' : 'mul i32',
        arg1: optDce ? '' : optConstFold ? '198' : '99',
        arg2: optDce ? '' : optConstFold ? '' : '2',
        comment: optDce ? 'Dead Code Elimination: %dead has 0 readers!' : 'unused variable',
        status: optDce ? 'dead_eliminated' : optConstFold ? 'folded' : 'active',
      },
    ];

    const machineCode: MachineCodeRow[] = [
      { riscv: 'addi  t0, a0, 1', x86: 'lea   eax, [rdi + 1]', hex32: '0x00150293', note: '%t1 = x + 1' },
      {
        riscv: optStrengthRed ? 'slli  t0, t0, 2' : 'mul   t0, t0, t2',
        x86: optStrengthRed ? 'shl   eax, 2' : 'imul  eax, 4',
        hex32: optStrengthRed ? '0x00229293' : '0x027282B3',
        note: '%t = (x + 1) << 2',
      },
      { riscv: 'add   a0, t0, a1', x86: 'add   eax, esi', hex32: '0x00B28533', note: 'out = %t + y (CSE + DCE applied!)' },
    ];

    return {
      ast,
      symbols: [
        { name: 'x', type: 'i32', role: 'Input Param (a0 / rdi)' },
        { name: 'y', type: 'i32', role: 'Input Param (a1 / rsi)' },
        { name: 't', type: 'i32', role: 'SSA Local (%t)' },
        { name: 'u', type: 'i32', role: 'SSA Local (%u)' },
        { name: 'dead', type: 'i32', role: 'Dead Local (0 uses -> DCE)' },
        { name: 'out', type: 'i32', role: 'Return Value (a0 / eax)' },
      ],
      rawIr,
      optIr,
      machineCode,
    };
  }, [presetId, currentSource, optConstFold, optStrengthRed, optCse, optDce]);

  // Tab 2: Compute Interference Graph & Chaitin Graph Coloring for K physical registers
  const regAllocResult = useMemo(() => {
    // Two virtual registers interfere if their live intervals [defInstr, lastUseInstr] overlap
    // Specifically, vA and vB interfere if max(defA, defB) < min(lastUseA, lastUseB)
    // (or if both are simultaneously live across any point)
    const edges: [string, string][] = [];
    const adj: Record<string, string[]> = {};
    VIRTUAL_REGISTERS.forEach((v) => {
      adj[v.id] = [];
    });

    for (let i = 0; i < VIRTUAL_REGISTERS.length; i++) {
      for (let j = i + 1; j < VIRTUAL_REGISTERS.length; j++) {
        const a = VIRTUAL_REGISTERS[i];
        const b = VIRTUAL_REGISTERS[j];
        // Live simultaneously if one is defined before the other's last use AND vice-versa
        const overlaps = a.defInstr < b.lastUseInstr && b.defInstr < a.lastUseInstr;
        if (overlaps) {
          edges.push([a.id, b.id]);
          adj[a.id].push(b.id);
          adj[b.id].push(a.id);
        }
      }
    }

    // Greedy Chaitin coloring with K colors (0..K-1); if no color available, mark as SPILLED to stack
    const assignedColor: Record<string, number | 'SPILL'> = {};
    const spilledRegs: string[] = [];

    for (const v of VIRTUAL_REGISTERS) {
      const usedColors = new Set<number>();
      for (const nbr of adj[v.id]) {
        const c = assignedColor[nbr];
        if (typeof c === 'number') {
          usedColors.add(c);
        }
      }
      let chosen: number | 'SPILL' = 'SPILL';
      for (let c = 0; c < physRegCountK; c++) {
        if (!usedColors.has(c)) {
          chosen = c;
          break;
        }
      }
      assignedColor[v.id] = chosen;
      if (chosen === 'SPILL') {
        spilledRegs.push(v.id);
      }
    }

    return { edges, adj, assignedColor, spilledRegs, chromaticNumber: 3 };
  }, [physRegCountK]);

  // Report state to AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'pipeline') {
      const activeIrCount = pipelineArtifacts.optIr.filter(
        (ins) => ins.status === 'active' || ins.status === 'strength_reduced'
      ).length;
      onStateChange(
        `CompilerLab[Tab1]: Preset=${presetId}, Stage=${activeStage}/6, Opts=[Fold:${optConstFold},Strength:${optStrengthRed},CSE:${optCse},DCE:${optDce}], IRCount=${pipelineArtifacts.rawIr.length}->${activeIrCount}`
      );
    } else {
      onStateChange(
        `CompilerLab[Tab2 RegAlloc]: PhysicalRegisters K=${physRegCountK}, ChromaticNumber=3, Spilled=[${
          regAllocResult.spilledRegs.join(',') || 'NONE'
        }]`
      );
    }
  }, [
    activeTab,
    presetId,
    activeStage,
    optConstFold,
    optStrengthRed,
    optCse,
    optDce,
    pipelineArtifacts,
    physRegCountK,
    regAllocResult,
    onStateChange,
  ]);

  // Helper to render recursive AST boxes cleanly
  const renderAstTree = (node: AstNode, depth = 0): React.ReactNode => {
    const badgeColor =
      node.category === 'assign'
        ? 'bg-purple-500/20 border-purple-400 text-purple-200'
        : node.category === 'op'
        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
        : node.category === 'num'
        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
        : 'bg-amber-500/20 border-amber-400 text-amber-200';

    return (
      <div className="flex flex-col items-center">
        <div
          className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-bold shadow-sm ${badgeColor}`}
        >
          {node.label}
        </div>
        {node.children && node.children.length > 0 && (
          <div className="flex items-start gap-4 mt-4 pt-2 border-t border-slate-700">
            {node.children.map((child, idx) => (
              <div key={`${depth}-${idx}`} className="flex flex-col items-center">
                {renderAstTree(child, depth + 1)}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
            <Code2 className="w-4 h-4" />
            <span>INTERACTIVE COMPILER LAB · CH. 32 TRACK A SYSTEMS & COMPILERS FINALE</span>
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            6-Stage Optimizing Compiler Pipeline (Lexer → AST → SSA IR → Machine Code) & Graph-Coloring Register Allocator
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-900 p-1 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('pipeline')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                activeTab === 'pipeline'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tab 1: 6-Stage Compiler & SSA Optimizer
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('regalloc')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                activeTab === 'regalloc'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tab 2: Liveness & Graph-Coloring Register Allocator
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowHints((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
              showHints
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{showHints ? 'Hide Compiler Hints' : 'Hint Overlay'}</span>
          </button>
        </div>
      </div>

      {/* ====================================================================
          TAB 1: END-TO-END 6-STAGE COMPILER PIPELINE EXPLORER
         ==================================================================== */}
      {activeTab === 'pipeline' && (
        <div className="space-y-5">
          {/* Source Expression Presets + Editable Input */}
          <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['affine', 'luma', 'cse_dce'] as const).map((pid) => (
                <button
                  key={pid}
                  type="button"
                  onClick={() => {
                    setPresetId(pid);
                    setCustomSource(PRESET_SOURCES[pid].source);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                    presetId === pid
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {PRESET_SOURCES[pid].title}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-slate-400 shrink-0">
                HIGH-LEVEL SOURCE INPUT:
              </span>
              <input
                type="text"
                value={currentSource}
                onChange={(e) => {
                  setPresetId('custom');
                  setCustomSource(e.target.value);
                }}
                className="flex-1 min-w-[260px] px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-sky-300 focus:outline-none focus:border-sky-400"
              />
            </div>
          </div>

          {/* 6-Stage Clickable Compiler Pipeline Ribbon */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {(
              [
                { id: 1, title: '1. Lexer (DFA)', sub: `${tokens.length} Tokens` },
                { id: 2, title: '2. Parser (AST)', sub: 'Precedence Tree' },
                { id: 3, title: '3. Semantics', sub: 'Symbol Table' },
                { id: 4, title: '4. SSA IR', sub: `${pipelineArtifacts.rawIr.length} Virtual Instrs` },
                { id: 5, title: '5. Optimizer', sub: 'Fold / CSE / DCE' },
                { id: 6, title: '6. CodeGen', sub: 'RISC-V & x86 Hex' },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setActiveStage(st.id)}
                className={`p-2.5 rounded-xl border text-left font-mono transition-all ${
                  activeStage === st.id
                    ? 'bg-sky-500/20 border-sky-400 text-slate-100 shadow-sm'
                    : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="text-xs font-bold text-sky-300">{st.title}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{st.sub}</div>
              </button>
            ))}
          </div>

          {/* Optimizer Pass Checkboxes (Always accessible for instant comparison) */}
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-mono font-semibold text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>MIDDLE-END SSA OPTIMIZER PASSES (Toggle Live):</span>
            </span>

            <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
              <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-200">
                <input
                  type="checkbox"
                  checked={optConstFold}
                  onChange={(e) => setOptConstFold(e.target.checked)}
                  className="accent-sky-500"
                />
                <span>Constant Folding (2+6 → 8)</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-200">
                <input
                  type="checkbox"
                  checked={optStrengthRed}
                  onChange={(e) => setOptStrengthRed(e.target.checked)}
                  className="accent-emerald-500"
                />
                <span>Strength Reduction (*8 → &lt;&lt;3, *1 → id)</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-200">
                <input
                  type="checkbox"
                  checked={optCse}
                  onChange={(e) => setOptCse(e.target.checked)}
                  className="accent-amber-500"
                />
                <span>Common Subexpr Elim (CSE)</span>
              </label>

              <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-200">
                <input
                  type="checkbox"
                  checked={optDce}
                  onChange={(e) => setOptDce(e.target.checked)}
                  className="accent-rose-500"
                />
                <span>Dead Code Elim (DCE)</span>
              </label>
            </div>
          </div>

          {/* Stage Inspection Panel + Side-by-Side Raw vs. Optimized IR & Assembly */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Column: Selected Stage Deep Artifact (Lexer / AST / Symbol Table / SSA IR) */}
            <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              {activeStage === 1 && (
                <>
                  <h4 className="text-xs font-mono font-bold text-sky-400">
                    STAGE 1: LEXICAL ANALYSIS (DFA TOKEN STREAM — {tokens.length} TOKENS)
                  </h4>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {tokens.map((tok, idx) => (
                      <div
                        key={idx}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs flex items-center gap-1.5"
                      >
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300">
                          {tok.type}
                        </span>
                        <span className="font-bold text-slate-100">'{tok.lexeme}'</span>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {activeStage === 2 && (
                <>
                  <h4 className="text-xs font-mono font-bold text-sky-400">
                    STAGE 2: RECURSIVE-DESCENT ABSTRACT SYNTAX TREE (AST)
                  </h4>
                  <p className="text-xs text-slate-400">
                    Notice how higher-precedence operators (<code>*</code>) sit deeper in the tree than <code>+</code>, so bottom-up evaluation automatically obeys order of operations without parentheses in the AST!
                  </p>
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 overflow-x-auto flex justify-center">
                    {renderAstTree(pipelineArtifacts.ast)}
                  </div>
                </>
              )}

              {activeStage === 3 && (
                <>
                  <h4 className="text-xs font-mono font-bold text-sky-400">
                    STAGE 3: SEMANTIC ANALYSIS & TYPED SYMBOL TABLE
                  </h4>
                  <table className="w-full text-left border-collapse text-xs font-mono">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-1.5 px-2">Identifier</th>
                        <th className="py-1.5 px-2">Inferred Type</th>
                        <th className="py-1.5 px-2">ABI Binding / Liveness Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {pipelineArtifacts.symbols.map((sym) => (
                        <tr key={sym.name}>
                          <td className="py-1.5 px-2 font-bold text-amber-300">{sym.name}</td>
                          <td className="py-1.5 px-2 text-emerald-300">{sym.type}</td>
                          <td className="py-1.5 px-2 text-slate-300">{sym.role}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}

              {(activeStage === 4 || activeStage === 5 || activeStage === 6) && (
                <>
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-mono font-bold text-sky-400">
                      STAGE 4 & 5: LLVM-STYLE SSA THREE-ADDRESS IR (OPTIMIZED)
                    </h4>
                    <span className="text-[11px] font-mono text-emerald-400">
                      Static Single Assignment (Every %t assigned once)
                    </span>
                  </div>
                  <div className="space-y-1.5 font-mono text-xs">
                    {pipelineArtifacts.optIr.map((ins) => {
                      const isElim =
                        ins.status === 'folded' ||
                        ins.status === 'cse_reused' ||
                        ins.status === 'dead_eliminated';
                      const isRewritten = ins.status === 'strength_reduced';
                      return (
                        <div
                          key={ins.id}
                          className={`p-2 rounded-lg border flex items-center justify-between gap-2 ${
                            isElim
                              ? 'bg-rose-950/25 border-rose-500/30 text-slate-500 line-through'
                              : isRewritten
                              ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                              : 'bg-slate-950 border-slate-800 text-slate-200'
                          }`}
                        >
                          <div>
                            {isElim ? (
                              <span className="text-rose-300 no-underline">{ins.op}</span>
                            ) : (
                              <>
                                <span className="text-amber-300 font-bold">{ins.dest}</span> ={' '}
                                <span className="text-sky-300">{ins.op}</span> {ins.arg1}
                                {ins.arg2 ? `, ${ins.arg2}` : ''}
                              </>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 no-underline">
                            // {ins.comment}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Right Column: Target Backend CodeGen (RISC-V + x86-64 + 32-Bit Hex Machine Code) */}
            <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono font-bold text-emerald-400">
                  STAGE 6: BACKEND INSTRUCTION SELECTION & MACHINE CODE
                </h4>
                <span className="text-[11px] font-mono text-slate-400">
                  {pipelineArtifacts.machineCode.length} Target Instructions Emitted
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                      <th className="py-1.5 px-2">RISC-V (RV32IM)</th>
                      <th className="py-1.5 px-2">x86-64 (Intel)</th>
                      <th className="py-1.5 px-2">32-Bit Machine Hex</th>
                      <th className="py-1.5 px-2">IR Lowering Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {pipelineArtifacts.machineCode.map((row, idx) => (
                      <tr key={idx} className="bg-slate-950/50">
                        <td className="py-2 px-2 text-sky-300 font-semibold">{row.riscv}</td>
                        <td className="py-2 px-2 text-purple-300">{row.x86}</td>
                        <td className="py-2 px-2 text-emerald-300">{row.hex32}</td>
                        <td className="py-2 px-2 text-[11px] text-slate-400">{row.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300">
                <strong className="text-sky-400 font-mono">M + N Compiler Modularity:</strong>{' '}
                Notice how the Middle-End SSA optimizer (Constant Folding, Strength Reduction, CSE, DCE) operates once on target-independent SSA IR, automatically benefiting <em>both</em> the RISC-V backend and the x86-64 backend!
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: LIVENESS ANALYSIS & CHAITIN GRAPH-COLORING REGISTER ALLOCATOR
         ==================================================================== */}
      {activeTab === 'regalloc' && (
        <div className="space-y-4">
          {/* Physical Register Slider K in [2..5] */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div>
              <h4 className="text-xs font-mono font-bold text-slate-100">
                CHAITIN GRAPH-COLORING REGISTER ALLOCATOR (K Physical Registers)
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Two virtual registers interfere (cannot share a physical CPU register) if their live ranges overlap at any instruction.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-xs font-mono">
                <span className="text-slate-400">AVAILABLE CPU REGISTERS (K): </span>
                <strong className="text-sky-400 text-sm">{physRegCountK} Registers</strong>
              </div>
              <div className="flex items-center gap-1">
                {[2, 3, 4, 5].map((kVal) => (
                  <button
                    key={kVal}
                    type="button"
                    onClick={() => setPhysRegCountK(kVal)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border ${
                      physRegCountK === kVal
                        ? 'bg-sky-500 text-slate-950 border-sky-400'
                        : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    K = {kVal}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Side-by-Side: Live-Range Timeline Table & SVG Interference Graph */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Live-Range Timeline across Instructions I1..I6 */}
            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <h4 className="text-xs font-mono font-bold text-slate-200">
                1. BACKWARD LIVENESS TIMELINE (Instructions I1 → I6)
              </h4>
              <div className="space-y-2 font-mono text-xs">
                <div className="grid grid-cols-10 gap-1 text-[11px] text-slate-400 pb-1 border-b border-slate-800">
                  <div className="col-span-3">SSA Definition</div>
                  <div className="col-span-1 text-center">I1</div>
                  <div className="col-span-1 text-center">I2</div>
                  <div className="col-span-1 text-center">I3</div>
                  <div className="col-span-1 text-center">I4</div>
                  <div className="col-span-1 text-center">I5</div>
                  <div className="col-span-1 text-center">I6</div>
                  <div className="col-span-1 text-right">Alloc</div>
                </div>

                {VIRTUAL_REGISTERS.map((v) => {
                  const colorIdx = regAllocResult.assignedColor[v.id];
                  const isSpilled = colorIdx === 'SPILL';
                  const palette =
                    typeof colorIdx === 'number' ? PHYS_REG_PALETTE[colorIdx] : null;

                  return (
                    <div key={v.id} className="grid grid-cols-10 gap-1 items-center py-1">
                      <div className="col-span-3 text-[11px] text-slate-200 truncate">
                        {v.expr}
                      </div>
                      {[1, 2, 3, 4, 5, 6].map((step) => {
                        const isLive = step >= v.defInstr && step <= v.lastUseInstr;
                        return (
                          <div
                            key={step}
                            className={`h-6 rounded flex items-center justify-center text-[10px] border ${
                              !isLive
                                ? 'bg-slate-950/40 border-slate-900 text-slate-700'
                                : isSpilled
                                ? 'bg-rose-500/30 border-rose-400 text-rose-200 font-bold'
                                : `${palette?.bg} ${palette?.border} ${palette?.text} font-bold`
                            }`}
                          >
                            {step === v.defInstr
                              ? 'DEF'
                              : step === v.lastUseInstr
                              ? 'USE'
                              : isLive
                              ? 'LIVE'
                              : '·'}
                          </div>
                        );
                      })}
                      <div className="col-span-1 text-right">
                        {isSpilled ? (
                          <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold text-[10px]">
                            SPILL
                          </span>
                        ) : (
                          <span
                            className={`px-1.5 py-0.5 rounded ${palette?.bg} ${palette?.text} font-bold text-[10px]`}
                          >
                            {palette?.name.split(' ')[0]}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div
                className={`p-3 rounded-lg border text-xs font-mono ${
                  regAllocResult.spilledRegs.length > 0
                    ? 'bg-rose-950/30 border-rose-500/40 text-rose-200'
                    : 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                }`}
              >
                {regAllocResult.spilledRegs.length > 0 ? (
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>
                      <strong>K = {physRegCountK} IS TOO SMALL (Chromatic Number χ = 3)!</strong>{' '}
                      Clique <code>(%v1, %v2, %v3)</code> has 3 mutually overlapping variables at Instruction I3. Compiler must SPILL{' '}
                      <code>{regAllocResult.spilledRegs.join(', ')}</code> to Stack RAM (<code>sw / lw -4(sp)</code>)!
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>
                      <strong>ZERO STACK SPILLS (K = {physRegCountK} ≥ χ = 3):</strong> All 5 SSA virtual registers are 3-colored into only {Math.min(3, physRegCountK)} physical CPU registers (<code>t0, t1, t2</code>)!
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* SVG Interference Graph */}
            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col items-center justify-between">
              <div className="w-full flex items-center justify-between">
                <h4 className="text-xs font-mono font-bold text-slate-200">
                  2. REGISTER INTERFERENCE GRAPH G=(V, E)
                </h4>
                <span className="text-[11px] font-mono text-amber-300">
                  Chromatic Number χ(G) = 3
                </span>
              </div>

              <svg viewBox="0 0 320 230" className="w-full max-w-[320px] h-auto my-2">
                {/* Node coordinates */}
                {(() => {
                  const coords: Record<string, { x: number; y: number }> = {
                    '%v1': { x: 80, y: 50 },
                    '%v2': { x: 240, y: 50 },
                    '%v3': { x: 160, y: 120 },
                    '%v4': { x: 85, y: 185 },
                    '%v5': { x: 235, y: 185 },
                  };
                  return (
                    <>
                      {/* Interference Edges */}
                      {regAllocResult.edges.map(([u, v], idx) => (
                        <line
                          key={idx}
                          x1={coords[u].x}
                          y1={coords[u].y}
                          x2={coords[v].x}
                          y2={coords[v].y}
                          stroke="#475569"
                          strokeWidth={2}
                        />
                      ))}

                      {/* Virtual Register Nodes */}
                      {VIRTUAL_REGISTERS.map((v) => {
                        const pt = coords[v.id];
                        const cIdx = regAllocResult.assignedColor[v.id];
                        const isSpill = cIdx === 'SPILL';
                        const strokeHex =
                          typeof cIdx === 'number'
                            ? PHYS_REG_PALETTE[cIdx].hex
                            : '#f43f5e';
                        const regLabel =
                          typeof cIdx === 'number'
                            ? PHYS_REG_PALETTE[cIdx].name.split(' ')[0]
                            : 'SPILL!';

                        return (
                          <g key={v.id}>
                            <circle
                              cx={pt.x}
                              cy={pt.y}
                              r={26}
                              fill={isSpill ? 'rgba(244, 63, 94, 0.25)' : '#0f172a'}
                              stroke={strokeHex}
                              strokeWidth={3}
                            />
                            <text
                              x={pt.x}
                              y={pt.y - 3}
                              textAnchor="middle"
                              fill="#f8fafc"
                              fontSize="12"
                              fontWeight="bold"
                              fontFamily="monospace"
                            >
                              {v.id}
                            </text>
                            <text
                              x={pt.x}
                              y={pt.y + 13}
                              textAnchor="middle"
                              fill={strokeHex}
                              fontSize="10"
                              fontWeight="bold"
                              fontFamily="monospace"
                            >
                              {regLabel}
                            </text>
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
              </svg>

              <p className="text-[11px] text-slate-400 text-center">
                Any two connected nodes share an interference edge and MUST receive different physical register colors!
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Hint Overlay Panel */}
      {showHints && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-amber-200">
          <div>
            <div className="font-mono font-semibold text-amber-300 mb-1">
              1. GRAMMAR PRECEDENCE IN THE AST:
            </div>
            <MathBlock
              latex={`\\text{Expr} \\to \\text{Expr} + \\text{Term}, \\quad \\text{Term} \\to \\text{Term} \\times \\text{Factor}`}
            />
            <p className="text-[11px] text-amber-100/90 mt-1">
              Placing <code>*</code> in a lower grammar production (`Term`) forces multiplication nodes deeper in the AST than addition (`Expr`), guaranteeing correct evaluation order.
            </p>
          </div>
          <div>
            <div className="font-mono font-semibold text-amber-300 mb-1">
              2. WHY SSA IR MAKES OPTIMIZATION EASY:
            </div>
            <p className="text-[11px] text-amber-100/90">
              In <strong>Static Single Assignment (SSA)</strong> form, every temporary register <code>%t1, %t2</code> is defined at most once. If <code>%dead</code> has zero uses in the SSA use-def chain, Dead Code Elimination deletes it in $O(1)$ time!
            </p>
          </div>
          <div>
            <div className="font-mono font-semibold text-amber-300 mb-1">
              3. CHAITIN REGISTER GRAPH COLORING:
            </div>
            <MathBlock
              latex={`(u, v) \\in E \\iff \\text{LiveRange}(u) \\cap \\text{LiveRange}(v) \\neq \\emptyset`}
            />
            <p className="text-[11px] text-amber-100/90 mt-1">
              Allocating $K$ physical registers is equivalent to $K$-coloring the Interference Graph (connecting back to Graph Theory in Chapter 6!).
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
