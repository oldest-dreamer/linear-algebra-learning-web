import React, { useState, useEffect, useMemo } from 'react';
import {
  Cpu,
  Eye,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  GitCompare,
  Layers,
  ArrowRightLeft,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

export type BooleanSetLabMode = 'boolean_truth_table' | 'sets_functions';

interface BooleanSetLabProps {
  mode: BooleanSetLabMode;
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type GateOp = 'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR' | 'IMPL' | 'BICOND';

interface BooleanPreset {
  id: string;
  title: string;
  varCount: 2 | 3;
  exprFLabel: string;
  exprGLabel: string;
  latexF: string;
  latexG: string;
  evalF: (a: boolean, b: boolean, c: boolean) => boolean;
  evalG: (a: boolean, b: boolean, c: boolean) => boolean;
  algebraicSteps: string[];
  simplifiedSopLatex: string;
}

const BOOLEAN_PRESETS: BooleanPreset[] = [
  {
    id: 'demorgan-nand',
    title: "De Morgan's 1st Law: ¬(A ∧ B) ≡ ¬A ∨ ¬B",
    varCount: 2,
    exprFLabel: 'F = ¬(A ∧ B) [NAND]',
    exprGLabel: 'G = ¬A ∨ ¬B',
    latexF: 'F(A,B) = \\neg(A \\land B)',
    latexG: 'G(A,B) = \\neg A \\lor \\neg B',
    evalF: (a, b) => !(a && b),
    evalG: (a, b) => !a || !b,
    algebraicSteps: [
      'Start with negated conjunction: ¬(A ∧ B)',
      'Apply De Morgan’s First Law: distribute negation ¬ across A and B, and flip ∧ to ∨',
      'Result: ¬A ∨ ¬B (A NAND gate is logically identical to an OR gate with inverted inputs!)',
    ],
    simplifiedSopLatex: '\\text{Simplified} = \\neg A \\lor \\neg B',
  },
  {
    id: 'demorgan-fallacy',
    title: 'Counterexample Trap: ¬(A ∧ B) vs. ¬A ∧ ¬B (Not Equivalent!)',
    varCount: 2,
    exprFLabel: 'F = ¬(A ∧ B)',
    exprGLabel: 'G = ¬A ∧ ¬B [NOR]',
    latexF: 'F(A,B) = \\neg(A \\land B)',
    latexG: 'G(A,B) = \\neg A \\land \\neg B',
    evalF: (a, b) => !(a && b),
    evalG: (a, b) => !a && !b,
    algebraicSteps: [
      'Common exam mistake: forgetting to flip ∧ to ∨ when distributing negation!',
      'Inspect rows (A=0, B=1) and (A=1, B=0): ¬(A ∧ B) is 1, whereas (¬A ∧ ¬B) is 0.',
      'These two rows are exact counterexamples proving ¬(A ∧ B) ≢ ¬A ∧ ¬B.',
    ],
    simplifiedSopLatex: 'F \\not\\equiv G \\text{ (Differs on rows } 01 \\text{ and } 10\\text{)}',
  },
  {
    id: 'implication-equiv',
    title: 'Implication Disjunction Law: (A → B) ≡ (¬A ∨ B)',
    varCount: 2,
    exprFLabel: 'F = A → B',
    exprGLabel: 'G = ¬A ∨ B',
    latexF: 'F(A,B) = A \\to B',
    latexG: 'G(A,B) = \\neg A \\lor B',
    evalF: (a, b) => !a || b,
    evalG: (a, b) => !a || b,
    algebraicSteps: [
      'An implication A → B is only broken (False = 0) when hypothesis A=1 and conclusion B=0.',
      'When A=0, the promise A → B is vacuously True (1) regardless of B.',
      'Therefore A → B has the exact same truth table as ¬A ∨ B.',
    ],
    simplifiedSopLatex: '\\text{Simplified} = \\neg A \\lor B',
  },
  {
    id: 'xor-from-basic',
    title: 'XOR from Basic Gates: A ⊕ B ≡ (A ∨ B) ∧ ¬(A ∧ B)',
    varCount: 2,
    exprFLabel: 'F = A ⊕ B [XOR]',
    exprGLabel: 'G = (A ∨ B) ∧ ¬(A ∧ B)',
    latexF: 'F(A,B) = A \\oplus B',
    latexG: 'G(A,B) = (A \\lor B) \\land \\neg(A \\land B)',
    evalF: (a, b) => a !== b,
    evalG: (a, b) => (a || b) && !(a && b),
    algebraicSteps: [
      'Expand ¬(A ∧ B) by De Morgan: (A ∨ B) ∧ (¬A ∨ ¬B)',
      'Distribute: (A ∧ ¬A) ∨ (A ∧ ¬B) ∨ (B ∧ ¬A) ∨ (B ∧ ¬B)',
      'Cancel contradictions (A ∧ ¬A = 0, B ∧ ¬B = 0): (A ∧ ¬B) ∨ (¬A ∧ B) = A ⊕ B',
    ],
    simplifiedSopLatex: '\\text{Canonical SOP} = (\\neg A \\land B) \\lor (A \\land \\neg B)',
  },
  {
    id: 'absorption-law',
    title: 'Absorption & Gate Reduction: A ∨ (A ∧ B) ≡ A',
    varCount: 2,
    exprFLabel: 'F = A ∨ (A ∧ B)',
    exprGLabel: 'G = A',
    latexF: 'F(A,B) = A \\lor (A \\land B)',
    latexG: 'G(A,B) = A',
    evalF: (a, b) => a || (a && b),
    evalG: (a) => a,
    algebraicSteps: [
      'Rewrite A as (A ∧ 1) by Identity Law: (A ∧ 1) ∨ (A ∧ B)',
      'Factor out A by Distributive Law: A ∧ (1 ∨ B)',
      'By Domination/Null Law (1 ∨ B = 1): A ∧ 1 = A (Eliminates 2 logic gates completely!)',
    ],
    simplifiedSopLatex: '\\text{Simplified} = A',
  },
  {
    id: 'circuit-3var',
    title: '3-Variable Circuit Minimization: (A∧B∧C) ∨ (A∧¬B∧C) ≡ A ∧ C',
    varCount: 3,
    exprFLabel: 'F = (A∧B∧C) ∨ (A∧¬B∧C) [6 Gates]',
    exprGLabel: 'G = A ∧ C [1 Gate]',
    latexF: 'F(A,B,C) = (A \\land B \\land C) \\lor (A \\land \\neg B \\land C)',
    latexG: 'G(A,B,C) = A \\land C',
    evalF: (a, b, c) => (a && b && c) || (a && !b && c),
    evalG: (a, _b, c) => a && c,
    algebraicSteps: [
      'Factor out common literal product (A ∧ C) by Distributive Law: (A ∧ C) ∧ (B ∨ ¬B)',
      'Apply Complement Law (B ∨ ¬B = 1): (A ∧ C) ∧ 1',
      'Apply Identity Law: A ∧ C (Reduces 6 gates down to 1 single AND gate!)',
    ],
    simplifiedSopLatex: '\\text{Minimal SOP} = A \\land C',
  },
];

type SetOperationId =
  | 'UNION'
  | 'INTERSECT'
  | 'DIFF_AB'
  | 'COMP_A'
  | 'SYM_DIFF'
  | 'DEMORGAN_1'
  | 'DEMORGAN_2'
  | 'DISTRIB_3';

export const BooleanSetLab: React.FC<BooleanSetLabProps> = ({
  mode,
  onStateChange,
  externalHintToggle,
}) => {
  // ==========================================================================
  // MODE A STATE: BOOLEAN TRUTH TABLE & GATE SIMPLIFIER (Ch. 2)
  // ==========================================================================
  const [selectedPresetId, setSelectedPresetId] = useState<string>('demorgan-nand');
  const [customMode, setCustomMode] = useState<boolean>(false);
  const [varCount, setVarCount] = useState<2 | 3>(2);
  const [inA, setInA] = useState<boolean>(true);
  const [inB, setInB] = useState<boolean>(false);
  const [inC, setInC] = useState<boolean>(true);
  const [showBooleanHint, setShowBooleanHint] = useState<boolean>(true);

  // Custom Gate Builder Config
  const [customNegA, setCustomNegA] = useState<boolean>(false);
  const [customNegB, setCustomNegB] = useState<boolean>(false);
  const [customGateOp, setCustomGateOp] = useState<GateOp>('NAND');
  const [customInvertOut, setCustomInvertOut] = useState<boolean>(false);

  // ==========================================================================
  // MODE B STATE: VENN SETS & FUNCTION BIJECTION SANDBOX (Ch. 3)
  // ==========================================================================
  const [setTab, setSetTab] = useState<'venn' | 'functions'>('venn');
  const [setOp, setSetOp] = useState<SetOperationId>('UNION');
  const [setA, setSetA] = useState<number[]>([1, 2, 4, 5]);
  const [setB, setSetB] = useState<number[]>([2, 3, 5, 6]);
  const [setC, setSetC] = useState<number[]>([4, 5, 6, 7]);
  const [powerSetTarget, setPowerSetTarget] = useState<'A' | 'B' | 'A_CAP_B'>('A_CAP_B');

  // Function Mapping Builder: Domain X = [1, 2, 3, 4], Codomain Y = ['α', 'β', 'γ', 'δ']
  const [domainSize, setDomainSize] = useState<3 | 4>(4);
  const [codomainSize, setCodomainSize] = useState<3 | 4>(4);
  // Edges represented as array of { from: number (0..3), to: number (0..3) }
  const [fnEdges, setFnEdges] = useState<{ from: number; to: number }[]>([
    { from: 0, to: 1 },
    { from: 1, to: 0 },
    { from: 2, to: 3 },
    { from: 3, to: 2 },
  ]);
  const [selectedDomainNode, setSelectedDomainNode] = useState<number>(0);
  const [showFunctionHint, setShowFunctionHint] = useState<boolean>(true);

  useEffect(() => {
    if (typeof externalHintToggle === 'boolean') {
      setShowBooleanHint(externalHintToggle);
      setShowFunctionHint(externalHintToggle);
    }
  }, [externalHintToggle]);

  const activePreset =
    BOOLEAN_PRESETS.find((p) => p.id === selectedPresetId) || BOOLEAN_PRESETS[0];

  const evalCustomGate = (a: boolean, b: boolean): boolean => {
    const effA = customNegA ? !a : a;
    const effB = customNegB ? !b : b;
    let res = false;
    switch (customGateOp) {
      case 'AND':
        res = effA && effB;
        break;
      case 'OR':
        res = effA || effB;
        break;
      case 'XOR':
        res = effA !== effB;
        break;
      case 'NAND':
        res = !(effA && effB);
        break;
      case 'NOR':
        res = !(effA || effB);
        break;
      case 'IMPL':
        res = !effA || effB;
        break;
      case 'BICOND':
        res = effA === effB;
        break;
    }
    return customInvertOut ? !res : res;
  };

  const effectiveVarCount: 2 | 3 = customMode ? 2 : activePreset.varCount;

  // Generate complete truth table rows
  const truthTableRows = useMemo(() => {
    const totalRows = 1 << effectiveVarCount;
    const rows: {
      index: number;
      a: boolean;
      b: boolean;
      c: boolean;
      f: boolean;
      g: boolean;
      matches: boolean;
      mintermLatex: string;
    }[] = [];

    for (let i = 0; i < totalRows; i++) {
      const a = effectiveVarCount === 3 ? Boolean((i >> 2) & 1) : Boolean((i >> 1) & 1);
      const b = effectiveVarCount === 3 ? Boolean((i >> 1) & 1) : Boolean(i & 1);
      const c = effectiveVarCount === 3 ? Boolean(i & 1) : false;

      const f = customMode ? evalCustomGate(a, b) : activePreset.evalF(a, b, c);
      const g = customMode ? evalCustomGate(a, b) : activePreset.evalG(a, b, c);

      const litA = a ? 'A' : '\\neg A';
      const litB = b ? 'B' : '\\neg B';
      const litC = c ? 'C' : '\\neg C';
      const mintermLatex =
        effectiveVarCount === 3
          ? `(${litA} \\land ${litB} \\land ${litC})`
          : `(${litA} \\land ${litB})`;

      rows.push({
        index: i,
        a,
        b,
        c,
        f,
        g,
        matches: f === g,
        mintermLatex,
      });
    }
    return rows;
  }, [
    effectiveVarCount,
    customMode,
    activePreset,
    customNegA,
    customNegB,
    customGateOp,
    customInvertOut,
  ]);

  const activeRowIndex =
    effectiveVarCount === 3
      ? ((inA ? 1 : 0) << 2) | ((inB ? 1 : 0) << 1) | (inC ? 1 : 0)
      : ((inA ? 1 : 0) << 1) | (inB ? 1 : 0);

  const isEquivalent = truthTableRows.every((r) => r.matches);
  const canonicalSopTerms = truthTableRows.filter((r) => r.f).map((r) => r.mintermLatex);
  const canonicalSopLatex =
    canonicalSopTerms.length > 0 ? canonicalSopTerms.join(' \\lor ') : '0 \\text{ (Contradiction)}';

  // ==========================================================================
  // MODE B COMPUTATIONS: VENN SETS & FUNCTION PROPERTIES
  // ==========================================================================
  const UNIVERSE = [1, 2, 3, 4, 5, 6, 7, 8];

  const isElementInActiveSetOp = (el: number): boolean => {
    const inSetA = setA.includes(el);
    const inSetB = setB.includes(el);
    const inSetC = setC.includes(el);

    switch (setOp) {
      case 'UNION':
        return inSetA || inSetB;
      case 'INTERSECT':
        return inSetA && inSetB;
      case 'DIFF_AB':
        return inSetA && !inSetB;
      case 'COMP_A':
        return !inSetA;
      case 'SYM_DIFF':
        return inSetA !== inSetB;
      case 'DEMORGAN_1':
        // (A U B)^c == A^c cap B^c
        return !(inSetA || inSetB);
      case 'DEMORGAN_2':
        // (A cap B)^c == A^c U B^c
        return !(inSetA && inSetB);
      case 'DISTRIB_3':
        // A cap (B U C) == (A cap B) U (A cap C)
        return inSetA && (inSetB || inSetC);
    }
  };

  // Venn region test for 8 fundamental regions of (A, B, C)
  const isRegionActive = (rA: boolean, rB: boolean, rC: boolean): boolean => {
    switch (setOp) {
      case 'UNION':
        return rA || rB;
      case 'INTERSECT':
        return rA && rB;
      case 'DIFF_AB':
        return rA && !rB;
      case 'COMP_A':
        return !rA;
      case 'SYM_DIFF':
        return rA !== rB;
      case 'DEMORGAN_1':
        return !(rA || rB);
      case 'DEMORGAN_2':
        return !(rA && rB);
      case 'DISTRIB_3':
        return rA && (rB || rC);
    }
  };

  const activeSetElements = UNIVERSE.filter(isElementInActiveSetOp);

  // Power set computation helper
  const powerSetBase = useMemo(() => {
    if (powerSetTarget === 'A') return setA.slice(0, 4);
    if (powerSetTarget === 'B') return setB.slice(0, 4);
    return setA.filter((x) => setB.includes(x)).slice(0, 4);
  }, [powerSetTarget, setA, setB]);

  const powerSetSubsets = useMemo(() => {
    const n = powerSetBase.length;
    const total = 1 << n;
    const result: string[] = [];
    for (let mask = 0; mask < total; mask++) {
      const sub: number[] = [];
      for (let i = 0; i < n; i++) {
        if ((mask >> i) & 1) sub.push(powerSetBase[i]);
      }
      result.push(sub.length === 0 ? '∅' : `{${sub.join(', ')}}`);
    }
    return result;
  }, [powerSetBase]);

  // Function Properties Evaluation
  const domainLabels = ['x₁', 'x₂', 'x₃', 'x₄'].slice(0, domainSize);
  const codomainLabels = ['y₁', 'y₂', 'y₃', 'y₄'].slice(0, codomainSize);

  const functionAnalysis = useMemo(() => {
    const validEdges = fnEdges.filter(
      (e) => e.from < domainSize && e.to < codomainSize
    );

    // 1. Check if valid function: every domain element must have EXACTLY 1 outgoing arrow
    const outCounts = Array.from({ length: domainSize }, (_, dIdx) =>
      validEdges.filter((e) => e.from === dIdx).length
    );
    const unmappedDomainNodes = outCounts
      .map((cnt, idx) => (cnt === 0 ? domainLabels[idx] : null))
      .filter(Boolean);
    const multiMappedDomainNodes = outCounts
      .map((cnt, idx) => (cnt > 1 ? domainLabels[idx] : null))
      .filter(Boolean);

    const isValidFunction =
      unmappedDomainNodes.length === 0 && multiMappedDomainNodes.length === 0;

    // 2. Check Injective (One-to-One): every codomain element has AT MOST 1 incoming arrow
    const inSources = Array.from({ length: codomainSize }, (_, cIdx) =>
      validEdges.filter((e) => e.to === cIdx).map((e) => domainLabels[e.from])
    );
    const collisions = inSources
      .map((sources, cIdx) =>
        sources.length > 1
          ? { target: codomainLabels[cIdx], sources }
          : null
      )
      .filter((x): x is { target: string; sources: string[] } => Boolean(x));

    const isInjective = isValidFunction && collisions.length === 0;

    // 3. Check Surjective (Onto): every codomain element has AT LEAST 1 incoming arrow
    const uncoveredTargets = inSources
      .map((sources, cIdx) => (sources.length === 0 ? codomainLabels[cIdx] : null))
      .filter((x): x is string => Boolean(x));

    const isSurjective = isValidFunction && uncoveredTargets.length === 0;
    const isBijective = isInjective && isSurjective;

    return {
      validEdges,
      isValidFunction,
      unmappedDomainNodes,
      multiMappedDomainNodes,
      isInjective,
      collisions,
      isSurjective,
      uncoveredTargets,
      isBijective,
    };
  }, [fnEdges, domainSize, codomainSize]);

  // Notify parent Tutor Drawer of live lab telemetry
  useEffect(() => {
    if (!onStateChange) return;
    if (mode === 'boolean_truth_table') {
      const currentRow = truthTableRows[activeRowIndex];
      onStateChange(
        `BooleanSetLab [Boolean Truth Table Mode] | Preset="${activePreset.title}" | Inputs: A=${inA ? 1 : 0}, B=${inB ? 1 : 0}${
          effectiveVarCount === 3 ? `, C=${inC ? 1 : 0}` : ''
        } | Active Row Output: F=${currentRow?.f ? 1 : 0}, G=${currentRow?.g ? 1 : 0} | Equivalent=${isEquivalent}`
      );
    } else {
      if (setTab === 'venn') {
        onStateChange(
          `BooleanSetLab [Sets & Venn Mode] | Op=${setOp} | A={${setA.join(',')}}, B={${setB.join(',')}}, C={${setC.join(',')}} | Result={${activeSetElements.join(',')}}`
        );
      } else {
        onStateChange(
          `BooleanSetLab [Functions & Bijection Mode] | |X|=${domainSize}, |Y|=${codomainSize} | ValidFunction=${functionAnalysis.isValidFunction}, Injective=${functionAnalysis.isInjective}, Surjective=${functionAnalysis.isSurjective}, Bijective=${functionAnalysis.isBijective}`
        );
      }
    }
  }, [
    mode,
    selectedPresetId,
    inA,
    inB,
    inC,
    activeRowIndex,
    isEquivalent,
    setTab,
    setOp,
    setA,
    setB,
    setC,
    domainSize,
    codomainSize,
    functionAnalysis,
  ]);

  const toggleElementInSet = (target: 'A' | 'B' | 'C', el: number) => {
    const updater = (prev: number[]) =>
      prev.includes(el) ? prev.filter((x) => x !== el) : [...prev, el].sort((a, b) => a - b);
    if (target === 'A') setSetA(updater);
    else if (target === 'B') setSetB(updater);
    else setSetC(updater);
  };

  // ==========================================================================
  // RENDER MODE A: BOOLEAN TRUTH TABLE & CANONICAL SOP EVALUATOR (Ch. 2)
  // ==========================================================================
  if (mode === 'boolean_truth_table') {
    const activeRow = truthTableRows[activeRowIndex] || truthTableRows[0];

    return (
      <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 text-xs text-sky-400 font-medium mb-1">
              <Cpu className="w-4 h-4" />
              <span>Interactive Boolean Logic, Truth-Table & Canonical SOP Verifier</span>
            </div>
            <h3 className="text-lg font-semibold text-slate-100">
              Boolean Expression Equivalence & Gate Simplification Lab
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowBooleanHint((p) => !p)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                showBooleanHint
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Hint Overlay (Counterexamples & Algebraic Proof)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCustomMode(false);
                setSelectedPresetId('demorgan-nand');
                setInA(true);
                setInB(false);
                setInC(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs text-slate-300 border border-slate-800 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Preset Selector Bar */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-400 mr-1">Law & Circuit Presets:</span>
            {BOOLEAN_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setCustomMode(false);
                  setSelectedPresetId(preset.id);
                  setVarCount(preset.varCount);
                }}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  !customMode && selectedPresetId === preset.id
                    ? 'bg-sky-500 text-slate-950 font-semibold border-sky-400'
                    : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                }`}
              >
                {preset.title}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setCustomMode(true);
                setVarCount(2);
              }}
              className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                customMode
                  ? 'bg-amber-500 text-slate-950 font-semibold border-amber-400'
                  : 'bg-slate-900 text-amber-300 border-slate-800 hover:bg-slate-800'
              }`}
            >
              Custom Gate Builder
            </button>
          </div>
        </div>

        {/* Custom Gate Builder Controls (When Active) */}
        {customMode && (
          <div className="p-4 rounded-xl bg-slate-900/80 border border-amber-500/40 flex flex-wrap items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold text-amber-300">Custom Gate Synthesis:</span>
              <button
                type="button"
                onClick={() => setCustomNegA((v) => !v)}
                className={`px-2.5 py-1 rounded border font-mono ${
                  customNegA
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                Input A: {customNegA ? '¬A (Inverted)' : 'A (Direct)'}
              </button>

              <select
                value={customGateOp}
                onChange={(e) => setCustomGateOp(e.target.value as GateOp)}
                className="px-3 py-1 rounded bg-slate-950 border border-slate-700 text-sky-300 font-mono"
              >
                <option value="AND">AND (∧)</option>
                <option value="OR">OR (∨)</option>
                <option value="XOR">XOR (⊕)</option>
                <option value="NAND">NAND (↑)</option>
                <option value="NOR">NOR (↓)</option>
                <option value="IMPL">IMPLIES (→)</option>
                <option value="BICOND">IFF (↔)</option>
              </select>

              <button
                type="button"
                onClick={() => setCustomNegB((v) => !v)}
                className={`px-2.5 py-1 rounded border font-mono ${
                  customNegB
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                Input B: {customNegB ? '¬B (Inverted)' : 'B (Direct)'}
              </button>

              <button
                type="button"
                onClick={() => setCustomInvertOut((v) => !v)}
                className={`px-2.5 py-1 rounded border font-mono ${
                  customInvertOut
                    ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                Output Bubble: {customInvertOut ? 'NOT (Inverted)' : 'Direct'}
              </button>
            </div>
          </div>
        )}

        {/* Two-Zone Sandbox Layout: Left Truth Table & Live Input Switches + Right Equivalence & Canonical SOP Deck */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Zone: Live Input Switches & Full Truth Table */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between space-y-4">
            {/* Live Interactive Input Switches A, B, C */}
            <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400 font-medium">Live Input Switches:</span>
                <button
                  type="button"
                  onClick={() => setInA((v) => !v)}
                  className={`px-3 py-1.5 rounded-md font-mono font-semibold border transition-colors ${
                    inA
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  A = {inA ? '1 (TRUE)' : '0 (FALSE)'}
                </button>
                <button
                  type="button"
                  onClick={() => setInB((v) => !v)}
                  className={`px-3 py-1.5 rounded-md font-mono font-semibold border transition-colors ${
                    inB
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  B = {inB ? '1 (TRUE)' : '0 (FALSE)'}
                </button>
                {effectiveVarCount === 3 && (
                  <button
                    type="button"
                    onClick={() => setInC((v) => !v)}
                    className={`px-3 py-1.5 rounded-md font-mono font-semibold border transition-colors ${
                      inC
                        ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    C = {inC ? '1 (TRUE)' : '0 (FALSE)'}
                  </button>
                )}
              </div>

              <div className="text-xs font-mono tabular-nums">
                Active Row #{activeRowIndex}:{' '}
                <strong className="text-emerald-400">F = {activeRow.f ? 1 : 0}</strong> ·{' '}
                <strong className="text-amber-400">G = {activeRow.g ? 1 : 0}</strong>
              </div>
            </div>

            {/* Interactive Truth Table */}
            <div className="overflow-x-auto rounded-lg border border-slate-800">
              <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                <thead>
                  <tr className="bg-slate-950 border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 px-3">Row</th>
                    <th className="py-2.5 px-3">A</th>
                    <th className="py-2.5 px-3">B</th>
                    {effectiveVarCount === 3 && <th className="py-2.5 px-3">C</th>}
                    <th className="py-2.5 px-3 text-sky-400">
                      {customMode ? 'Custom F' : activePreset.exprFLabel}
                    </th>
                    <th className="py-2.5 px-3 text-amber-400">
                      {customMode ? 'Custom G' : activePreset.exprGLabel}
                    </th>
                    <th className="py-2.5 px-3">Status / Minterm</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {truthTableRows.map((row) => {
                    const isSelectedRow = row.index === activeRowIndex;
                    const isCounterexample = !row.matches;
                    return (
                      <tr
                        key={row.index}
                        onClick={() => {
                          setInA(row.a);
                          setInB(row.b);
                          setInC(row.c);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isCounterexample && showBooleanHint
                            ? 'bg-rose-950/40 hover:bg-rose-950/60'
                            : isSelectedRow
                            ? 'bg-sky-500/15'
                            : 'bg-slate-900/40 hover:bg-slate-900/80'
                        }`}
                      >
                        <td className="py-2 px-3 text-slate-500">
                          #{row.index} {isSelectedRow ? '◄' : ''}
                        </td>
                        <td className="py-2 px-3 font-semibold text-slate-200">
                          {row.a ? 1 : 0}
                        </td>
                        <td className="py-2 px-3 font-semibold text-slate-200">
                          {row.b ? 1 : 0}
                        </td>
                        {effectiveVarCount === 3 && (
                          <td className="py-2 px-3 font-semibold text-slate-200">
                            {row.c ? 1 : 0}
                          </td>
                        )}
                        <td
                          className={`py-2 px-3 font-bold ${
                            row.f ? 'text-emerald-400' : 'text-slate-500'
                          }`}
                        >
                          {row.f ? '1 (T)' : '0 (F)'}
                        </td>
                        <td
                          className={`py-2 px-3 font-bold ${
                            row.g ? 'text-amber-300' : 'text-slate-500'
                          }`}
                        >
                          {row.g ? '1 (T)' : '0 (F)'}
                        </td>
                        <td className="py-2 px-3 font-sans">
                          {isCounterexample ? (
                            <span className="text-rose-400 font-semibold">
                              ✗ Counterexample (F ≠ G)
                            </span>
                          ) : row.f ? (
                            <span className="text-emerald-400 font-mono text-[11px]">
                              SOP Minterm m_{row.index}
                            </span>
                          ) : (
                            <span className="text-slate-500">Match (0)</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right Zone: Equivalence Verdict, Canonical SOP & Algebraic Steps */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              {/* Logical Equivalence Verdict Card */}
              <div
                className={`p-4 rounded-xl border ${
                  isEquivalent
                    ? 'bg-emerald-950/25 border-emerald-500/50'
                    : 'bg-rose-950/25 border-rose-500/50'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-mono font-semibold">
                  {isEquivalent ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-300">
                        LOGICALLY EQUIVALENT (F ≡ G ACROSS ALL {truthTableRows.length} ROWS)
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-rose-400" />
                      <span className="text-rose-300">
                        NOT EQUIVALENT (F ≢ G · COUNTEREXAMPLE FOUND)
                      </span>
                    </>
                  )}
                </div>

                {!customMode && (
                  <div className="mt-2 space-y-1 text-xs text-slate-200">
                    <MathBlock latex={activePreset.latexF} displayMode={false} />
                    <span className="mx-2 text-slate-400">vs.</span>
                    <MathBlock latex={activePreset.latexG} displayMode={false} />
                  </div>
                )}
              </div>

              {/* Canonical Sum-of-Products (SOP) Extraction */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="text-xs font-mono text-sky-400 font-semibold">
                  CANONICAL SUM-OF-PRODUCTS (MINTERM EXPANSION WHERE F = 1)
                </div>
                <div className="text-xs text-slate-200 overflow-x-auto">
                  <MathBlock latex={`F_{\\text{SOP}} = ${canonicalSopLatex}`} displayMode={true} />
                </div>
                {!customMode && (
                  <div className="pt-2 border-t border-slate-800/80 text-xs text-emerald-300">
                    <MathBlock latex={activePreset.simplifiedSopLatex} displayMode={false} />
                  </div>
                )}
              </div>

              {/* Hint Overlay: Step-by-Step Algebraic Simplification / Counterexample Diagnosis */}
              {showBooleanHint && !customMode && (
                <div className="p-4 rounded-xl bg-slate-950 border border-amber-500/30 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-mono text-amber-400 font-semibold">
                    <GitCompare className="w-3.5 h-3.5" />
                    <span>ALGEBRAIC PROOF & SIMPLIFICATION STEPS</span>
                  </div>
                  <ol className="space-y-1.5 text-xs text-slate-300 list-decimal list-inside leading-relaxed">
                    {activePreset.algebraicSteps.map((st, idx) => (
                      <li key={idx}>{st}</li>
                    ))}
                  </ol>
                </div>
              )}
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
              Click any row in the Truth Table to toggle live switches A, B
              {effectiveVarCount === 3 ? ', C' : ''} and inspect its minterm product.
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // RENDER MODE B: VENN DIAGRAM SETS & FUNCTION BIJECTION SANDBOX (Ch. 3)
  // ==========================================================================
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Header & 2 Mode Tabs (Tab 1: Sets & Venn Diagram | Tab 2: Functions & Bijections) */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-sky-400 font-medium mb-1">
            <Layers className="w-4 h-4" />
            <span>Interactive Discrete Math, Set Algebra & Bijection Proof Sandbox</span>
          </div>
          <h3 className="text-lg font-semibold text-slate-100">
            Venn Set Operations, Power Sets & Function Mapping Lab
          </h3>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={() => setSetTab('venn')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              setTab === 'venn'
                ? 'bg-sky-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            1. Venn Sets & De Morgan Laws
          </button>
          <button
            type="button"
            onClick={() => setSetTab('functions')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              setTab === 'functions'
                ? 'bg-sky-500 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            2. Function Mapping & Bijections
          </button>
        </div>
      </div>

      {/* ====================================================================
          TAB 1: INTERACTIVE VENN DIAGRAM & SET ALGEBRA
         ==================================================================== */}
      {setTab === 'venn' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Zone: Interactive SVG Venn Diagram */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between space-y-4">
            {/* Set Operation Selector Buttons */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'UNION', label: 'A ∪ B (Union)' },
                  { id: 'INTERSECT', label: 'A ∩ B (Intersection)' },
                  { id: 'DIFF_AB', label: 'A \\ B (Difference)' },
                  { id: 'COMP_A', label: 'Aᶜ (Complement)' },
                  { id: 'SYM_DIFF', label: 'A ⊕ B (Symmetric Diff)' },
                  { id: 'DEMORGAN_1', label: '(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ' },
                  { id: 'DEMORGAN_2', label: '(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ' },
                  { id: 'DISTRIB_3', label: 'A ∩ (B ∪ C) [3-Set]' },
                ] as const
              ).map((op) => (
                <button
                  key={op.id}
                  type="button"
                  onClick={() => setSetOp(op.id)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-mono font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    setOp === op.id
                      ? 'bg-sky-500 text-slate-950 font-semibold border-sky-400'
                      : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  {op.label}
                </button>
              ))}
            </div>

            {/* Interactive SVG Venn Diagram with Live Element Placement */}
            <div className="relative w-full bg-[#070b14] rounded-lg border border-slate-800 p-3 flex flex-col items-center">
              <svg viewBox="0 0 500 320" className="w-full max-w-[500px] h-auto">
                {/* Universe U Background */}
                <rect
                  x="10"
                  y="10"
                  width="480"
                  height="300"
                  rx="12"
                  fill={isRegionActive(false, false, false) ? 'rgba(56, 189, 248, 0.16)' : '#090e1a'}
                  stroke="#334155"
                  strokeWidth="1.5"
                />
                <text x="24" y="32" fill="#94a3b8" fontSize="12" fontFamily="IBM Plex Mono">
                  Universe U = &#123;1..8&#125;
                </text>

                {/* Circle A */}
                <circle
                  cx="200"
                  cy="140"
                  r="88"
                  fill={
                    isRegionActive(true, false, false)
                      ? 'rgba(56, 189, 248, 0.28)'
                      : 'rgba(56, 189, 248, 0.05)'
                  }
                  stroke="#38bdf8"
                  strokeWidth="2"
                />
                <text x="125" y="85" fill="#38bdf8" fontSize="13" fontWeight="bold" fontFamily="IBM Plex Mono">
                  Set A
                </text>

                {/* Circle B */}
                <circle
                  cx="300"
                  cy="140"
                  r="88"
                  fill={
                    isRegionActive(false, true, false)
                      ? 'rgba(245, 158, 11, 0.28)'
                      : 'rgba(245, 158, 11, 0.05)'
                  }
                  stroke="#f59e0b"
                  strokeWidth="2"
                />
                <text x="335" y="85" fill="#f59e0b" fontSize="13" fontWeight="bold" fontFamily="IBM Plex Mono">
                  Set B
                </text>

                {/* Circle C (Highlighted in 3-set operation or shown as dashed reference) */}
                <circle
                  cx="250"
                  cy="215"
                  r="78"
                  fill={
                    setOp === 'DISTRIB_3' && isRegionActive(true, false, true)
                      ? 'rgba(52, 211, 153, 0.25)'
                      : 'rgba(52, 211, 153, 0.04)'
                  }
                  stroke="#34d399"
                  strokeWidth={setOp === 'DISTRIB_3' ? '2' : '1.2'}
                  strokeDasharray={setOp === 'DISTRIB_3' ? 'none' : '4 4'}
                />
                <text x="235" y="282" fill="#34d399" fontSize="12" fontWeight="bold" fontFamily="IBM Plex Mono">
                  Set C
                </text>

                {/* Plot each element 1..8 in its exact Venn compartment */}
                {UNIVERSE.map((el) => {
                  const inA = setA.includes(el);
                  const inB = setB.includes(el);
                  const inC = setC.includes(el);
                  const active = isElementInActiveSetOp(el);

                  // Compute compartment coordinates
                  let cx = 65;
                  let cy = 265;
                  if (inA && !inB && !inC) {
                    cx = 155;
                    cy = 125;
                  } else if (!inA && inB && !inC) {
                    cx = 345;
                    cy = 125;
                  } else if (!inA && !inB && inC) {
                    cx = 250;
                    cy = 250;
                  } else if (inA && inB && !inC) {
                    cx = 250;
                    cy = 105;
                  } else if (inA && !inB && inC) {
                    cx = 195;
                    cy = 195;
                  } else if (!inA && inB && inC) {
                    cx = 305;
                    cy = 195;
                  } else if (inA && inB && inC) {
                    cx = 250;
                    cy = 165;
                  } else {
                    // Outside all three sets
                    cx = 55 + (el % 3) * 24;
                    cy = 255;
                  }

                  // Slight offset per element ID to avoid overlap
                  const offsetX = ((el % 2) - 0.5) * 14;
                  const offsetY = (Math.floor(el / 3) - 1) * 10;

                  return (
                    <g key={el} transform={`translate(${cx + offsetX}, ${cy + offsetY})`}>
                      <circle
                        r="13"
                        fill={active ? '#10b981' : '#1e293b'}
                        stroke={active ? '#6ee7b7' : '#475569'}
                        strokeWidth="2"
                      />
                      <text
                        textAnchor="middle"
                        dy="4"
                        fill={active ? '#022c22' : '#cbd5e1'}
                        fontSize="11"
                        fontWeight="bold"
                        fontFamily="IBM Plex Mono"
                      >
                        {el}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Active Resulting Set Readout */}
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-slate-300">
                Active Region Elements:{' '}
                <strong className="text-emerald-400">
                  &#123;{activeSetElements.join(', ')}&#125;
                </strong>{' '}
                (Cardinality |S| = {activeSetElements.length})
              </span>
              <span className="text-slate-400">
                Power Set Cardinality |P(S)| = 2^{activeSetElements.length} ={' '}
                <strong className="text-amber-300">{1 << activeSetElements.length}</strong>
              </span>
            </div>
          </div>

          {/* Right Zone: Element Membership Toggles & Power Set Inspector */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-100">
                Toggle Element Membership in Sets A, B, C
              </h4>

              {(
                [
                  { label: 'Set A', target: 'A' as const, items: setA, color: 'sky' },
                  { label: 'Set B', target: 'B' as const, items: setB, color: 'amber' },
                  { label: 'Set C', target: 'C' as const, items: setC, color: 'emerald' },
                ]
              ).map((group) => (
                <div
                  key={group.target}
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-2 text-xs"
                >
                  <div className="flex justify-between font-mono">
                    <span className="font-semibold text-slate-200">
                      {group.label} = &#123;{group.items.join(', ')}&#125;
                    </span>
                    <span className="text-slate-400">|{group.target}| = {group.items.length}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {UNIVERSE.map((el) => {
                      const active = group.items.includes(el);
                      return (
                        <button
                          key={el}
                          type="button"
                          onClick={() => toggleElementInSet(group.target, el)}
                          className={`w-7 h-7 rounded font-mono font-semibold border transition-colors ${
                            active
                              ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                              : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          {el}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Power Set P(S) Enumerator */}
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-amber-300 font-mono">
                    Power Set P(S) Enumerator (2^|S| Subsets)
                  </span>
                  <div className="flex gap-1">
                    {(
                      [
                        { id: 'A_CAP_B', label: 'P(A ∩ B)' },
                        { id: 'A', label: 'P(A)' },
                        { id: 'B', label: 'P(B)' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setPowerSetTarget(t.id)}
                        className={`px-2 py-0.5 rounded font-mono text-[11px] ${
                          powerSetTarget === t.id
                            ? 'bg-amber-500 text-slate-950 font-semibold'
                            : 'bg-slate-900 text-slate-400'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="text-slate-400">
                  Base Set (up to 4 elements): &#123;{powerSetBase.join(', ')}&#125; →{' '}
                  <strong className="text-slate-200">
                    2^{powerSetBase.length} = {powerSetSubsets.length} subsets
                  </strong>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto pt-1 font-mono text-[11px]">
                  {powerSetSubsets.map((sub, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: INTERACTIVE FUNCTION MAPPING & BIJECTION CLASSIFIER
         ==================================================================== */}
      {setTab === 'functions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Zone: Interactive Domain -> Codomain Arrow Diagram */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between space-y-4">
            {/* Quick Function Presets */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setDomainSize(4);
                    setCodomainSize(4);
                    setFnEdges([
                      { from: 0, to: 1 },
                      { from: 1, to: 0 },
                      { from: 2, to: 3 },
                      { from: 3, to: 2 },
                    ]);
                  }}
                  className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 text-emerald-300 border border-slate-800"
                >
                  Bijective (1-to-1 & Onto)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDomainSize(3);
                    setCodomainSize(4);
                    setFnEdges([
                      { from: 0, to: 0 },
                      { from: 1, to: 2 },
                      { from: 2, to: 3 },
                    ]);
                  }}
                  className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 text-sky-300 border border-slate-800"
                >
                  Injective Only (|X|=3, |Y|=4)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDomainSize(4);
                    setCodomainSize(3);
                    setFnEdges([
                      { from: 0, to: 0 },
                      { from: 1, to: 0 },
                      { from: 2, to: 1 },
                      { from: 3, to: 2 },
                    ]);
                  }}
                  className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 text-amber-300 border border-slate-800"
                >
                  Surjective Only (Collision at y₁)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDomainSize(4);
                    setCodomainSize(4);
                    setFnEdges([
                      { from: 0, to: 0 },
                      { from: 0, to: 1 },
                      { from: 1, to: 2 },
                      { from: 2, to: 3 },
                    ]);
                  }}
                  className="px-2.5 py-1 rounded bg-slate-950 hover:bg-slate-800 text-rose-300 border border-slate-800"
                >
                  Not a Function (x₁ → 2 outputs)
                </button>
              </div>
            </div>

            {/* Interactive SVG Mapping Canvas */}
            <div className="relative w-full bg-[#070b14] rounded-lg border border-slate-800 p-4 flex flex-col items-center">
              <div className="text-xs text-slate-400 mb-2">
                Click a Domain node <code className="font-mono text-sky-300">xᵢ</code> on the left, then
                click a Codomain node <code className="font-mono text-amber-300">yⱼ</code> on the right to
                toggle arrow <code className="font-mono">f(xᵢ) = yⱼ</code>:
              </div>

              <svg viewBox="0 0 480 270" className="w-full max-w-[480px] h-auto">
                <defs>
                  <marker
                    id="arrow-valid"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8" />
                  </marker>
                  <marker
                    id="arrow-collision"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
                  </marker>
                </defs>

                {/* Domain Ellipse */}
                <rect
                  x="40"
                  y="20"
                  width="110"
                  height="230"
                  rx="55"
                  fill="rgba(56, 189, 248, 0.06)"
                  stroke="#38bdf8"
                  strokeWidth="1.5"
                />
                <text x="62" y="14" fill="#38bdf8" fontSize="12" fontWeight="bold" fontFamily="IBM Plex Mono">
                  Domain X
                </text>

                {/* Codomain Ellipse */}
                <rect
                  x="330"
                  y="20"
                  width="110"
                  height="230"
                  rx="55"
                  fill="rgba(245, 158, 11, 0.06)"
                  stroke="#f59e0b"
                  strokeWidth="1.5"
                />
                <text x="345" y="14" fill="#f59e0b" fontSize="12" fontWeight="bold" fontFamily="IBM Plex Mono">
                  Codomain Y
                </text>

                {/* Mapping Arrows */}
                {functionAnalysis.validEdges.map((edge, idx) => {
                  const y1 = 55 + edge.from * 52;
                  const y2 = 55 + edge.to * 52;
                  const targetHasCollision =
                    functionAnalysis.validEdges.filter((e) => e.to === edge.to).length > 1;
                  const sourceHasMultiple =
                    functionAnalysis.validEdges.filter((e) => e.from === edge.from).length > 1;
                  const isFaulty = (targetHasCollision || sourceHasMultiple) && showFunctionHint;

                  return (
                    <line
                      key={idx}
                      x1="115"
                      y1={y1}
                      x2="360"
                      y2={y2}
                      stroke={isFaulty ? '#f43f5e' : '#38bdf8'}
                      strokeWidth="2.4"
                      markerEnd={isFaulty ? 'url(#arrow-collision)' : 'url(#arrow-valid)'}
                    />
                  );
                })}

                {/* Domain Nodes x_i */}
                {domainLabels.map((lbl, idx) => {
                  const cy = 55 + idx * 52;
                  const isSelected = selectedDomainNode === idx;
                  return (
                    <g
                      key={lbl}
                      onClick={() => setSelectedDomainNode(idx)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx="95"
                        cy={cy}
                        r="18"
                        fill={isSelected ? '#0284c7' : '#0f172a'}
                        stroke={isSelected ? '#7dd3fc' : '#38bdf8'}
                        strokeWidth={isSelected ? '3' : '2'}
                      />
                      <text
                        x="95"
                        y={cy + 4}
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="12"
                        fontWeight="bold"
                        fontFamily="IBM Plex Mono"
                      >
                        {lbl}
                      </text>
                    </g>
                  );
                })}

                {/* Codomain Nodes y_j */}
                {codomainLabels.map((lbl, idx) => {
                  const cy = 55 + idx * 52;
                  const isUncovered = functionAnalysis.uncoveredTargets.includes(lbl);
                  return (
                    <g
                      key={lbl}
                      onClick={() => {
                        setFnEdges((prev) => {
                          const exists = prev.some(
                            (e) => e.from === selectedDomainNode && e.to === idx
                          );
                          if (exists) {
                            return prev.filter(
                              (e) => !(e.from === selectedDomainNode && e.to === idx)
                            );
                          }
                          // Replace single arrow from selectedDomainNode unless user wants to test multi-output
                          const withoutPrevFrom = prev.filter(
                            (e) => e.from !== selectedDomainNode
                          );
                          return [...withoutPrevFrom, { from: selectedDomainNode, to: idx }];
                        });
                      }}
                      className="cursor-pointer"
                    >
                      <circle
                        cx="385"
                        cy={cy}
                        r="18"
                        fill="#0f172a"
                        stroke={isUncovered && showFunctionHint ? '#f43f5e' : '#f59e0b'}
                        strokeWidth="2"
                        strokeDasharray={isUncovered && showFunctionHint ? '4 2' : 'none'}
                      />
                      <text
                        x="385"
                        y={cy + 4}
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="12"
                        fontWeight="bold"
                        fontFamily="IBM Plex Mono"
                      >
                        {lbl}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Right Zone: Live Classification & Counterexample Hint Deck */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                  <ArrowRightLeft className="w-4 h-4 text-sky-400" />
                  <span>Live Function Property Classifier</span>
                </h4>
                <button
                  type="button"
                  onClick={() => setShowFunctionHint((p) => !p)}
                  className={`px-2.5 py-1 rounded text-xs border ${
                    showFunctionHint
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Hint Diagnostics
                </button>
              </div>

              {/* 4 Live Classification Cards */}
              <div className="grid grid-cols-2 gap-2.5 text-xs font-mono">
                <div
                  className={`p-3 rounded-lg border ${
                    functionAnalysis.isValidFunction
                      ? 'bg-emerald-950/25 border-emerald-500/50 text-emerald-300'
                      : 'bg-rose-950/30 border-rose-500/50 text-rose-300'
                  }`}
                >
                  <div className="font-bold">
                    1. Valid Function: {functionAnalysis.isValidFunction ? 'YES' : 'NO'}
                  </div>
                  <div className="text-[11px] font-sans opacity-85 mt-0.5">
                    ∀x ∈ X, ∃! y ∈ Y : f(x)=y
                  </div>
                </div>

                <div
                  className={`p-3 rounded-lg border ${
                    functionAnalysis.isInjective
                      ? 'bg-emerald-950/25 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="font-bold">
                    2. Injective (1-to-1): {functionAnalysis.isInjective ? 'YES' : 'NO'}
                  </div>
                  <div className="text-[11px] font-sans opacity-85 mt-0.5">
                    f(a) = f(b) ⇒ a = b
                  </div>
                </div>

                <div
                  className={`p-3 rounded-lg border ${
                    functionAnalysis.isSurjective
                      ? 'bg-emerald-950/25 border-emerald-500/50 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="font-bold">
                    3. Surjective (Onto): {functionAnalysis.isSurjective ? 'YES' : 'NO'}
                  </div>
                  <div className="text-[11px] font-sans opacity-85 mt-0.5">
                    ∀y ∈ Y, ∃x ∈ X : f(x)=y
                  </div>
                </div>

                <div
                  className={`p-3 rounded-lg border ${
                    functionAnalysis.isBijective
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="font-bold">
                    4. Bijective (Invertible): {functionAnalysis.isBijective ? 'YES' : 'NO'}
                  </div>
                  <div className="text-[11px] font-sans opacity-85 mt-0.5">
                    Exact Inverse f⁻¹ Exists
                  </div>
                </div>
              </div>

              {/* Exact Failing Element Diagnostics */}
              {showFunctionHint && (
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs">
                  <div className="font-mono text-amber-400 font-semibold">
                    FORMAL PROOF & COUNTEREXAMPLE DIAGNOSTICS
                  </div>

                  {!functionAnalysis.isValidFunction && (
                    <div className="text-rose-300 space-y-1">
                      {functionAnalysis.unmappedDomainNodes.length > 0 && (
                        <div>
                          ✗ <strong>Not a Valid Function:</strong> Domain element(s){' '}
                          <code className="font-mono">
                            {functionAnalysis.unmappedDomainNodes.join(', ')}
                          </code>{' '}
                          have 0 outgoing arrows.
                        </div>
                      )}
                      {functionAnalysis.multiMappedDomainNodes.length > 0 && (
                        <div>
                          ✗ <strong>Not a Valid Function:</strong> Domain element(s){' '}
                          <code className="font-mono">
                            {functionAnalysis.multiMappedDomainNodes.join(', ')}
                          </code>{' '}
                          map to multiple outputs simultaneously!
                        </div>
                      )}
                    </div>
                  )}

                  {functionAnalysis.isValidFunction && !functionAnalysis.isInjective && (
                    <div className="text-amber-300">
                      ✗ <strong>Injectivity Counterexample:</strong>{' '}
                      {functionAnalysis.collisions.map((c, i) => (
                        <span key={i}>
                          Distinct inputs <code className="font-mono">{c.sources.join(' ≠ ')}</code>{' '}
                          collide at the same target <code className="font-mono">{c.target}</code>.
                        </span>
                      ))}
                    </div>
                  )}

                  {functionAnalysis.isValidFunction && !functionAnalysis.isSurjective && (
                    <div className="text-amber-300">
                      ✗ <strong>Surjectivity Counterexample:</strong> Codomain element(s){' '}
                      <code className="font-mono">
                        {functionAnalysis.uncoveredTargets.join(', ')}
                      </code>{' '}
                      have no preimage in X (Range ≠ Codomain).
                    </div>
                  )}

                  {functionAnalysis.isBijective && (
                    <div className="text-emerald-300">
                      ✓ <strong>Bijection Verified:</strong> Every element in X maps to a unique
                      element in Y and every element in Y is covered. The inverse function{' '}
                      <code className="font-mono">f⁻¹: Y → X</code> is guaranteed to exist!
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
              Select a domain node <code className="font-mono">xᵢ</code>, then click a codomain node{' '}
              <code className="font-mono">yⱼ</code> to re-route arrows and test Pigeonhole Principle
              constraints.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
