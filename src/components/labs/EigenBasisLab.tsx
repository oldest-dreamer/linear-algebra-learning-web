import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  Sparkles,
  Layers,
  Eye,
  Zap,
  ArrowRightLeft,
  AlertTriangle
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface EigenBasisLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type Mat2 = [[number, number], [number, number]];
type Vec2 = [number, number];

function mul2(A: Mat2, B: Mat2): Mat2 {
  return [
    [
      A[0][0] * B[0][0] + A[0][1] * B[1][0],
      A[0][0] * B[0][1] + A[0][1] * B[1][1]
    ],
    [
      A[1][0] * B[0][0] + A[1][1] * B[1][0],
      A[1][0] * B[0][1] + A[1][1] * B[1][1]
    ]
  ];
}

function inv2(M: Mat2): Mat2 | null {
  const d = M[0][0] * M[1][1] - M[0][1] * M[1][0];
  if (Math.abs(d) < 1e-6) return null;
  return [
    [M[1][1] / d, -M[0][1] / d],
    [-M[1][0] / d, M[0][0] / d]
  ];
}

function matPow2(A: Mat2, k: number): Mat2 {
  let res: Mat2 = [
    [1, 0],
    [0, 1]
  ];
  for (let i = 0; i < k; i++) {
    res = mul2(res, A);
  }
  return res;
}

function computeEigen2x2(A: Mat2) {
  const a = A[0][0];
  const b = A[0][1];
  const c = A[1][0];
  const d = A[1][1];

  const trace = a + d;
  const det = a * d - b * c;
  const m = trace / 2;
  const p = det;
  const disc = m * m - p;

  if (disc < -1e-6) {
    return {
      isComplex: true,
      isDefective: false,
      trace,
      det,
      m,
      p,
      disc,
      lambda1: m,
      lambda2: m,
      imagPart: Math.sqrt(-disc),
      eigVecs: [] as { lambda: number; vec: Vec2 }[]
    };
  }

  const root = Math.sqrt(Math.max(0, disc));
  const l1 = m + root;
  const l2 = m - root;

  const getEigVec = (lam: number): Vec2 | null => {
    const r00 = a - lam;
    const r01 = b;
    const r10 = c;
    const r11 = d - lam;

    if (Math.hypot(r00, r01) >= Math.hypot(r10, r11) && Math.hypot(r00, r01) > 1e-6) {
      const len = Math.hypot(-r01, r00);
      return [-r01 / len, r00 / len];
    } else if (Math.hypot(r10, r11) > 1e-6) {
      const len = Math.hypot(-r11, r10);
      return [-r11 / len, r10 / len];
    }
    return [1, 0];
  };

  if (Math.abs(l1 - l2) < 1e-5) {
    // Repeated eigenvalue: check if A - l1*I is the zero matrix (2 eigenvectors) or rank 1 (defective: 1 eigenvector)
    const isScalarIdent = Math.abs(b) < 1e-5 && Math.abs(c) < 1e-5 && Math.abs(a - d) < 1e-5;
    if (isScalarIdent) {
      return {
        isComplex: false,
        isDefective: false,
        trace,
        det,
        m,
        p,
        disc,
        lambda1: l1,
        lambda2: l2,
        imagPart: 0,
        eigVecs: [
          { lambda: l1, vec: [1, 0] as Vec2 },
          { lambda: l2, vec: [0, 1] as Vec2 }
        ]
      };
    }
    const v1 = getEigVec(l1) || ([1, 0] as Vec2);
    return {
      isComplex: false,
      isDefective: true,
      trace,
      det,
      m,
      p,
      disc,
      lambda1: l1,
      lambda2: l2,
      imagPart: 0,
      eigVecs: [{ lambda: l1, vec: v1 }]
    };
  }

  const v1 = getEigVec(l1) || ([1, 0] as Vec2);
  const v2 = getEigVec(l2) || ([0, 1] as Vec2);
  return {
    isComplex: false,
    isDefective: false,
    trace,
    det,
    m,
    p,
    disc,
    lambda1: l1,
    lambda2: l2,
    imagPart: 0,
    eigVecs: [
      { lambda: l1, vec: v1 },
      { lambda: l2, vec: v2 }
    ]
  };
}

