import React, { useState, useEffect, useMemo } from 'react';
import {
  GitBranch,
  Network,
  Eye,
  RotateCcw,
  StepForward,
  CheckCircle2,
  AlertTriangle,
  Layers,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface RecursionGraphLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type InductionPresetId = 'gauss_sum' | 'powers_of_2' | 'strong_stamps';
type RecursionPresetId = 'factorial' | 'fib_naive' | 'fib_memo' | 'hanoi';
type GraphPresetId = 'tree' | 'cyclic' | 'bipartite' | 'fusion_dag';

interface GraphNode {
  id: number;
  label: string;
  x: number;
  y: number;
}

interface GraphEdge {
  u: number;
  v: number;
}

export const RecursionGraphLab: React.FC<RecursionGraphLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<'induction-recursion' | 'graph-sandbox'>(
    'induction-recursion'
  );
  const [showHint, setShowHint] = useState<boolean>(true);

  useEffect(() => {
    if (typeof externalHintToggle === 'boolean') {
      setShowHint(externalHintToggle);
    }
  }, [externalHintToggle]);

  // ==========================================================================
  // TAB 1 STATE: INDUCTION STEPPER & RECURSION CALL-TREE VISUALIZER
  // ==========================================================================
  const [indPreset, setIndPreset] = useState<InductionPresetId>('gauss_sum');
  const [indStage, setIndStage] = useState<1 | 2 | 3>(3); // 1: Base Case, 2: Inductive Hypothesis, 3: Inductive Step
  const [dominoK, setDominoK] = useState<number>(4);

  const [recPreset, setRecPreset] = useState<RecursionPresetId>('fib_naive');
  const [recN, setRecN] = useState<number>(4);
  const [stackStepIdx, setStackStepIdx] = useState<number>(0);

  // Build simulated recursion call tree & stack events
  const recursionSimulation = useMemo(() => {
    interface CallNode {
      id: string;
      label: string;
      depth: number;
      isDuplicate: boolean;
      returnValue: number | string;
    }

    const nodes: CallNode[] = [];
    const seenArgs = new Set<number>();
    let maxDepth = 0;

    if (recPreset === 'factorial') {
      const runFact = (n: number, depth: number): number => {
        maxDepth = Math.max(maxDepth, depth);
        const res = n <= 1 ? 1 : n * runFact(n - 1, depth + 1);
        nodes.push({
          id: `fact-${n}-${depth}`,
          label: `fact(${n})`,
          depth,
          isDuplicate: false,
          returnValue: res,
        });
        return res;
      };
      runFact(recN, 1);
      nodes.reverse();
    } else if (recPreset === 'fib_naive' || recPreset === 'fib_memo') {
      const memo = new Map<number, number>();
      const runFib = (n: number, depth: number): number => {
        maxDepth = Math.max(maxDepth, depth);
        const isDup = seenArgs.has(n) && n > 1;
        seenArgs.add(n);

        if (recPreset === 'fib_memo' && memo.has(n)) {
          const cached = memo.get(n)!;
          nodes.push({
            id: `fib-hit-${nodes.length}`,
            label: `fib(${n}) [CACHE HIT]`,
            depth,
            isDuplicate: true,
            returnValue: cached,
          });
          return cached;
        }

        const nodeIndex = nodes.length;
        nodes.push({
          id: `fib-${nodeIndex}`,
          label: `fib(${n})`,
          depth,
          isDuplicate: isDup,
          returnValue: 0,
        });

        let val = n;
        if (n > 1) {
          val = runFib(n - 1, depth + 1) + runFib(n - 2, depth + 1);
        }
        nodes[nodeIndex].returnValue = val;
        memo.set(n, val);
        return val;
      };
      runFib(recN, 1);
    } else if (recPreset === 'hanoi') {
      const runHanoi = (disks: number, from: string, to: string, aux: string, depth: number): number => {
        maxDepth = Math.max(maxDepth, depth);
        const idx = nodes.length;
        nodes.push({
          id: `hanoi-${idx}`,
          label: `Hanoi(${disks}, ${from}→${to})`,
          depth,
          isDuplicate: false,
          returnValue: `${(1 << disks) - 1} moves`,
        });
        if (disks === 1) return 1;
        const left = runHanoi(disks - 1, from, aux, to, depth + 1);
        const right = runHanoi(disks - 1, aux, to, from, depth + 1);
        return left + 1 + right;
      };
      runHanoi(Math.min(recN, 4), 'A', 'C', 'B', 1);
    }

    return {
      nodes,
      totalCalls: nodes.length,
      maxDepth,
      duplicateCount: nodes.filter((n) => n.isDuplicate).length,
    };
  }, [recPreset, recN]);

  useEffect(() => {
    setStackStepIdx(0);
  }, [recPreset, recN]);

  // ==========================================================================
  // TAB 2 STATE: INTERACTIVE GRAPH, ADJACENCY MATRIX & BFS/DFS SANDBOX
  // ==========================================================================
  const [graphPreset, setGraphPreset] = useState<GraphPresetId>('fusion_dag');
  const [isDirected, setIsDirected] = useState<boolean>(true);
  const [graphNodes, setGraphNodes] = useState<GraphNode[]>([
    { id: 0, label: '0: MediaIn', x: 75, y: 140 },
    { id: 1, label: '1: ColorCorrect', x: 210, y: 65 },
    { id: 2, label: '2: BlurMask', x: 210, y: 215 },
    { id: 3, label: '3: MergeNode', x: 350, y: 140 },
    { id: 4, label: '4: MediaOut', x: 465, y: 140 },
  ]);
  const [graphEdges, setGraphEdges] = useState<GraphEdge[]>([
    { u: 0, v: 1 },
    { u: 0, v: 2 },
    { u: 1, v: 3 },
    { u: 2, v: 3 },
    { u: 3, v: 4 },
  ]);
  const [selectedSourceNode, setSelectedSourceNode] = useState<number>(0);
  const [traversalMode, setTraversalMode] = useState<'BFS' | 'DFS'>('BFS');
  const [traversalStep, setTraversalStep] = useState<number>(5);

  const loadGraphPreset = (preset: GraphPresetId) => {
    setGraphPreset(preset);
    setSelectedSourceNode(0);
    setTraversalStep(5);

    if (preset === 'tree') {
      setIsDirected(false);
      setGraphNodes([
        { id: 0, label: '0 (Root)', x: 260, y: 45 },
        { id: 1, label: '1 (L)', x: 150, y: 130 },
        { id: 2, label: '2 (R)', x: 370, y: 130 },
        { id: 3, label: '3 (LL)', x: 95, y: 225 },
        { id: 4, label: '4 (LR)', x: 215, y: 225 },
      ]);
      setGraphEdges([
        { u: 0, v: 1 },
        { u: 0, v: 2 },
        { u: 1, v: 3 },
        { u: 1, v: 4 },
      ]);
    } else if (preset === 'cyclic') {
      setIsDirected(false);
      setGraphNodes([
        { id: 0, label: 'v0', x: 130, y: 70 },
        { id: 1, label: 'v1', x: 330, y: 70 },
        { id: 2, label: 'v2', x: 410, y: 175 },
        { id: 3, label: 'v3', x: 260, y: 240 },
        { id: 4, label: 'v4', x: 100, y: 195 },
      ]);
      setGraphEdges([
        { u: 0, v: 1 },
        { u: 1, v: 2 },
        { u: 2, v: 3 },
        { u: 3, v: 4 },
        { u: 4, v: 0 },
        { u: 0, v: 3 },
      ]);
    } else if (preset === 'bipartite') {
      setIsDirected(false);
      setGraphNodes([
        { id: 0, label: 'U0', x: 140, y: 65 },
        { id: 1, label: 'U1', x: 140, y: 185 },
        { id: 2, label: 'V2', x: 360, y: 50 },
        { id: 3, label: 'V3', x: 360, y: 140 },
        { id: 4, label: 'V4', x: 360, y: 230 },
      ]);
      setGraphEdges([
        { u: 0, v: 2 },
        { u: 0, v: 3 },
        { u: 1, v: 3 },
        { u: 1, v: 4 },
      ]);
    } else {
      // fusion_dag
      setIsDirected(true);
      setGraphNodes([
        { id: 0, label: '0: MediaIn', x: 75, y: 140 },
        { id: 1, label: '1: ColorCorrect', x: 210, y: 65 },
        { id: 2, label: '2: BlurMask', x: 210, y: 215 },
        { id: 3, label: '3: MergeNode', x: 350, y: 140 },
        { id: 4, label: '4: MediaOut', x: 465, y: 140 },
      ]);
      setGraphEdges([
        { u: 0, v: 1 },
        { u: 0, v: 2 },
        { u: 1, v: 3 },
        { u: 2, v: 3 },
        { u: 3, v: 4 },
      ]);
    }
  };

  // Adjacency Matrix, Adjacency List, Handshaking Lemma & Cycle Detection
  const graphAnalysis = useMemo(() => {
    const n = graphNodes.length;
    const matrix: number[][] = Array.from({ length: n }, () => Array(n).fill(0));
    const adjList: number[][] = Array.from({ length: n }, () => []);

    graphEdges.forEach(({ u, v }) => {
      if (u < n && v < n) {
        matrix[u][v] = 1;
        if (!adjList[u].includes(v)) adjList[u].push(v);
        if (!isDirected) {
          matrix[v][u] = 1;
          if (!adjList[v].includes(u)) adjList[v].push(u);
        }
      }
    });

    adjList.forEach((neighbors) => neighbors.sort((a, b) => a - b));

    // Handshaking Lemma degree sum
    const degrees = graphNodes.map((_, idx) => {
      if (!isDirected) return adjList[idx].length;
      const outDeg = adjList[idx].length;
      const inDeg = graphEdges.filter((e) => e.v === idx).length;
      return inDeg + outDeg;
    });
    const sumDegrees = degrees.reduce((acc, d) => acc + d, 0);

    // BFS Order from Node 0
    const bfsOrder: number[] = [];
    const bfsVisited = new Set<number>([0]);
    const queue: number[] = [0];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      bfsOrder.push(curr);
      for (const nxt of adjList[curr]) {
        if (!bfsVisited.has(nxt)) {
          bfsVisited.add(nxt);
          queue.push(nxt);
        }
      }
    }

    // DFS Order from Node 0
    const dfsOrder: number[] = [];
    const dfsVisited = new Set<number>();
    const runDfs = (u: number) => {
      dfsVisited.add(u);
      dfsOrder.push(u);
      for (const nxt of adjList[u]) {
        if (!dfsVisited.has(nxt)) runDfs(nxt);
      }
    };
    runDfs(0);

    // Cycle Detection
    let hasCycle = false;
    const cycleEdges = new Set<string>();

    if (isDirected) {
      const state = Array(n).fill(0); // 0=unvisited, 1=visiting, 2=visited
      const dfsCycleDir = (u: number) => {
        state[u] = 1;
        for (const v of adjList[u]) {
          if (state[v] === 1) {
            hasCycle = true;
            cycleEdges.add(`${u}->${v}`);
          } else if (state[v] === 0) {
            dfsCycleDir(v);
          }
        }
        state[u] = 2;
      };
      for (let i = 0; i < n; i++) {
        if (state[i] === 0) dfsCycleDir(i);
      }
    } else {
      const vis = Array(n).fill(false);
      const dfsCycleUndir = (u: number, parent: number) => {
        vis[u] = true;
        for (const v of adjList[u]) {
          if (!vis[v]) {
            dfsCycleUndir(v, u);
          } else if (v !== parent) {
            hasCycle = true;
            cycleEdges.add(`${Math.min(u, v)}-${Math.max(u, v)}`);
          }
        }
      };
      for (let i = 0; i < n; i++) {
        if (!vis[i]) dfsCycleUndir(i, -1);
      }
    }

    return {
      matrix,
      adjList,
      degrees,
      sumDegrees,
      bfsOrder,
      dfsOrder,
      hasCycle,
      cycleEdges,
    };
  }, [graphNodes, graphEdges, isDirected]);

  const activeOrder = traversalMode === 'BFS' ? graphAnalysis.bfsOrder : graphAnalysis.dfsOrder;
  const visibleVisitedNodes = activeOrder.slice(0, traversalStep);

  // Sync telemetry to AI Tutor drawer
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'induction-recursion') {
      onStateChange(
        `RecursionGraphLab [Tab 1: Induction & Recursion] | Induction=${indPreset} (k=${dominoK}, stage=${indStage}) | Recursion=${recPreset}(n=${recN}): totalCalls=${recursionSimulation.totalCalls}, maxStackDepth=${recursionSimulation.maxDepth}, duplicateSubproblems=${recursionSimulation.duplicateCount}`
      );
    } else {
      onStateChange(
        `RecursionGraphLab [Tab 2: Graph & Adjacency Sandbox] | Preset=${graphPreset} (${
          isDirected ? 'Directed' : 'Undirected'
        }) | |V|=${graphNodes.length}, |E|=${graphEdges.length}, sum(deg)=${
          graphAnalysis.sumDegrees
        } (2|E|=${2 * graphEdges.length}) | CycleDetected=${graphAnalysis.hasCycle} | ${traversalMode} Order=[${activeOrder.join(
          ' -> '
        )}]`
      );
    }
  }, [
    activeTab,
    indPreset,
    indStage,
    dominoK,
    recPreset,
    recN,
    recursionSimulation,
    graphPreset,
    isDirected,
    graphEdges.length,
    graphAnalysis,
    traversalMode,
    activeOrder,
  ]);

  const toggleGraphEdge = (u: number, v: number) => {
    if (u === v) return;
    setGraphEdges((prev) => {
      const exists = prev.some((e) =>
        isDirected ? e.u === u && e.v === v : (e.u === u && e.v === v) || (e.u === v && e.v === u)
      );
      if (exists) {
        return prev.filter((e) =>
          isDirected
            ? !(e.u === u && e.v === v)
            : !((e.u === u && e.v === v) || (e.u === v && e.v === u))
        );
      }
      return [...prev, { u, v }];
    });
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Top Bar & 2 Switchable Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-sky-400 font-medium mb-1">
            <GitBranch className="w-4 h-4" />
            <span>Interactive Induction, Call-Stack Recursion & Graph Theory Engine</span>
          </div>
          <h3 className="text-lg font-semibold text-slate-100">
            Induction Proof Stepper, Call-Tree Visualizer & Adjacency Graph Sandbox
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('induction-recursion')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'induction-recursion'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              1. Induction & Recursion Call-Tree
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('graph-sandbox')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'graph-sandbox'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              2. Graph & Adjacency Matrix Sandbox
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowHint((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              showHint
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Hint Overlay</span>
          </button>
        </div>
      </div>

      {/* ====================================================================
          TAB 1: INDUCTION STEPPER & RECURSION CALL-TREE VISUALIZER
         ==================================================================== */}
      {activeTab === 'induction-recursion' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Zone: Mathematical Induction Stepper with Domino Cascade */}
          <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-100">
                  A. Mathematical & Strong Induction Stepper
                </h4>
                <div className="flex flex-wrap gap-1 text-xs">
                  {(
                    [
                      { id: 'gauss_sum', label: 'Gauss Sum ∑ i' },
                      { id: 'powers_of_2', label: 'Binary Sum ∑ 2ⁱ' },
                      { id: 'strong_stamps', label: 'Strong Induction (3¢ & 5¢)' },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setIndPreset(p.id)}
                      className={`px-2.5 py-1 rounded border font-medium ${
                        indPreset === p.id
                          ? 'bg-sky-500 text-slate-950 font-semibold border-sky-400'
                          : 'bg-slate-950 text-slate-300 border-slate-800'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3-Step Progression Selector: Base Case -> Inductive Hypothesis -> Inductive Step */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                {(
                  [
                    { st: 1 as const, label: '1. Base Case P(n₀)' },
                    { st: 2 as const, label: '2. Hypothesis P(k)' },
                    { st: 3 as const, label: '3. Step P(k) → P(k+1)' },
                  ]
                ).map((item) => (
                  <button
                    key={item.st}
                    type="button"
                    onClick={() => setIndStage(item.st)}
                    className={`py-2 px-2.5 rounded-lg border font-medium text-center transition-colors ${
                      indStage === item.st
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-semibold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Domino Chain Visualization */}
              <div className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-mono">
                    Domino Transition Index k = {dominoK} → k + 1 = {dominoK + 1}
                  </span>
                  <input
                    type="range"
                    min={indPreset === 'strong_stamps' ? 10 : 1}
                    max={indPreset === 'strong_stamps' ? 16 : 7}
                    value={
                      indPreset === 'strong_stamps'
                        ? Math.max(10, dominoK)
                        : Math.min(7, dominoK)
                    }
                    onChange={(e) => setDominoK(Number(e.target.value))}
                    className="w-28 accent-amber-400"
                  />
                </div>

                <div className="flex items-center gap-2 overflow-x-auto py-1">
                  {Array.from({ length: 7 }, (_, i) => {
                    const nVal = indPreset === 'strong_stamps' ? 8 + i : 1 + i;
                    const effK =
                      indPreset === 'strong_stamps'
                        ? Math.max(10, dominoK)
                        : Math.min(7, dominoK);
                    const isBase =
                      indPreset === 'strong_stamps' ? nVal <= 10 : nVal === 1;
                    const isKnocked =
                      indStage === 1
                        ? isBase
                        : indStage === 2
                        ? nVal <= effK
                        : nVal <= effK + 1;
                    const isKPlus1 = indStage === 3 && nVal === effK + 1;

                    return (
                      <div
                        key={nVal}
                        className={`px-2.5 py-2 rounded-md border font-mono text-xs flex flex-col items-center min-w-[58px] transition-all ${
                          isKPlus1
                            ? 'bg-amber-500/25 border-amber-400 text-amber-200 scale-105'
                            : isKnocked
                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                            : 'bg-slate-900 border-slate-800 text-slate-500'
                        }`}
                      >
                        <span className="font-bold">P({nVal})</span>
                        <span className="text-[10px]">
                          {isBase ? 'BASE' : isKPlus1 ? 'k+1' : isKnocked ? 'TRUE' : '...'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Algebraic Proof Substitution Box with Hint Highlight */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5 text-xs">
                {indPreset === 'gauss_sum' && (
                  <>
                    <div className="text-sky-400 font-mono font-semibold">
                      Claim P(n): 1 + 2 + ⋯ + n = n(n+1)/2
                    </div>
                    <div className="text-slate-300">
                      <strong>1. Base Case (n = 1):</strong> LHS = 1, RHS = 1(1+1)/2 = 1. ✓
                    </div>
                    <div
                      className={`p-2 rounded border ${
                        showHint
                          ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-200'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      <strong>2. Inductive Hypothesis P(k):</strong> Assume{' '}
                      <MathBlock
                        displayMode={false}
                        latex={`\\sum_{i=1}^{k} i = \\frac{k(k+1)}{2}`}
                      />{' '}
                      fork = {Math.min(7, dominoK)}.
                    </div>
                    <div className="text-slate-200 space-y-1">
                      <strong>3. Inductive Step P(k+1):</strong> Split off the new term (k+1) and
                      substitute the Inductive Hypothesis into the bracketed prefix:
                      <MathBlock
                        displayMode={true}
                        latex={`\\sum_{i=1}^{k+1} i = \\underbrace{\\left(\\sum_{i=1}^{k} i\\right)}_{\\text{Replace via } P(k)} + (k+1) = \\frac{k(k+1)}{2} + \\frac{2(k+1)}{2} = \\frac{(k+1)(k+2)}{2}`}
                      />
                    </div>
                  </>
                )}

                {indPreset === 'powers_of_2' && (
                  <>
                    <div className="text-sky-400 font-mono font-semibold">
                      Claim P(n): 2⁰ + 2¹ + ⋯ + 2ⁿ = 2ⁿ⁺¹ − 1 (Why n bits max out at 2ⁿ − 1!)
                    </div>
                    <div className="text-slate-300">
                      <strong>1. Base Case (n = 0):</strong> LHS = 2⁰ = 1, RHS = 2¹ − 1 = 1. ✓
                    </div>
                    <div
                      className={`p-2 rounded border ${
                        showHint
                          ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-200'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      <strong>2. Inductive Hypothesis P(k):</strong> Assume{' '}
                      <MathBlock
                        displayMode={false}
                        latex={`\\sum_{i=0}^{k} 2^i = 2^{k+1} - 1`}
                      />
                    </div>
                    <div className="text-slate-200">
                      <strong>3. Inductive Step P(k+1):</strong>
                      <MathBlock
                        displayMode={true}
                        latex={`\\sum_{i=0}^{k+1} 2^i = \\underbrace{(2^{k+1} - 1)}_{\\text{By } P(k)} + 2^{k+1} = 2 \\cdot 2^{k+1} - 1 = 2^{k+2} - 1`}
                      />
                    </div>
                  </>
                )}

                {indPreset === 'strong_stamps' && (
                  <>
                    <div className="text-sky-400 font-mono font-semibold">
                      Strong Induction: Every postage n ≥ 8¢ can be formed using 3¢ and 5¢ stamps
                    </div>
                    <div className="text-slate-300">
                      <strong>1. Three Base Cases (Step Size = 3):</strong> P(8) = 3+5 ✓, P(9) = 3+3+3 ✓, P(10) = 5+5 ✓.
                    </div>
                    <div
                      className={`p-2 rounded border ${
                        showHint
                          ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-200'
                          : 'bg-slate-900 border-slate-800 text-slate-300'
                      }`}
                    >
                      <strong>2. Strong Hypothesis:</strong> Assume P(8), P(9), ..., P(k) are ALL true for k ≥ 10.
                    </div>
                    <div className="text-slate-200">
                      <strong>3. Strong Step for k+1 = {Math.max(10, dominoK) + 1}¢:</strong> Look back 3 steps to{' '}
                      <code className="font-mono">(k+1) − 3 = {Math.max(10, dominoK) - 2}¢ ≥ 8¢</code>. By Strong Hypothesis,{' '}
                      <code className="font-mono">P({Math.max(10, dominoK) - 2})</code> is already solvable; just add one 3¢ stamp!
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Zone: Recursion Call-Tree & Simulated CPU Call Stack */}
          <div className="lg:col-span-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-amber-400" />
                  <span>B. Recursion Tree & Simulated Call Stack</span>
                </h4>
                <div className="flex flex-wrap gap-1 text-xs">
                  {(
                    [
                      { id: 'fib_naive', label: 'Fib(n) Naive O(2ⁿ)' },
                      { id: 'fib_memo', label: 'Fib(n) Memoized O(n)' },
                      { id: 'factorial', label: 'Factorial(n)' },
                      { id: 'hanoi', label: 'Tower of Hanoi(n)' },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setRecPreset(p.id)}
                      className={`px-2.5 py-1 rounded border font-medium ${
                        recPreset === p.id
                          ? 'bg-amber-500 text-slate-950 font-semibold border-amber-400'
                          : 'bg-slate-950 text-slate-300 border-slate-800'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Input n Slider & Telemetry Metrics */}
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums">
                <div className="flex items-center gap-2">
                  <span className="text-slate-300">Input n = {recN}</span>
                  <input
                    type="range"
                    min={2}
                    max={recPreset === 'hanoi' ? 4 : 5}
                    value={recPreset === 'hanoi' ? Math.min(4, recN) : recN}
                    onChange={(e) => setRecN(Number(e.target.value))}
                    className="w-24 accent-sky-400"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sky-400">
                    Stack Frames: <strong>{recursionSimulation.totalCalls}</strong>
                  </span>
                  <span className="text-amber-400">
                    Max Depth: <strong>{recursionSimulation.maxDepth}</strong>
                  </span>
                  <span className="text-rose-400">
                    Redundant Calls: <strong>{recursionSimulation.duplicateCount}</strong>
                  </span>
                </div>
              </div>

              {/* Interactive Call Tree / Stack Trace List */}
              <div className="max-h-[250px] overflow-y-auto rounded-lg bg-slate-950 border border-slate-800 p-3 space-y-1.5 font-mono text-xs">
                {recursionSimulation.nodes.map((node, idx) => {
                  const isCurrentStep = idx === stackStepIdx;
                  return (
                    <div
                      key={node.id}
                      onClick={() => setStackStepIdx(idx)}
                      style={{ marginLeft: `${(node.depth - 1) * 18}px` }}
                      className={`px-2.5 py-1.5 rounded border flex items-center justify-between cursor-pointer transition-colors ${
                        isCurrentStep
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                          : node.isDuplicate && showHint
                          ? 'bg-rose-950/35 border-rose-500/40 text-rose-300'
                          : 'bg-slate-900/80 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span>
                        [RSP Depth {node.depth}] {node.label}
                        {node.isDuplicate && showHint && (
                          <span className="ml-2 text-[10px] text-rose-400 font-sans">
                            (Overlapping Subproblem)
                          </span>
                        )}
                      </span>
                      <span className="text-emerald-400">→ {node.returnValue}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
              Compare <strong>Fib(5) Naive</strong> (15 calls, 9 redundant repeats) against{' '}
              <strong>Fib(5) Memoized</strong> (9 calls, O(n) lookup cache).
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: INTERACTIVE GRAPH, ADJACENCY MATRIX & BFS/DFS SANDBOX
         ==================================================================== */}
      {activeTab === 'graph-sandbox' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left Zone: Interactive SVG Graph Canvas & Traversal Animator */}
          <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between space-y-4">
            {/* Presets & Directed Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5 text-xs">
                {(
                  [
                    { id: 'fusion_dag', label: 'DaVinci Fusion Node DAG' },
                    { id: 'tree', label: 'Tree (|E| = |V|−1)' },
                    { id: 'cyclic', label: 'Cyclic Graph' },
                    { id: 'bipartite', label: 'Bipartite Graph' },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => loadGraphPreset(p.id)}
                    className={`px-2.5 py-1 rounded border font-medium ${
                      graphPreset === p.id
                        ? 'bg-sky-500 text-slate-950 font-semibold border-sky-400'
                        : 'bg-slate-950 text-slate-300 border-slate-800'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setIsDirected((d) => !d)}
                className="px-2.5 py-1 rounded bg-slate-950 border border-slate-700 text-xs font-mono text-amber-300"
              >
                Mode: {isDirected ? 'Directed (Digraph / DAG)' : 'Undirected Graph'}
              </button>
            </div>

            {/* Interactive SVG Graph Stage */}
            <div className="relative w-full bg-[#070b14] rounded-lg border border-slate-800 p-3 flex flex-col items-center">
              <div className="text-[11px] text-slate-400 mb-1">
                Click a source node (ringed in cyan), then click another node to add/remove edge{' '}
                <code className="font-mono">
                  ({selectedSourceNode} {isDirected ? '→' : '—'} v)
                </code>
                :
              </div>

              <svg viewBox="0 0 540 270" className="w-full max-w-[540px] h-auto">
                <defs>
                  <marker
                    id="graph-arrow"
                    viewBox="0 0 10 10"
                    refX="23"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
                  </marker>
                  <marker
                    id="graph-arrow-cycle"
                    viewBox="0 0 10 10"
                    refX="23"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
                  </marker>
                </defs>

                {/* Graph Edges */}
                {graphEdges.map((edge, idx) => {
                  const uNode = graphNodes[edge.u];
                  const vNode = graphNodes[edge.v];
                  if (!uNode || !vNode) return null;

                  const edgeKey = isDirected
                    ? `${edge.u}->${edge.v}`
                    : `${Math.min(edge.u, edge.v)}-${Math.max(edge.u, edge.v)}`;
                  const isCycleEdge = showHint && graphAnalysis.cycleEdges.has(edgeKey);

                  return (
                    <line
                      key={idx}
                      x1={uNode.x}
                      y1={uNode.y}
                      x2={vNode.x}
                      y2={vNode.y}
                      stroke={isCycleEdge ? '#f43f5e' : '#475569'}
                      strokeWidth={isCycleEdge ? '3' : '2.2'}
                      markerEnd={
                        isDirected
                          ? isCycleEdge
                            ? 'url(#graph-arrow-cycle)'
                            : 'url(#graph-arrow)'
                          : undefined
                      }
                    />
                  );
                })}

                {/* Graph Nodes */}
                {graphNodes.map((node) => {
                  const visitOrderIdx = visibleVisitedNodes.indexOf(node.id);
                  const isVisited = visitOrderIdx !== -1;
                  const isSelectedSource = selectedSourceNode === node.id;

                  return (
                    <g
                      key={node.id}
                      onClick={() => {
                        if (selectedSourceNode === node.id) return;
                        toggleGraphEdge(selectedSourceNode, node.id);
                        setSelectedSourceNode(node.id);
                      }}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="22"
                        fill={isVisited ? '#065f46' : '#0f172a'}
                        stroke={
                          isSelectedSource
                            ? '#38bdf8'
                            : isVisited
                            ? '#34d399'
                            : '#475569'
                        }
                        strokeWidth={isSelectedSource ? '3' : '2'}
                      />
                      <text
                        x={node.x}
                        y={node.y + 4}
                        textAnchor="middle"
                        fill="#f8fafc"
                        fontSize="12"
                        fontWeight="bold"
                        fontFamily="IBM Plex Mono"
                      >
                        v{node.id}
                      </text>
                      <text
                        x={node.x}
                        y={node.y + 35}
                        textAnchor="middle"
                        fill="#94a3b8"
                        fontSize="10"
                        fontFamily="IBM Plex Mono"
                      >
                        {node.label}
                      </text>
                      {isVisited && showHint && (
                        <text
                          x={node.x + 20}
                          y={node.y - 16}
                          fill="#f59e0b"
                          fontSize="11"
                          fontWeight="bold"
                          fontFamily="IBM Plex Mono"
                        >
                          #{visitOrderIdx + 1}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* BFS / DFS Step-by-Step Traversal Bar & Handshaking Lemma Readout */}
            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setTraversalMode('BFS');
                    setTraversalStep(graphNodes.length);
                  }}
                  className={`px-2.5 py-1 rounded border ${
                    traversalMode === 'BFS'
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-semibold'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  BFS (Queue)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTraversalMode('DFS');
                    setTraversalStep(graphNodes.length);
                  }}
                  className={`px-2.5 py-1 rounded border ${
                    traversalMode === 'DFS'
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-semibold'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  DFS (Stack)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setTraversalStep((s) => (s >= activeOrder.length ? 1 : s + 1))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                >
                  <StepForward className="w-3.5 h-3.5" />
                  <span>
                    Step ({traversalStep}/{activeOrder.length})
                  </span>
                </button>
              </div>

              <div className="text-emerald-400">
                Handshaking Lemma: ∑ deg(v) = <strong>{graphAnalysis.sumDegrees}</strong> = 2|E| (2 ×{' '}
                {graphEdges.length})
              </div>
            </div>
          </div>

          {/* Right Zone: Real-Time Synced Adjacency Matrix A_ij & Adjacency List */}
          <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/60 p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-3.5">
              {/* Cycle / DAG Status Badge */}
              <div
                className={`p-3 rounded-xl border text-xs font-mono flex items-center gap-2 ${
                  graphAnalysis.hasCycle
                    ? 'bg-rose-950/30 border-rose-500/50 text-rose-300'
                    : 'bg-emerald-950/25 border-emerald-500/50 text-emerald-300'
                }`}
              >
                {graphAnalysis.hasCycle ? (
                  <>
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      CYCLE DETECTED! (Invalid DaVinci Fusion DAG — Infinite Render Loop)
                    </span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      ACYCLIC GRAPH VERIFIED ({isDirected ? 'Valid Render DAG' : 'Forest / Tree'})
                    </span>
                  </>
                )}
              </div>

              {/* Synced Adjacency Matrix A_ij (Click cell to toggle edge!) */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-sky-400 font-mono">
                    Adjacency Matrix A (Click cell A[i][j] to toggle edge)
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-center font-mono text-xs tabular-nums border-collapse">
                    <thead>
                      <tr className="text-slate-400 border-b border-slate-800">
                        <th className="p-1.5">u \ v</th>
                        {graphNodes.map((n) => (
                          <th key={n.id} className="p-1.5">
                            v{n.id}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {graphAnalysis.matrix.map((row, uIdx) => (
                        <tr key={uIdx} className="border-b border-slate-900">
                          <td className="p-1.5 text-slate-400 font-semibold">v{uIdx}</td>
                          {row.map((val, vIdx) => (
                            <td key={vIdx} className="p-1">
                              <button
                                type="button"
                                disabled={uIdx === vIdx}
                                onClick={() => toggleGraphEdge(uIdx, vIdx)}
                                className={`w-7 h-7 rounded font-bold border transition-colors ${
                                  val === 1
                                    ? 'bg-sky-500/25 border-sky-400 text-sky-300'
                                    : 'bg-slate-900 border-slate-800 text-slate-600 hover:border-slate-700'
                                }`}
                              >
                                {val}
                              </button>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Synced Adjacency List & Traversal Trace */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs font-mono">
                <div className="text-amber-400 font-semibold">
                  Adjacency List (O(|V| + |E|) Memory)
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-slate-300">
                  {graphAnalysis.adjList.map((neighbors, uIdx) => (
                    <div
                      key={uIdx}
                      className="px-2 py-1 rounded bg-slate-900 border border-slate-800"
                    >
                      v{uIdx} → [{neighbors.map((v) => `v${v}`).join(', ')}]
                    </div>
                  ))}
                </div>
                <div className="pt-1.5 border-t border-slate-800 text-emerald-300">
                  {traversalMode} Order: {visibleVisitedNodes.map((v) => `v${v}`).join(' → ')}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
