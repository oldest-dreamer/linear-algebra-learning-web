import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  HelpCircle,
  Cpu,
  Grid,
  Layers,
  Zap,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface CacheMatrixLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type AssociativityMode = 'direct' | '2way' | '4way' | 'full';
type ReplacementPolicy = 'LRU' | 'FIFO';
type WritePolicy = 'write_back' | 'write_through';
type TracePresetId = 'sequential' | 'conflict_thrash' | 'capacity_overflow';
type MatrixTraversalMode = 'row_major' | 'col_major' | 'tiled_4x4';

interface TraceAccess {
  address: number;
  op: 'READ' | 'WRITE';
  label: string;
}

interface CacheLineState {
  valid: boolean;
  dirty: boolean;
  tag: number;
  baseAddress: number;
  lastUsedStep: number;
  loadedStep: number;
}

interface AccessLogEntry {
  step: number;
  address: number;
  op: 'READ' | 'WRITE';
  tag: number;
  setIndex: number;
  offset: number;
  outcome: 'HIT' | 'MISS (Compulsory)' | 'MISS (Conflict)' | 'MISS (Capacity)';
  evictedDirty: boolean;
  label: string;
}

const TRACE_PRESETS: Record<
  TracePresetId,
  { name: string; subtitle: string; accesses: TraceAccess[] }
> = {
  sequential: {
    name: '1. Sequential Array Walk (Spatial Locality)',
    subtitle: 'Stride +4B through contiguous floats: 1 cold miss fills a cache line, followed by spatial hits',
    accesses: [
      { address: 0x0100, op: 'READ', label: 'A[0] (Cold line load)' },
      { address: 0x0104, op: 'READ', label: 'A[1] (+4B spatial hit)' },
      { address: 0x0108, op: 'READ', label: 'A[2] (+8B spatial hit)' },
      { address: 0x010c, op: 'WRITE', label: 'A[3] (+12B spatial write hit)' },
      { address: 0x0110, op: 'READ', label: 'A[4] (+16B next block/offset)' },
      { address: 0x0114, op: 'READ', label: 'A[5] (+20B spatial hit)' },
      { address: 0x0118, op: 'READ', label: 'A[6] (+24B spatial hit)' },
      { address: 0x011c, op: 'WRITE', label: 'A[7] (+28B spatial write hit)' },
      { address: 0x0120, op: 'READ', label: 'A[8] (New cache block)' },
      { address: 0x0124, op: 'READ', label: 'A[9] (Spatial hit)' },
      { address: 0x0128, op: 'READ', label: 'A[10] (Spatial hit)' },
      { address: 0x012c, op: 'READ', label: 'A[11] (Spatial hit)' },
    ],
  },
  conflict_thrash: {
    name: '2. Direct-Mapped Conflict Thrashing (Power-of-2 Stride)',
    subtitle: 'Alternating 0x0000 and 0x0100 map to Set 0 in Direct-Mapped (0% hits after cold). Switch to 2-Way to fix!',
    accesses: [
      { address: 0x0000, op: 'READ', label: 'Row0[0] -> Set 0' },
      { address: 0x0100, op: 'WRITE', label: 'Row1[0] (+256B) -> Set 0 collision!' },
      { address: 0x0004, op: 'READ', label: 'Row0[1] -> Set 0 conflict miss!' },
      { address: 0x0104, op: 'WRITE', label: 'Row1[1] -> Set 0 conflict miss!' },
      { address: 0x0008, op: 'READ', label: 'Row0[2] -> Set 0 conflict miss!' },
      { address: 0x0108, op: 'WRITE', label: 'Row1[2] -> Set 0 conflict miss!' },
      { address: 0x000c, op: 'READ', label: 'Row0[3] -> Set 0 conflict miss!' },
      { address: 0x010c, op: 'WRITE', label: 'Row1[3] -> Set 0 conflict miss!' },
      { address: 0x0000, op: 'READ', label: 'Row0[0] repeat -> Set 0' },
      { address: 0x0100, op: 'READ', label: 'Row1[0] repeat -> Set 0' },
    ],
  },
  capacity_overflow: {
    name: '3. Capacity Overflow Loop (Working Set > Cache Size)',
    subtitle: 'Loops over 10 distinct 32B blocks (320B working set) on a smaller cache, triggering Capacity Misses',
    accesses: [
      { address: 0x0000, op: 'READ', label: 'Block 0 (0x0000)' },
      { address: 0x0020, op: 'READ', label: 'Block 1 (0x0020)' },
      { address: 0x0040, op: 'READ', label: 'Block 2 (0x0040)' },
      { address: 0x0060, op: 'READ', label: 'Block 3 (0x0060)' },
      { address: 0x0080, op: 'READ', label: 'Block 4 (0x0080)' },
      { address: 0x00a0, op: 'READ', label: 'Block 5 (0x00A0)' },
      { address: 0x0000, op: 'READ', label: 'Re-read Block 0 (Evicted if Cap <= 128B)' },
      { address: 0x0020, op: 'READ', label: 'Re-read Block 1' },
      { address: 0x0040, op: 'READ', label: 'Re-read Block 2' },
      { address: 0x0060, op: 'READ', label: 'Re-read Block 3' },
    ],
  },
};