export const EigenBasisLab: React.FC<EigenBasisLabProps> = ({
  onStateChange,
  externalHintToggle
}) => {
  const [activeTab, setActiveTab] = useState<'eigen_detector' | 'change_of_basis'>('eigen_detector');
  const [showHints, setShowHints] = useState<boolean>(false);

  // Tab 1: 2x2 Matrix A, 360-degree probe angle, and Power Slider k
  const [matA, setMatA] = useState<Mat2>([
    [2.0, 0.5],
    [0.5, 1.5]
  ]);
  const [probeAngleDeg, setProbeAngleDeg] = useState<number>(31.7);
  const [draggingProbe, setDraggingProbe] = useState<boolean>(false);
  const [powerK, setPowerK] = useState<number>(1);

  // Tab 2: Change of Basis B^-1 A B
  const [basisB1, setBasisB1] = useState<Vec2>([2.0, 1.0]);
  const [basisB2, setBasisB2] = useState<Vec2>([-1.0, 1.0]);
  const [localVectorVB, setLocalVectorVB] = useState<Vec2>([1.0, 1.0]);
  const [localTransformMode, setLocalTransformMode] = useState<'rot90_std' | 'stretch_b1' | 'reflect_b1'>('rot90_std');
  const [sandwichStep, setSandwichStep] = useState<0 | 1 | 2 | 3>(3);
  const [draggingBasisHandle, setDraggingBasisHandle] = useState<'b1' | 'b2' | null>(null);

  const eigenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const basisCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHints(externalHintToggle);
    }
  }, [externalHintToggle]);

  const eigInfo = computeEigen2x2(matA);
  const rad = (probeAngleDeg * Math.PI) / 180;
  const vProbe: Vec2 = [Math.cos(rad), Math.sin(rad)];
  const AvProbe: Vec2 = [
    matA[0][0] * vProbe[0] + matA[0][1] * vProbe[1],
    matA[1][0] * vProbe[0] + matA[1][1] * vProbe[1]
  ];

  // Cross product v x Av measures collinearity
  const crossVAv = vProbe[0] * AvProbe[1] - vProbe[1] * AvProbe[0];
  const avLen = Math.hypot(AvProbe[0], AvProbe[1]);
  const isEigenLock = Math.abs(crossVAv) < 0.065 * Math.max(0.5, avLen);
  const currentScaleLambda = vProbe[0] * AvProbe[0] + vProbe[1] * AvProbe[1];

  const matAk = matPow2(matA, powerK);

  // Change of basis matrices
  const matB: Mat2 = [
    [basisB1[0], basisB2[0]],
    [basisB1[1], basisB2[1]]
  ];
  const matBInv = inv2(matB);

  // If rot90_std: standard matrix A = [[0, -1], [1, 0]], find A_B = B^-1 A B
  // If stretch_b1 / reflect_b1: local matrix M_B is given, find standard matrix A = B M_B B^-1
  const stdTransformA: Mat2 =
    localTransformMode === 'rot90_std'
      ? [
          [0, -1],
          [1, 0]
        ]
      : matBInv
      ? mul2(
          mul2(
            matB,
            localTransformMode === 'stretch_b1'
              ? [
                  [2, 0],
                  [0, 1]
                ]
              : [
                  [1, 0],
                  [0, -1]
                ]
          ),
          matBInv
        )
      : [
          [1, 0],
          [0, 1]
        ];

  const localTransformAB: Mat2 = matBInv
    ? mul2(mul2(matBInv, stdTransformA), matB)
    : [
        [1, 0],
        [0, 1]
      ];

  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'eigen_detector') {
      onStateChange(
        `Eigenvalues & Change of Basis Lab [Tab 1]: A = [[${matA[0][0].toFixed(2)}, ${matA[0][1].toFixed(2)}], [${matA[1][0].toFixed(2)}, ${matA[1][1].toFixed(2)}]]. tr(A)=${eigInfo.trace.toFixed(2)}, det(A)=${eigInfo.det.toFixed(2)}, 3B1B m=${eigInfo.m.toFixed(2)}, p=${eigInfo.p.toFixed(2)} => ${
          eigInfo.isComplex
            ? `Complex eigenvalues ${eigInfo.m.toFixed(2)} ± ${eigInfo.imagPart.toFixed(2)}i`
            : `λ1=${eigInfo.lambda1.toFixed(3)}, λ2=${eigInfo.lambda2.toFixed(3)}`
        }. Probe angle=${probeAngleDeg.toFixed(1)}° (${isEigenLock ? 'EIGENVECTOR LOCK!' : 'not aligned'}).`
      );
    } else {
      onStateChange(
        `Eigenvalues & Change of Basis Lab [Tab 2: B^-1 A B]: Basis B = [[${basisB1[0].toFixed(1)}, ${basisB2[0].toFixed(1)}], [${basisB1[1].toFixed(1)}, ${basisB2[1].toFixed(1)}]], Mode=${localTransformMode}, A_B = [[${localTransformAB[0][0].toFixed(2)}, ${localTransformAB[0][1].toFixed(2)}], [${localTransformAB[1][0].toFixed(2)}, ${localTransformAB[1][1].toFixed(2)}]].`
      );
    }
  }, [
    activeTab,
    matA,
    eigInfo,
    probeAngleDeg,
    isEigenLock,
    basisB1,
    basisB2,
    localTransformMode,
    localTransformAB,
    onStateChange
  ]);

  const applyEigenPreset = (
    type: 'diagonal' | 'symmetric' | 'defective_shear' | 'rotation_complex' | 'markov'
  ) => {
    setPowerK(1);
    if (type === 'diagonal') {
      setMatA([
        [2.2, 0.0],
        [0.0, 0.8]
      ]);
      setProbeAngleDeg(0);
    } else if (type === 'symmetric') {
      setMatA([
        [2.0, 0.5],
        [0.5, 1.5]
      ]);
      setProbeAngleDeg(31.7);
    } else if (type === 'defective_shear') {
      setMatA([
        [1.5, 1.0],
        [0.0, 1.5]
      ]);
      setProbeAngleDeg(0);
    } else if (type === 'rotation_complex') {
      setMatA([
        [0.0, -1.0],
        [1.0, 0.0]
      ]);
      setProbeAngleDeg(45);
    } else if (type === 'markov') {
      setMatA([
        [0.8, 0.3],
        [0.2, 0.7]
      ]);
      setProbeAngleDeg(33.7);
    }
  };

  // Render Tab 1 60 FPS Canvas (Live Eigenvector Detector)
  useEffect(() => {
    if (activeTab !== 'eigen_detector') return;
    const canvas = eigenCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = 68;

    const toScreen = (x: number, y: number): [number, number] => [
      cx + x * scale,
      cy - y * scale
    ];

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    // Background grid
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
    ctx.lineWidth = 1;
    for (let g = -5; g <= 5; g++) {
      const [vx] = toScreen(g, 0);
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.lineTo(vx, h);
      ctx.stroke();

      const [, hy] = toScreen(0, g);
      ctx.beginPath();
      ctx.moveTo(0, hy);
      ctx.lineTo(w, hy);
      ctx.stroke();
    }

    // Reference unit circle for probe vector v
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Axes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    // Draw True Eigenlines across the plane when hints are on OR always faintly
    eigInfo.eigVecs.forEach((ev, idx) => {
      const [x1, y1] = toScreen(-5 * ev.vec[0], -5 * ev.vec[1]);
      const [x2, y2] = toScreen(5 * ev.vec[0], 5 * ev.vec[1]);
      ctx.save();
      ctx.strokeStyle = showHints
        ? idx === 0
          ? 'rgba(16, 185, 129, 0.7)'
          : 'rgba(168, 85, 247, 0.7)'
        : 'rgba(16, 185, 129, 0.22)';
      ctx.lineWidth = showHints ? 2 : 1.5;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      if (showHints) {
        const [lx, ly] = toScreen(2.2 * ev.vec[0], 2.2 * ev.vec[1]);
        ctx.fillStyle = idx === 0 ? '#6ee7b7' : '#d8b4fe';
        ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(
          `Eigenline ${idx + 1} (λ=${ev.lambda.toFixed(2)})`,
          lx + 6,
          ly - 6
        );
      }
      ctx.restore();
    });

    // Current probe vector span line
    const [s1x, s1y] = toScreen(-5 * vProbe[0], -5 * vProbe[1]);
    const [s2x, s2y] = toScreen(5 * vProbe[0], 5 * vProbe[1]);
    ctx.save();
    ctx.strokeStyle = isEigenLock
      ? 'rgba(16, 185, 129, 0.85)'
      : 'rgba(56, 189, 248, 0.25)';
    ctx.lineWidth = isEigenLock ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(s1x, s1y);
    ctx.lineTo(s2x, s2y);
    ctx.stroke();
    ctx.restore();

    const drawArrow = (
      vec: Vec2,
      color: string,
      label: string,
      draggable = false
    ) => {
      const [ex, ey] = toScreen(vec[0], vec[1]);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      const angle = Math.atan2(ey - cy, ex - cx);
      const headLen = 10;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(
        ex - headLen * Math.cos(angle - Math.PI / 6),
        ey - headLen * Math.sin(angle - Math.PI / 6)
      );
      ctx.lineTo(
        ex - headLen * Math.cos(angle + Math.PI / 6),
        ey - headLen * Math.sin(angle + Math.PI / 6)
      );
      ctx.closePath();
      ctx.fill();

      if (draggable) {
        ctx.beginPath();
        ctx.arc(ex, ey, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = color;
        ctx.stroke();
      }

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(label, ex + 10, ey - 8);
      ctx.restore();
    };

    // Draw Av (amber/emerald) and probe v (cyan)
    drawArrow(
      AvProbe,
      isEigenLock ? '#10b981' : '#f59e0b',
      `Av (${AvProbe[0].toFixed(2)}, ${AvProbe[1].toFixed(2)})`
    );
    drawArrow(
      vProbe,
      '#38bdf8',
      `v (${vProbe[0].toFixed(2)}, ${vProbe[1].toFixed(2)})`,
      true
    );
  }, [activeTab, matA, eigInfo, vProbe, AvProbe, isEigenLock, showHints]);

  // Render Tab 2 60 FPS Canvas (Change of Basis B^-1 A B)
  useEffect(() => {
    if (activeTab !== 'change_of_basis') return;
    const canvas = basisCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = 54;

    const toScreen = (x: number, y: number): [number, number] => [
      cx + x * scale,
      cy - y * scale
    ];

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);

    // 1. Standard Cartesian Grid (subtle slate)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
    ctx.lineWidth = 1;
    for (let g = -6; g <= 6; g++) {
      const [vx] = toScreen(g, 0);
      ctx.beginPath();
      ctx.moveTo(vx, 0);
      ctx.lineTo(vx, h);
      ctx.stroke();

      const [, hy] = toScreen(0, g);
      ctx.beginPath();
      ctx.moveTo(0, hy);
      ctx.lineTo(w, hy);
      ctx.stroke();
    }

    // 2. Custom Basis B Warped Grid (Jennifer's coordinate grid in purple/emerald)
    ctx.strokeStyle = 'rgba(168, 85, 247, 0.22)';
    ctx.lineWidth = 1;
    for (let k = -4; k <= 4; k++) {
      const [x1, y1] = toScreen(
        k * basisB1[0] - 4 * basisB2[0],
        k * basisB1[1] - 4 * basisB2[1]
      );
      const [x2, y2] = toScreen(
        k * basisB1[0] + 4 * basisB2[0],
        k * basisB1[1] + 4 * basisB2[1]
      );
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      const [x3, y3] = toScreen(
        -4 * basisB1[0] + k * basisB2[0],
        -4 * basisB1[1] + k * basisB2[1]
      );
      const [x4, y4] = toScreen(
        4 * basisB1[0] + k * basisB2[0],
        4 * basisB1[1] + k * basisB2[1]
      );
      ctx.beginPath();
      ctx.moveTo(x3, y3);
      ctx.lineTo(x4, y4);
      ctx.stroke();
    }

    // Main axes
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    const drawArrow = (
      vec: Vec2,
      color: string,
      label: string,
      draggable = false
    ) => {
      const [ex, ey] = toScreen(vec[0], vec[1]);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      const angle = Math.atan2(ey - cy, ex - cx);
      const headLen = 10;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(
        ex - headLen * Math.cos(angle - Math.PI / 6),
        ey - headLen * Math.sin(angle - Math.PI / 6)
      );
      ctx.lineTo(
        ex - headLen * Math.cos(angle + Math.PI / 6),
        ey - headLen * Math.sin(angle + Math.PI / 6)
      );
      ctx.closePath();
      ctx.fill();

      if (draggable) {
        ctx.beginPath();
        ctx.arc(ex, ey, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#0f172a';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = color;
        ctx.stroke();
      }

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(label, ex + 9, ey - 6);
      ctx.restore();
    };

    // Draw custom basis vectors b1 and b2
    drawArrow(
      basisB1,
      '#22c55e',
      `b₁ (${basisB1[0].toFixed(1)}, ${basisB1[1].toFixed(1)})`,
      true
    );
    drawArrow(
      basisB2,
      '#a855f7',
      `b₂ (${basisB2[0].toFixed(1)}, ${basisB2[1].toFixed(1)})`,
      true
    );

    // Step 1: Translate [v]_B into Standard Coordinates v_std = B [v]_B
    const vStd: Vec2 = [
      matB[0][0] * localVectorVB[0] + matB[0][1] * localVectorVB[1],
      matB[1][0] * localVectorVB[0] + matB[1][1] * localVectorVB[1]
    ];
    if (sandwichStep >= 1) {
      drawArrow(
        vStd,
        '#38bdf8',
        `v = B[v]_B = (${vStd[0].toFixed(1)}, ${vStd[1].toFixed(1)})`
      );
    }

    // Step 2: Apply Standard Transformation A * v_std
    const AvStd: Vec2 = [
      stdTransformA[0][0] * vStd[0] + stdTransformA[0][1] * vStd[1],
      stdTransformA[1][0] * vStd[0] + stdTransformA[1][1] * vStd[1]
    ];
    if (sandwichStep >= 2) {
      drawArrow(
        AvStd,
        '#f59e0b',
        `Av = (${AvStd[0].toFixed(1)}, ${AvStd[1].toFixed(1)})`
      );
    }

    // Step 3: Translate back to Basis B: [Av]_B = B^-1 (A B [v]_B)
    if (sandwichStep >= 3 && matBInv) {
      const outVB: Vec2 = [
        matBInv[0][0] * AvStd[0] + matBInv[0][1] * AvStd[1],
        matBInv[1][0] * AvStd[0] + matBInv[1][1] * AvStd[1]
      ];
      const [ex, ey] = toScreen(AvStd[0], AvStd[1]);
      ctx.save();
      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(
        `In Basis B: [${outVB[0].toFixed(2)}, ${outVB[1].toFixed(2)}]_B`,
        ex + 10,
        ey + 14
      );
      ctx.restore();
    }
  }, [
    activeTab,
    basisB1,
    basisB2,
    localVectorVB,
    matB,
    matBInv,
    stdTransformA,
    sandwichStep
  ]);

  // Pointer handlers for Tab 1 Probe Vector
  const updateProbeFromMouse = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = eigenCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const sy = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const angle = Math.atan2(cy - sy, sx - cx);
    let deg = (angle * 180) / Math.PI;
    if (deg < 0) deg += 360;
    setProbeAngleDeg(Math.round(deg * 10) / 10);
  };

  // Pointer handlers for Tab 2 Basis Vectors b1, b2
  const getBasisCoords = (e: React.MouseEvent<HTMLCanvasElement>): Vec2 => {
    const canvas = basisCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const sy = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const scale = 54;
    const wx = Math.round(((sx - cx) / scale) * 10) / 10;
    const wy = Math.round(((cy - sy) / scale) * 10) / 10;
    return [
      Math.max(-3.5, Math.min(3.5, wx)),
      Math.max(-3.0, Math.min(3.0, wy))
    ];
  };

  const handleBasisMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const [wx, wy] = getBasisCoords(e);
    const d1 = Math.hypot(wx - basisB1[0], wy - basisB1[1]);
    const d2 = Math.hypot(wx - basisB2[0], wy - basisB2[1]);
    if (d1 < 0.5 && d1 <= d2) setDraggingBasisHandle('b1');
    else if (d2 < 0.5) setDraggingBasisHandle('b2');
  };

  const handleBasisMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!draggingBasisHandle) return;
    const [wx, wy] = getBasisCoords(e);
    if (draggingBasisHandle === 'b1') setBasisB1([wx, wy]);
    else setBasisB2([wx, wy]);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-xl space-y-5">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Eigenvalues, Eigenvectors &amp; Change of Basis (B⁻¹AB) Lab
            </h3>
            <p className="text-xs text-slate-400">
              3Blue1Brown Ch. 13–15 + MIT 18.06 · Live Eigenline Detector, Mean-Product Trick &amp; SΛᵏS⁻¹
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('eigen_detector')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'eigen_detector'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Tab 1: Eigenvector Detector, 3B1B Trick &amp; Aᵏ
          </button>
          <button
            onClick={() => setActiveTab('change_of_basis')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === 'change_of_basis'
                ? 'bg-sky-500 text-slate-950 shadow-lg shadow-sky-500/20'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <ArrowRightLeft className="w-3.5 h-3.5" />
            Tab 2: Change of Basis Translator (B⁻¹AB)
          </button>
          <button
            onClick={() => setShowHints(prev => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
              showHints
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            {showHints ? 'Hide Hints' : 'Show Hints'}
          </button>
        </div>
      </div>

      {activeTab === 'eigen_detector' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: 60 FPS Eigenvector Probe Canvas */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => applyEigenPreset('symmetric')}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-emerald-300 border border-emerald-500/30"
              >
                Symmetric (Orthogonal Eigenvectors)
              </button>
              <button
                onClick={() => applyEigenPreset('diagonal')}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-sky-300 border border-sky-500/30"
              >
                Diagonal Stretch
              </button>
              <button
                onClick={() => applyEigenPreset('defective_shear')}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-amber-300 border border-amber-500/30"
              >
                Horizontal Shear (Defective: 1 Eigenvector)
              </button>
              <button
                onClick={() => applyEigenPreset('rotation_complex')}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-rose-300 border border-rose-500/30"
              >
                90° Rotation (Complex λ)
              </button>
              <button
                onClick={() => applyEigenPreset('markov')}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-medium text-purple-300 border border-purple-500/30"
              >
                Markov Steady State (λ₁=1)
              </button>
            </div>

            <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
              <canvas
                ref={eigenCanvasRef}
                width={560}
                height={360}
                onMouseDown={e => {
                  setDraggingProbe(true);
                  updateProbeFromMouse(e);
                }}
                onMouseMove={e => {
                  if (draggingProbe) updateProbeFromMouse(e);
                }}
                onMouseUp={() => setDraggingProbe(false)}
                onMouseLeave={() => setDraggingProbe(false)}
                className="w-full h-auto cursor-grab active:cursor-grabbing block"
              />

              {isEigenLock && !eigInfo.isComplex && (
                <div className="absolute top-3 left-3 bg-emerald-500/20 border border-emerald-400/70 backdrop-blur-sm rounded-lg px-3 py-1.5 flex items-center gap-2 text-emerald-200 text-xs font-bold shadow-lg">
                  <Zap className="w-4 h-4 text-emerald-400" />
                  <span>
                    EIGENVECTOR LOCK! Av = λv with λ ≈ {currentScaleLambda.toFixed(2)}
                  </span>
                </div>
              )}

              {eigInfo.isComplex && (
                <div className="absolute top-3 left-3 right-3 bg-rose-500/20 border border-rose-500/60 backdrop-blur-sm rounded-lg px-3 py-1.5 flex items-center gap-2 text-rose-200 text-xs">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>
                    <strong>Pure 2D Rotation (m² &lt; p):</strong> Every real vector gets knocked off its span! Eigenvalues are complex conjugates λ = {eigInfo.m.toFixed(2)} ± {eigInfo.imagPart.toFixed(2)}i.
                  </span>
                </div>
              )}
            </div>

            {/* 360° Probe Vector Angle Slider */}
            <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sky-300">
                  360° Probe Vector θ = {probeAngleDeg.toFixed(1)}°
                </span>
                {eigInfo.eigVecs.map((ev, i) => {
                  let deg = (Math.atan2(ev.vec[1], ev.vec[0]) * 180) / Math.PI;
                  if (deg < 0) deg += 360;
                  return (
                    <button
                      key={i}
                      onClick={() => setProbeAngleDeg(deg)}
                      className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono text-[11px]"
                    >
                      Snap to v{i + 1} ({deg.toFixed(1)}°)
                    </button>
                  );
                })}
              </div>
              <input
                type="range"
                min={0}
                max={360}
                step={0.5}
                value={probeAngleDeg}
                onChange={e => setProbeAngleDeg(parseFloat(e.target.value))}
                className="w-48 accent-sky-400"
              />
            </div>
          </div>

          {/* Right Column: Matrix Editor, 3B1B Ch. 15 Mean-Product Shortcut, and A^k Power Slider */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold uppercase tracking-wider text-slate-400">
                  2×2 Matrix A
                </span>
                <span className="font-mono text-[11px] text-emerald-300">
                  tr(A) = {eigInfo.trace.toFixed(2)} · det(A) = {eigInfo.det.toFixed(2)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {[0, 1].map(r =>
                  [0, 1].map(c => (
                    <input
                      key={`${r}-${c}`}
                      type="number"
                      step="0.1"
                      value={matA[r][c]}
                      onChange={e => {
                        const val = parseFloat(e.target.value) || 0;
                        const next: Mat2 = [
                          [...matA[0]] as [number, number],
                          [...matA[1]] as [number, number]
                        ];
                        next[r][c] = val;
                        setMatA(next);
                      }}
                      className="bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 text-center font-mono text-sm font-bold text-white"
                    />
                  ))
                )}
              </div>

              {/* 3Blue1Brown Chapter 15 Mean-Product Shortcut Box */}
              <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 space-y-1.5">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  3Blue1Brown Ch. 15 Mean-Product Shortcut
                </div>
                <div className="text-[11px] text-slate-300 font-mono">
                  Mean m = tr(A)/2 = {eigInfo.m.toFixed(3)} | Product p = det(A) = {eigInfo.p.toFixed(3)}
                </div>
                <MathBlock
                  latex={
                    eigInfo.isComplex
                      ? `\\lambda = m \\pm \\sqrt{m^2 - p} = ${eigInfo.m.toFixed(2)} \\pm ${eigInfo.imagPart.toFixed(2)}i`
                      : `\\lambda = m \\pm \\sqrt{m^2 - p} \\implies \\lambda_1 = ${eigInfo.lambda1.toFixed(3)},\\; \\lambda_2 = ${eigInfo.lambda2.toFixed(3)}`
                  }
                />
              </div>

              {/* Fast Matrix Powers A^k = S Lambda^k S^-1 */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-purple-300">
                    Fast Matrix Power Aᵏ = S Λᵏ S⁻¹ (k = {powerK})
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={12}
                    value={powerK}
                    onChange={e => setPowerK(parseInt(e.target.value, 10))}
                    className="w-28 accent-purple-400"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono text-[11px] bg-slate-950 rounded p-2 text-purple-200">
                  <div>
                    [{matAk[0][0].toFixed(3)}, {matAk[0][1].toFixed(3)}]
                  </div>
                  <div>
                    [{matAk[1][0].toFixed(3)}, {matAk[1][1].toFixed(3)}]
                  </div>
                </div>
                {eigInfo.isDefective && (
                  <div className="text-[11px] text-amber-300">
                    Defective Matrix: Repeated eigenvalue λ = {eigInfo.lambda1.toFixed(2)} has only 1 independent eigenvector, so S is not invertible!
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: CHANGE OF BASIS TRANSLATOR (B^-1 A B — 3B1B Ch. 13) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setLocalTransformMode('rot90_std')}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold border ${
                    localTransformMode === 'rot90_std'
                      ? 'bg-sky-500/25 border-sky-400 text-sky-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  90° Standard Rotation in Basis B
                </button>
                <button
                  onClick={() => setLocalTransformMode('stretch_b1')}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold border ${
                    localTransformMode === 'stretch_b1'
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  2× Stretch Along Custom b₁ Axis
                </button>
                <button
                  onClick={() => setLocalTransformMode('reflect_b1')}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold border ${
                    localTransformMode === 'reflect_b1'
                      ? 'bg-purple-500/25 border-purple-400 text-purple-200'
                      : 'bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  Reflection Across Custom b₁ Axis
                </button>
              </div>

              <div className="flex items-center gap-1">
                {[1, 2, 3].map(st => (
                  <button
                    key={st}
                    onClick={() => setSandwichStep(st as 1 | 2 | 3)}
                    className={`px-2 py-1 rounded text-[11px] font-semibold ${
                      sandwichStep === st
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    Step {st}: {st === 1 ? 'B (to Std)' : st === 2 ? 'A·B (Transform)' : 'B⁻¹AB (to B)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
              <canvas
                ref={basisCanvasRef}
                width={560}
                height={350}
                onMouseDown={handleBasisMouseDown}
                onMouseMove={handleBasisMouseMove}
                onMouseUp={() => setDraggingBasisHandle(null)}
                onMouseLeave={() => setDraggingBasisHandle(null)}
                className="w-full h-auto cursor-grab active:cursor-grabbing block"
              />
            </div>

            <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3">
              <MathBlock
                latex={`A_B = B^{-1} A B \\quad \\Big(\\text{Read Right-to-Left: } [\\vec{v}]_B \\xrightarrow{\\;B\\;} \\vec{v}_{\\text{std}} \\xrightarrow{\\;A\\;} A\\vec{v}_{\\text{std}} \\xrightarrow{\\;B^{-1}\\;} [A\\vec{v}]_B\\Big)`}
              />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3.5">
            <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
              <div className="font-bold uppercase tracking-wider text-sky-400">
                Change of Basis Matrix Sandwich B⁻¹ A B
              </div>

              <div className="grid grid-cols-2 gap-3 font-mono">
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 space-y-1">
                  <div className="text-emerald-400 font-sans font-semibold text-[11px]">
                    Basis Matrix B = [b₁ | b₂]
                  </div>
                  <div>[{matB[0][0].toFixed(2)}, {matB[0][1].toFixed(2)}]</div>
                  <div>[{matB[1][0].toFixed(2)}, {matB[1][1].toFixed(2)}]</div>
                </div>

                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 space-y-1">
                  <div className="text-purple-300 font-sans font-semibold text-[11px]">
                    Inverse Translator B⁻¹
                  </div>
                  {matBInv ? (
                    <>
                      <div>[{matBInv[0][0].toFixed(2)}, {matBInv[0][1].toFixed(2)}]</div>
                      <div>[{matBInv[1][0].toFixed(2)}, {matBInv[1][1].toFixed(2)}]</div>
                    </>
                  ) : (
                    <div className="text-rose-400">Singular Basis!</div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 font-mono">
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-2.5 space-y-1">
                  <div className="text-amber-300 font-sans font-semibold text-[11px]">
                    Standard Matrix A
                  </div>
                  <div>[{stdTransformA[0][0].toFixed(2)}, {stdTransformA[0][1].toFixed(2)}]</div>
                  <div>[{stdTransformA[1][0].toFixed(2)}, {stdTransformA[1][1].toFixed(2)}]</div>
                </div>

                <div className="bg-slate-900 border border-sky-500/40 rounded-lg p-2.5 space-y-1">
                  <div className="text-sky-300 font-sans font-semibold text-[11px]">
                    Basis-B Matrix A_B = B⁻¹AB
                  </div>
                  <div>[{localTransformAB[0][0].toFixed(2)}, {localTransformAB[0][1].toFixed(2)}]</div>
                  <div>[{localTransformAB[1][0].toFixed(2)}, {localTransformAB[1][1].toFixed(2)}]</div>
                </div>
              </div>

              <div className="bg-emerald-950/25 border border-emerald-500/30 rounded-lg p-3 space-y-1 text-[11px] text-slate-300">
                <div className="font-semibold text-emerald-300">
                  Similarity Invariants (Same Geometric Action!):
                </div>
                <p>
                  Notice that similar matrices A and B⁻¹AB always have the <strong>exact same Trace, Determinant, and Eigenvalues</strong>: tr(A) = {(stdTransformA[0][0] + stdTransformA[1][1]).toFixed(2)} = tr(B⁻¹AB)!
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EigenBasisLab;