export const CacheMatrixLab: React.FC<CacheMatrixLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<'splitter' | 'matrix'>('splitter');
  const [showHints, setShowHints] = useState<boolean>(false);

  // Tab 1: Cache Configuration State
  const [cacheCapacity, setCacheCapacity] = useState<64 | 128 | 256>(128);
  const [blockSize, setBlockSize] = useState<16 | 32 | 64>(32);
  const [assocMode, setAssocMode] = useState<AssociativityMode>('direct');
  const [replacementPolicy, setReplacementPolicy] = useState<ReplacementPolicy>('LRU');
  const [writePolicy, setWritePolicy] = useState<WritePolicy>('write_back');
  const [presetId, setPresetId] = useState<TracePresetId>('conflict_thrash');
  const [stepCount, setStepCount] = useState<number>(6);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);

  // Tab 2: Matrix Traversal Canvas State
  const [traversalMode, setTraversalMode] = useState<MatrixTraversalMode>('row_major');
  const [matrixStep, setMatrixStep] = useState<number>(20);
  const [isMatrixPlaying, setIsMatrixPlaying] = useState<boolean>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHints(externalHintToggle);
    }
  }, [externalHintToggle]);

  // Compute cache geometry
  const totalBlocks = Math.max(1, Math.floor(cacheCapacity / blockSize));
  const ways = useMemo(() => {
    if (assocMode === 'direct') return 1;
    if (assocMode === '2way') return Math.min(2, totalBlocks);
    if (assocMode === '4way') return Math.min(4, totalBlocks);
    return totalBlocks; // full associative
  }, [assocMode, totalBlocks]);

  const numSets = Math.max(1, Math.floor(totalBlocks / ways));
  const offsetBits = Math.round(Math.log2(blockSize));
  const indexBits = Math.round(Math.log2(numSets));
  const addrWidth = 16; // 16-bit display bar (with 32-bit hex label)
  const tagBits = addrWidth - indexBits - offsetBits;

  const activeTrace = TRACE_PRESETS[presetId].accesses;

  // Deterministic simulation up to `stepCount`
  const simResult = useMemo(() => {
    const sets: CacheLineState[][] = Array.from({ length: numSets }, () =>
      Array.from({ length: ways }, () => ({
        valid: false,
        dirty: false,
        tag: 0,
        baseAddress: 0,
        lastUsedStep: -1,
        loadedStep: -1,
      }))
    );

    // Also maintain an idealized Fully-Associative LRU shadow set of size `totalBlocks`
    // so we can accurately distinguish Conflict misses vs. Capacity misses (the 3Cs)!
    const seenBlocks = new Set<number>();
    const fullAssocLru: number[] = [];

    const logs: AccessLogEntry[] = [];
    let hits = 0;
    let compulsoryMisses = 0;
    let conflictMisses = 0;
    let capacityMisses = 0;
    let dirtyWriteBacks = 0;
    let writeThroughTraffic = 0;

    const limit = Math.min(stepCount, activeTrace.length);

    for (let s = 0; s < limit; s++) {
      const item = activeTrace[s];
      const blockNumber = Math.floor(item.address / blockSize);
      const baseAddress = blockNumber * blockSize;
      const offset = item.address % blockSize;
      const setIndex = numSets > 1 ? blockNumber % numSets : 0;
      const tag = Math.floor(blockNumber / numSets);

      // Update shadow fully-associative LRU for 3Cs classification
      const wasEverSeen = seenBlocks.has(blockNumber);
      const isInFullAssoc = fullAssocLru.includes(blockNumber);
      if (isInFullAssoc) {
        const idx = fullAssocLru.indexOf(blockNumber);
        fullAssocLru.splice(idx, 1);
        fullAssocLru.push(blockNumber);
      } else {
        if (fullAssocLru.length >= totalBlocks) {
          fullAssocLru.shift();
        }
        fullAssocLru.push(blockNumber);
      }
      seenBlocks.add(blockNumber);

      const targetSet = sets[setIndex];
      const hitWayIdx = targetSet.findIndex((line) => line.valid && line.tag === tag);

      if (hitWayIdx !== -1) {
        hits++;
        targetSet[hitWayIdx].lastUsedStep = s;
        if (item.op === 'WRITE') {
          if (writePolicy === 'write_back') {
            targetSet[hitWayIdx].dirty = true;
          } else {
            writeThroughTraffic++;
          }
        }
        logs.push({
          step: s + 1,
          address: item.address,
          op: item.op,
          tag,
          setIndex,
          offset,
          outcome: 'HIT',
          evictedDirty: false,
          label: item.label,
        });
      } else {
        // Determine 3Cs miss reason
        let outcome: AccessLogEntry['outcome'] = 'MISS (Compulsory)';
        if (!wasEverSeen) {
          compulsoryMisses++;
          outcome = 'MISS (Compulsory)';
        } else if (isInFullAssoc) {
          conflictMisses++;
          outcome = 'MISS (Conflict)';
        } else {
          capacityMisses++;
          outcome = 'MISS (Capacity)';
        }

        // Choose victim way inside targetSet
        let victimWay = targetSet.findIndex((line) => !line.valid);
        if (victimWay === -1) {
          victimWay = 0;
          for (let w = 1; w < targetSet.length; w++) {
            const metricW =
              replacementPolicy === 'LRU'
                ? targetSet[w].lastUsedStep
                : targetSet[w].loadedStep;
            const metricBest =
              replacementPolicy === 'LRU'
                ? targetSet[victimWay].lastUsedStep
                : targetSet[victimWay].loadedStep;
            if (metricW < metricBest) {
              victimWay = w;
            }
          }
        }

        const evictedDirty = targetSet[victimWay].valid && targetSet[victimWay].dirty;
        if (evictedDirty && writePolicy === 'write_back') {
          dirtyWriteBacks++;
        }
        if (item.op === 'WRITE' && writePolicy === 'write_through') {
          writeThroughTraffic++;
        }

        targetSet[victimWay] = {
          valid: true,
          dirty: item.op === 'WRITE' && writePolicy === 'write_back',
          tag,
          baseAddress,
          lastUsedStep: s,
          loadedStep: s,
        };

        logs.push({
          step: s + 1,
          address: item.address,
          op: item.op,
          tag,
          setIndex,
          offset,
          outcome,
          evictedDirty,
          label: item.label,
        });
      }
    }

    const totalAccesses = limit;
    const totalMisses = compulsoryMisses + conflictMisses + capacityMisses;
    const hitRate = totalAccesses > 0 ? (hits / totalAccesses) * 100 : 0;
    const missRate = totalAccesses > 0 ? totalMisses / totalAccesses : 0;
    const l1HitCycles = 1;
    const missPenaltyCycles = 50; // L2/DRAM penalty in cycles
    const amat = l1HitCycles + missRate * missPenaltyCycles;

    return {
      sets,
      logs,
      hits,
      compulsoryMisses,
      conflictMisses,
      capacityMisses,
      dirtyWriteBacks,
      writeThroughTraffic,
      hitRate,
      amat,
    };
  }, [
    numSets,
    ways,
    totalBlocks,
    blockSize,
    replacementPolicy,
    writePolicy,
    stepCount,
    activeTrace,
  ]);

  // Auto-play timer for Tab 1
  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setStepCount((prev) => {
        if (prev >= activeTrace.length) {
          setIsAutoPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 650);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, activeTrace.length]);

  // Tab 2: 8x8 Matrix Traversal Sequence (64 elements, 4 elements per cache line = 16 cache lines total; L1 holds 4 lines)
  const matrixOrder = useMemo(() => {
    const seq: { row: number; col: number; flatIdx: number; lineId: number }[] = [];
    if (traversalMode === 'row_major') {
      for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
          const flatIdx = i * 8 + j;
          seq.push({ row: i, col: j, flatIdx, lineId: Math.floor(flatIdx / 4) });
        }
      }
    } else if (traversalMode === 'col_major') {
      for (let j = 0; j < 8; j++) {
        for (let i = 0; i < 8; i++) {
          const flatIdx = i * 8 + j;
          seq.push({ row: i, col: j, flatIdx, lineId: Math.floor(flatIdx / 4) });
        }
      }
    } else {
      // 4x4 Cache-Blocked Tiling (processes 4x4 sub-blocks cleanly)
      for (let bi = 0; bi < 8; bi += 4) {
        for (let bj = 0; bj < 8; bj += 4) {
          for (let i = bi; i < bi + 4; i++) {
            for (let j = bj; j < bj + 4; j++) {
              const flatIdx = i * 8 + j;
              seq.push({ row: i, col: j, flatIdx, lineId: Math.floor(flatIdx / 4) });
            }
          }
        }
      }
    }
    return seq;
  }, [traversalMode]);

  // Simulate 4-line LRU Cache for the 8x8 Matrix Traversal up to `matrixStep`
  const matrixSim = useMemo(() => {
    const lruLines: number[] = []; // max 4 cache lines (each holds 4 consecutive row-major elements)
    let hits = 0;
    let misses = 0;
    const cellStatus: Record<number, 'HIT' | 'MISS'> = {};

    const limit = Math.min(matrixStep, 64);
    for (let s = 0; s < limit; s++) {
      const item = matrixOrder[s];
      const existingIdx = lruLines.indexOf(item.lineId);
      if (existingIdx !== -1) {
        hits++;
        cellStatus[item.flatIdx] = 'HIT';
        lruLines.splice(existingIdx, 1);
        lruLines.push(item.lineId);
      } else {
        misses++;
        cellStatus[item.flatIdx] = 'MISS';
        if (lruLines.length >= 4) {
          lruLines.shift();
        }
        lruLines.push(item.lineId);
      }
    }

    const total = Math.max(1, limit);
    const hitRate = (hits / total) * 100;
    // In Column-Major, jumping by +8 floats uses only 1 float (4B) out of 4 floats (16B) before eviction = 12B wasted per miss
    const bytesWastedPerMiss = traversalMode === 'col_major' ? 12 : 0;
    const totalCycles = hits * 1 + misses * 20;
    const colMajorCyclesForSameSteps = limit * 20; // column major misses every step
    const speedupVsColMajor = totalCycles > 0 ? colMajorCyclesForSameSteps / totalCycles : 1;

    return {
      lruLines,
      hits,
      misses,
      hitRate,
      bytesWastedPerMiss,
      speedupVsColMajor,
      cellStatus,
      currentCell: limit > 0 ? matrixOrder[limit - 1] : null,
    };
  }, [matrixOrder, matrixStep, traversalMode]);

  // Auto-play timer for Tab 2 Matrix Canvas
  useEffect(() => {
    if (!isMatrixPlaying) return;
    const timer = window.setInterval(() => {
      setMatrixStep((prev) => {
        if (prev >= 64) {
          setIsMatrixPlaying(false);
          return 64;
        }
        return prev + 1;
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [isMatrixPlaying]);

  // Report state summary to AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'splitter') {
      onStateChange(
        `CacheLab[Tab1]: Cap=${cacheCapacity}B, Block=${blockSize}B, Assoc=${assocMode} (${ways}-way, ${numSets} sets), Bits=[Tag:${tagBits}|Idx:${indexBits}|Off:${offsetBits}], Preset=${presetId}, HitRate=${simResult.hitRate.toFixed(1)}%, AMAT=${simResult.amat.toFixed(2)} cyc, 3Cs(Cold=${simResult.compulsoryMisses},Conflict=${simResult.conflictMisses},Cap=${simResult.capacityMisses})`
      );
    } else {
      onStateChange(
        `CacheLab[Tab2 Matrix]: Mode=${traversalMode}, Step=${matrixStep}/64, Hits=${matrixSim.hits}, Misses=${matrixSim.misses}, HitRate=${matrixSim.hitRate.toFixed(1)}%, Speedup=${matrixSim.speedupVsColMajor.toFixed(1)}x`
      );
    }
  }, [
    activeTab,
    cacheCapacity,
    blockSize,
    assocMode,
    ways,
    numSets,
    tagBits,
    indexBits,
    offsetBits,
    presetId,
    simResult,
    traversalMode,
    matrixStep,
    matrixSim,
    onStateChange,
  ]);

  // Draw Tab 2 HTML5 Canvas (2D 8x8 Matrix Grid + 1D Flat RAM Strip with Cache Line Buckets)
  useEffect(() => {
    if (activeTab !== 'matrix') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = 760;
    const height = 430;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Clear background
    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, width, height);

    // Left panel: 8x8 2D Logical Matrix Grid
    const gridX = 28;
    const gridY = 44;
    const cellSize = 31;

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('2D LOGICAL MATRIX M[i][j] (8×8 floats)', gridX, 26);

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const flatIdx = r * 8 + c;
        const lineId = Math.floor(flatIdx / 4);
        const x = gridX + c * (cellSize + 3);
        const y = gridY + r * (cellSize + 3);

        const status = matrixSim.cellStatus[flatIdx];
        const isCurrent = matrixSim.currentCell?.flatIdx === flatIdx;
        const isLineCached = matrixSim.lruLines.includes(lineId);

        if (status === 'HIT') {
          ctx.fillStyle = 'rgba(16, 185, 129, 0.28)';
        } else if (status === 'MISS') {
          ctx.fillStyle = 'rgba(244, 63, 94, 0.28)';
        } else if (isLineCached) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        } else {
          ctx.fillStyle = '#0f172a';
        }
        ctx.fillRect(x, y, cellSize, cellSize);

        // Border
        if (isCurrent) {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2.5;
        } else if (isLineCached) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.4;
        } else {
          ctx.strokeStyle = '#1e293b';
          ctx.lineWidth = 1;
        }
        ctx.strokeRect(x, y, cellSize, cellSize);

        // Element label
        ctx.fillStyle = status ? '#f8fafc' : '#64748b';
        ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(`${r},${c}`, x + 6, y + 14);
        ctx.fillStyle = status === 'HIT' ? '#34d399' : status === 'MISS' ? '#fb7185' : '#475569';
        ctx.font = 'bold 9px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(status ? status : `L${lineId}`, x + 5, y + 26);
      }
    }

    // Draw 4x4 Tiling Quadrant Divider Overlay if Tiled Mode or Hints Active
    if (traversalMode === 'tiled_4x4' || showHints) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      const midX = gridX + 4 * (cellSize + 3) - 1.5;
      const midY = gridY + 4 * (cellSize + 3) - 1.5;
      const fullSpan = 8 * (cellSize + 3) - 3;
      ctx.beginPath();
      ctx.moveTo(midX, gridY);
      ctx.lineTo(midX, gridY + fullSpan);
      ctx.moveTo(gridX, midY);
      ctx.lineTo(gridX + fullSpan, midY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Right panel: 1D Physical Row-Major RAM Layout (16 Cache Lines of 4 floats each)
    const ramX = 330;
    const ramY = 44;
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('1D PHYSICAL ROW-MAJOR RAM (16 Cache Lines × 4 Floats)', ramX, 26);

    for (let lineId = 0; lineId < 16; lineId++) {
      const colBlock = lineId % 2;
      const rowBlock = Math.floor(lineId / 2);
      const bx = ramX + colBlock * 206;
      const by = ramY + rowBlock * 34;
      const isCached = matrixSim.lruLines.includes(lineId);

      // Cache line container box
      ctx.fillStyle = isCached ? 'rgba(14, 165, 233, 0.14)' : '#090d16';
      ctx.fillRect(bx, by, 196, 28);
      ctx.strokeStyle = isCached ? '#38bdf8' : showHints ? '#475569' : '#1e293b';
      ctx.lineWidth = isCached ? 1.8 : 1;
      ctx.strokeRect(bx, by, 196, 28);

      // Line tag label
      ctx.fillStyle = isCached ? '#38bdf8' : '#64748b';
      ctx.font = 'bold 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(`L${lineId.toString().padStart(2, '0')}`, bx + 5, by + 18);

      // 4 elements inside cache line
      for (let off = 0; off < 4; off++) {
        const flatIdx = lineId * 4 + off;
        const ex = bx + 36 + off * 38;
        const ey = by + 4;
        const st = matrixSim.cellStatus[flatIdx];
        const isCurr = matrixSim.currentCell?.flatIdx === flatIdx;

        ctx.fillStyle =
          st === 'HIT'
            ? 'rgba(16, 185, 129, 0.35)'
            : st === 'MISS'
            ? 'rgba(244, 63, 94, 0.35)'
            : '#1e293b';
        ctx.fillRect(ex, ey, 34, 20);

        if (isCurr) {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2;
          ctx.strokeRect(ex, ey, 34, 20);
        }

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '9px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(`#${flatIdx}`, ex + 5, ey + 13);
      }
    }

    // Bottom status bar on canvas: Active L1 Cache Lines (4-Line Capacity)
    const barY = 334;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(28, barY, 704, 82);
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.strokeRect(28, barY, 704, 82);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      `ACTIVE L1 CACHE WINDOW (Holds 4 Cache Lines = 16 Floats): [${matrixSim.lruLines
        .map((l) => `Line L${l.toString().padStart(2, '0')}`)
        .join(' | ') || 'EMPTY'}]`,
      42,
      barY + 22
    );

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
    if (traversalMode === 'row_major') {
      ctx.fillText(
        'Row-Major (Stride 1): Every 1 cold miss brings 3 adjacent neighbors into L1 -> 75.0% Hit Rate (0 bytes wasted).',
        42,
        barY + 46
      );
    } else if (traversalMode === 'col_major') {
      ctx.fillText(
        'Column-Major (Stride 8): Jumps +32B across rows! Lines get evicted before neighbors are read -> 0.0% Hit Rate!',
        42,
        barY + 46
      );
    } else {
      ctx.fillText(
        '4×4 Tiled Sub-Blocks: Keeps 4 rows of a 4×4 tile resident inside L1 simultaneously -> 75.0% Hit Rate + reusable for B[k][j]!',
        42,
        barY + 46
      );
    }

    if (showHints) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(
        'HINT: In C/C++, M[i][j] is stored at base + (i*8 + j)*4. Always make the innermost loop index match the rightmost bracket [j]!',
        42,
        barY + 68
      );
    }
  }, [activeTab, matrixSim, traversalMode, showHints]);

  // Currently inspected access in Tab 1
  const currentLog =
    simResult.logs.length > 0
      ? simResult.logs[simResult.logs.length - 1]
      : {
          step: 0,
          address: activeTrace[0].address,
          op: activeTrace[0].op,
          tag: 0,
          setIndex: 0,
          offset: 0,
          outcome: 'MISS (Compulsory)' as const,
          evictedDirty: false,
          label: activeTrace[0].label,
        };

  const binary16 = currentLog.address.toString(2).padStart(addrWidth, '0');
  const tagBitStr = binary16.slice(0, tagBits);
  const indexBitStr = indexBits > 0 ? binary16.slice(tagBits, tagBits + indexBits) : '';
  const offsetBitStr = binary16.slice(tagBits + indexBits);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Header & Top Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
            <Cpu className="w-4 h-4" />
            <span>INTERACTIVE HARDWARE LAB · CH. 29 MEMORY HIERARCHY & MATRIX LOCALITY</span>
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            CPU Cache Address Splitter, 3Cs Miss Analyzer & Row-Major Matrix Tiling Lab
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-900 p-1 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('splitter')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                activeTab === 'splitter'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tab 1: [Tag | Index | Offset] & 3Cs Cache Sim
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('matrix')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                activeTab === 'matrix'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tab 2: Row-Major vs. Column-Major & Tiling
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowHints((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
              showHints
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>{showHints ? 'Hide Formulas & Hints' : 'Hint Overlay'}</span>
          </button>
        </div>
      </div>

      {/* ====================================================================
          TAB 1: CACHE ADDRESS SPLITTER & 3Cs HIT/MISS SIMULATOR
         ==================================================================== */}
      {activeTab === 'splitter' && (
        <div className="space-y-5">
          {/* Cache Parameter Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <label className="text-[11px] font-mono text-slate-400 block">
                CACHE CAPACITY (C)
              </label>
              <div className="grid grid-cols-3 gap-1">
                {([64, 128, 256] as const).map((cap) => (
                  <button
                    key={cap}
                    type="button"
                    onClick={() => setCacheCapacity(cap)}
                    className={`py-1 rounded text-xs font-mono font-semibold border ${
                      cacheCapacity === cap
                        ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cap}B
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <label className="text-[11px] font-mono text-slate-400 block">
                BLOCK / LINE SIZE (B)
              </label>
              <div className="grid grid-cols-3 gap-1">
                {([16, 32, 64] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setBlockSize(b)}
                    className={`py-1 rounded text-xs font-mono font-semibold border ${
                      blockSize === b
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {b}B
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <label className="text-[11px] font-mono text-slate-400 block">
                ASSOCIATIVITY (N-WAY)
              </label>
              <div className="grid grid-cols-2 gap-1">
                {(
                  [
                    { id: 'direct', label: '1-Way (Direct)' },
                    { id: '2way', label: '2-Way Set' },
                    { id: '4way', label: '4-Way Set' },
                    { id: 'full', label: 'Fully Assoc' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setAssocMode(m.id)}
                    className={`py-1 px-1.5 rounded text-[11px] font-mono font-semibold border ${
                      assocMode === m.id
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <label className="text-[11px] font-mono text-slate-400 block">
                REPLACEMENT POLICY
              </label>
              <div className="grid grid-cols-2 gap-1">
                {(['LRU', 'FIFO'] as const).map((pol) => (
                  <button
                    key={pol}
                    type="button"
                    onClick={() => setReplacementPolicy(pol)}
                    className={`py-1 rounded text-xs font-mono font-semibold border ${
                      replacementPolicy === pol
                        ? 'bg-purple-500/20 border-purple-400 text-purple-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {pol}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <label className="text-[11px] font-mono text-slate-400 block">
                WRITE POLICY
              </label>
              <div className="grid grid-cols-2 gap-1">
                <button
                  type="button"
                  onClick={() => setWritePolicy('write_back')}
                  className={`py-1 px-1 rounded text-[11px] font-mono font-semibold border ${
                    writePolicy === 'write_back'
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Write-Back
                </button>
                <button
                  type="button"
                  onClick={() => setWritePolicy('write_through')}
                  className={`py-1 px-1 rounded text-[11px] font-mono font-semibold border ${
                    writePolicy === 'write_through'
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Write-Thru
                </button>
              </div>
            </div>
          </div>

          {/* Live 16-Bit/32-Bit Binary Address Splitter Bar */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-mono text-slate-300">
                ACTIVE MEMORY ADDRESS:{' '}
                <span className="text-sky-400 font-bold">
                  0x{currentLog.address.toString(16).toUpperCase().padStart(4, '0')}
                </span>{' '}
                ({currentLog.op}) · <span className="text-slate-400">{currentLog.label}</span>
              </div>
              <div className="text-xs font-mono text-slate-400">
                {totalBlocks} Total Lines = {numSets} Set(s) × {ways} Way(s)
              </div>
            </div>

            <div className="grid grid-cols-12 gap-2 font-mono text-xs">
              {/* Tag Field */}
              <div className="col-span-6 p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/40 space-y-1">
                <div className="flex items-center justify-between text-[11px] text-rose-300">
                  <span className="font-semibold">TAG ({tagBits} bits)</span>
                  <span>Tag = 0x{currentLog.tag.toString(16).toUpperCase()}</span>
                </div>
                <div className="text-sm font-bold tracking-widest text-rose-200 break-all">
                  {tagBitStr}
                </div>
              </div>

              {/* Set Index Field */}
              <div className="col-span-3 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/40 space-y-1">
                <div className="flex items-center justify-between text-[11px] text-amber-300">
                  <span className="font-semibold">SET INDEX ({indexBits}b)</span>
                  <span>Set #{currentLog.setIndex}</span>
                </div>
                <div className="text-sm font-bold tracking-widest text-amber-200">
                  {indexBits > 0 ? indexBitStr : '(None: Full Assoc)'}
                </div>
              </div>

              {/* Block Offset Field */}
              <div className="col-span-3 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/40 space-y-1">
                <div className="flex items-center justify-between text-[11px] text-emerald-300">
                  <span className="font-semibold">OFFSET ({offsetBits}b)</span>
                  <span>+{currentLog.offset}B</span>
                </div>
                <div className="text-sm font-bold tracking-widest text-emerald-200">
                  {offsetBitStr}
                </div>
              </div>
            </div>

            {showHints && (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-amber-200">
                <div>
                  <div className="font-mono font-semibold text-amber-300 mb-1">
                    ADDRESS BIT-SPLIT FORMULAS (16-Bit Address Space):
                  </div>
                  <MathBlock
                    latex={`\\text{Offset} = \\log_2(${blockSize}) = ${offsetBits}\\text{ bits}, \\quad \\text{Index} = \\log_2(${numSets}) = ${indexBits}\\text{ bits}, \\quad \\text{Tag} = 16 - ${indexBits} - ${offsetBits} = ${tagBits}\\text{ bits}`}
                  />
                </div>
                <div>
                  <div className="font-mono font-semibold text-amber-300 mb-1">
                    AVERAGE MEMORY ACCESS TIME (AMAT):
                  </div>
                  <MathBlock
                    latex={`\\text{AMAT} = t_{\\text{hit}} + \\text{MR}_{L1} \\times t_{\\text{penalty}} = 1 + ${(
                      1 -
                      simResult.hitRate / 100
                    ).toFixed(2)} \\times 50 = ${simResult.amat.toFixed(2)}\\text{ cycles}`}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Preset Selector & Trace Stepper Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(TRACE_PRESETS) as TracePresetId[]).map((pid) => (
                <button
                  key={pid}
                  type="button"
                  onClick={() => {
                    setIsAutoPlaying(false);
                    setPresetId(pid);
                    setStepCount(TRACE_PRESETS[pid].accesses.length);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors border ${
                    presetId === pid
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {TRACE_PRESETS[pid].name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsAutoPlaying(false);
                  setStepCount(1);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-mono"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAutoPlaying(false);
                  setStepCount((prev) => (prev < activeTrace.length ? prev + 1 : 1));
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-sky-300 border border-slate-800 text-xs font-mono font-semibold"
              >
                <StepForward className="w-3.5 h-3.5" />
                <span>
                  Step ({stepCount}/{activeTrace.length})
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (stepCount >= activeTrace.length) setStepCount(1);
                  setIsAutoPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-mono font-semibold"
              >
                {isAutoPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Auto-Play</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Live Metrics Row: Hit Rate, 3Cs Breakdown, AMAT */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">CACHE HIT RATE</div>
              <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5">
                {simResult.hitRate.toFixed(1)}% ({simResult.hits}/{stepCount})
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {presetId === 'conflict_thrash' && assocMode === 'direct'
                  ? 'Thrashing in Set 0! Switch to 2-Way ->'
                  : 'Spatial & temporal hits in SRAM'}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">
                3Cs MISS BREAKDOWN
              </div>
              <div className="flex items-center gap-3 text-xs font-mono mt-1">
                <span className="text-sky-300">Cold: {simResult.compulsoryMisses}</span>
                <span className="text-rose-400 font-bold">
                  Conflict: {simResult.conflictMisses}
                </span>
                <span className="text-amber-300">Cap: {simResult.capacityMisses}</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                Associativity eliminates Conflict misses
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">
                LIVE AMAT (1c Hit / 50c Miss)
              </div>
              <div className="text-xl font-bold font-mono text-sky-400 mt-0.5">
                {simResult.amat.toFixed(2)} cycles
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                AMAT = HitTime + MissRate × Penalty
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">
                DRAM WRITE TRAFFIC
              </div>
              <div className="text-xl font-bold font-mono text-amber-300 mt-0.5">
                {writePolicy === 'write_back'
                  ? `${simResult.dirtyWriteBacks} Dirty Evicts`
                  : `${simResult.writeThroughTraffic} Write-Thrus`}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {writePolicy === 'write_back'
                  ? 'Dirty bit coalesces repeated writes'
                  : 'Every store stalls on DRAM bus'}
              </div>
            </div>
          </div>

          {/* Side-by-Side: Cache Set/Way State Table & Access Trace Log */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Cache Set/Way Table */}
            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-mono font-semibold text-slate-200 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-sky-400" />
                  <span>
                    LIVE CACHE DIRECTORY ({numSets} Set{numSets > 1 ? 's' : ''} × {ways} Way
                    {ways > 1 ? 's' : ''})
                  </span>
                </h4>
                <span className="text-[11px] font-mono text-slate-400">
                  Block Size = {blockSize} Bytes
                </span>
              </div>

              <div className="overflow-x-auto max-h-72">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                      <th className="py-1.5 px-2">Set</th>
                      <th className="py-1.5 px-2">Way</th>
                      <th className="py-1.5 px-2">V</th>
                      <th className="py-1.5 px-2">D</th>
                      <th className="py-1.5 px-2">Tag</th>
                      <th className="py-1.5 px-2">Cached Block Range</th>
                      <th className="py-1.5 px-2">LRU Step</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {simResult.sets.map((wayList, sIdx) =>
                      wayList.map((line, wIdx) => {
                        const isActiveSet = currentLog.setIndex === sIdx;
                        return (
                          <tr
                            key={`${sIdx}-${wIdx}`}
                            className={`${
                              isActiveSet ? 'bg-sky-500/10' : 'bg-slate-950/40'
                            }`}
                          >
                            <td className="py-1.5 px-2 font-semibold text-amber-300">
                              Set {sIdx}
                            </td>
                            <td className="py-1.5 px-2 text-slate-400">Way {wIdx}</td>
                            <td className="py-1.5 px-2">
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] ${
                                  line.valid
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-slate-800 text-slate-500'
                                }`}
                              >
                                {line.valid ? '1' : '0'}
                              </span>
                            </td>
                            <td className="py-1.5 px-2">
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] ${
                                  line.dirty
                                    ? 'bg-amber-500/20 text-amber-300 font-bold'
                                    : 'bg-slate-800 text-slate-500'
                                }`}
                              >
                                {line.dirty ? '1' : '0'}
                              </span>
                            </td>
                            <td className="py-1.5 px-2 text-rose-300">
                              {line.valid
                                ? `0x${line.tag.toString(16).toUpperCase().padStart(2, '0')}`
                                : '—'}
                            </td>
                            <td className="py-1.5 px-2 text-slate-200">
                              {line.valid
                                ? `0x${line.baseAddress
                                    .toString(16)
                                    .toUpperCase()
                                    .padStart(4, '0')}..0x${(
                                    line.baseAddress +
                                    blockSize -
                                    1
                                  )
                                    .toString(16)
                                    .toUpperCase()
                                    .padStart(4, '0')}`
                                : 'Empty Slot'}
                            </td>
                            <td className="py-1.5 px-2 text-slate-400">
                              {line.valid ? `#${line.lastUsedStep + 1}` : '—'}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Access Trace History */}
            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <h4 className="text-xs font-mono font-semibold text-slate-200">
                MEMORY TRACE EXECUTION LOG ({simResult.logs.length}/{activeTrace.length})
              </h4>
              <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                {simResult.logs.map((entry) => {
                  const isHit = entry.outcome === 'HIT';
                  return (
                    <div
                      key={entry.step}
                      className={`p-2 rounded-lg border text-xs font-mono flex items-center justify-between gap-2 ${
                        isHit
                          ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                          : 'bg-rose-950/30 border-rose-500/30 text-rose-200'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {isHit ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        )}
                        <div>
                          <div>
                            <span className="text-slate-400">#{entry.step}</span>{' '}
                            <span className="font-bold">
                              0x{entry.address.toString(16).toUpperCase().padStart(4, '0')}
                            </span>{' '}
                            <span className="text-[10px] text-slate-300">
                              [Set {entry.setIndex}, Off +{entry.offset}]
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400">{entry.label}</div>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                          isHit
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {entry.outcome}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: ROW-MAJOR VS. COLUMN-MAJOR & CACHE-BLOCKED TILING CANVAS
         ==================================================================== */}
      {activeTab === 'matrix' && (
        <div className="space-y-4">
          {/* Traversal Mode Selector & Playback Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsMatrixPlaying(false);
                  setTraversalMode('row_major');
                  setMatrixStep(24);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                  traversalMode === 'row_major'
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-semibold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                1. Row-Major (i → j, Stride 1)
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMatrixPlaying(false);
                  setTraversalMode('col_major');
                  setMatrixStep(24);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                  traversalMode === 'col_major'
                    ? 'bg-rose-500/20 border-rose-400 text-rose-300 font-semibold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                2. Column-Major (j → i, Stride 8)
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMatrixPlaying(false);
                  setTraversalMode('tiled_4x4');
                  setMatrixStep(24);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                  traversalMode === 'tiled_4x4'
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-semibold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                3. Cache-Blocked Tiling (4×4 Sub-Blocks)
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsMatrixPlaying(false);
                  setMatrixStep(1);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-mono"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMatrixPlaying(false);
                  setMatrixStep((prev) => (prev < 64 ? prev + 1 : 1));
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-sky-300 border border-slate-800 text-xs font-mono font-semibold"
              >
                <StepForward className="w-3.5 h-3.5" />
                <span>Step ({matrixStep}/64)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (matrixStep >= 64) setMatrixStep(1);
                  setIsMatrixPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-mono font-semibold"
              >
                {isMatrixPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Animate Sweep</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* HTML5 Canvas: 2D Matrix Grid + 1D Flat RAM Cache Lines */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden flex justify-center">
            <canvas
              ref={canvasRef}
              className="w-full max-w-[760px] h-auto block"
            />
          </div>

          {/* Live Matrix Traversal Readouts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">CACHE HITS</div>
              <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5">
                {matrixSim.hits} ({matrixSim.hitRate.toFixed(1)}%)
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                1-cycle L1 SRAM accesses
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">
                CACHE MISSES / EVICTIONS
              </div>
              <div className="text-xl font-bold font-mono text-rose-400 mt-0.5">
                {matrixSim.misses} misses
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Each miss fetches a 4-float cache line
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">
                BYTES WASTED PER MISS
              </div>
              <div className="text-xl font-bold font-mono text-amber-300 mt-0.5">
                {matrixSim.bytesWastedPerMiss} / 16 Bytes
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {matrixSim.bytesWastedPerMiss > 0
                  ? '75% of fetched cache line evicted unused!'
                  : '100% of fetched cache line consumed!'}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400">
                EFFECTIVE SPEEDUP RATIO
              </div>
              <div className="text-xl font-bold font-mono text-sky-400 mt-0.5">
                {matrixSim.speedupVsColMajor.toFixed(2)}× Faster
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Identical FLOPs — pure cache locality gain
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
