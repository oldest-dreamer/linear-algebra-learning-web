import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Camera,
  HelpCircle,
  RotateCcw,
  Maximize2,
  Eye,
  Compass,
  Grid,
} from 'lucide-react';
import { MathBlock } from '../MathBlock';

interface CameraHomographyLabProps {
  onStateChange?: (summary: string) => void;
  externalHintToggle?: boolean;
}

type Vec3 = [number, number, number];
type Vec4 = [number, number, number, number];
type Mat4 = number[][]; // 4x4 row-major
type Mat3 = number[][]; // 3x3 row-major

interface Point2D {
  x: number;
  y: number;
}

const CUBE_VERTICES: { label: string; pos: Vec3; color: string }[] = [
  { label: 'V0 (-1,-1,-1)', pos: [-1, -1, -1], color: '#38bdf8' },
  { label: 'V1 (+1,-1,-1)', pos: [1, -1, -1], color: '#34d399' },
  { label: 'V2 (+1,+1,-1)', pos: [1, 1, -1], color: '#fbbf24' },
  { label: 'V3 (-1,+1,-1)', pos: [-1, 1, -1], color: '#f472b6' },
  { label: 'V4 (-1,-1,+1)', pos: [-1, -1, 1], color: '#60a5fa' },
  { label: 'V5 (+1,-1,+1)', pos: [1, -1, 1], color: '#a78bfa' },
  { label: 'V6 (+1,+1,+1)', pos: [1, 1, 1], color: '#f87171' },
  { label: 'V7 (-1,+1,+1)', pos: [-1, 1, 1], color: '#fb923c' },
];

const CUBE_EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 0], // Back face
  [4, 5], [5, 6], [6, 7], [7, 4], // Front face
  [0, 4], [1, 5], [2, 6], [3, 7], // Connecting struts
];

function mulMat4Vec4(M: Mat4, v: Vec4): Vec4 {
  return [
    M[0][0] * v[0] + M[0][1] * v[1] + M[0][2] * v[2] + M[0][3] * v[3],
    M[1][0] * v[0] + M[1][1] * v[1] + M[1][2] * v[2] + M[1][3] * v[3],
    M[2][0] * v[0] + M[2][1] * v[1] + M[2][2] * v[2] + M[2][3] * v[3],
    M[3][0] * v[0] + M[3][1] * v[1] + M[3][2] * v[2] + M[3][3] * v[3],
  ];
}

function buildLookAtMatrix(eye: Vec3, target: Vec3, up: Vec3): Mat4 {
  const norm = (v: Vec3): Vec3 => {
    const len = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / len, v[1] / len, v[2] / len];
  };
  const cross = (a: Vec3, b: Vec3): Vec3 => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  // Camera forward (-Z in OpenGL right-handed convention)
  const f = norm([target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]]);
  const r = norm(cross(f, up));
  const u = cross(r, f);

  return [
    [r[0], r[1], r[2], -dot(r, eye)],
    [u[0], u[1], u[2], -dot(u, eye)],
    [-f[0], -f[1], -f[2], dot(f, eye)],
    [0, 0, 0, 1],
  ];
}

function buildPerspectiveMatrix(
  fovDeg: number,
  aspect: number,
  near: number,
  far: number
): Mat4 {
  const fovRad = (fovDeg * Math.PI) / 180;
  const f = 1.0 / Math.tan(fovRad / 2);
  const nf = 1.0 / (near - far);
  return [
    [f / aspect, 0, 0, 0],
    [0, f, 0, 0],
    [0, 0, (far + near) * nf, 2 * far * near * nf],
    [0, 0, -1, 0],
  ];
}

function buildOrthographicMatrix(
  scale: number,
  aspect: number,
  near: number,
  far: number
): Mat4 {
  const r = scale * aspect;
  const t = scale;
  return [
    [1 / r, 0, 0, 0],
    [0, 1 / t, 0, 0],
    [0, 0, -2 / (far - near), -(far + near) / (far - near)],
    [0, 0, 0, 1],
  ];
}

// Solve 8x8 linear system A * h = b via Gaussian elimination with partial pivoting
// Maps unit square (0,0), (1,0), (1,1), (0,1) -> (x_i, y_i) with h33 = 1
function solveHomographyUnitSquareToQuad(quad: [Point2D, Point2D, Point2D, Point2D]): Mat3 {
  const src: [Point2D, Point2D, Point2D, Point2D] = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 },
  ];

  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const u = src[i].x;
    const v = src[i].y;
    const xp = quad[i].x;
    const yp = quad[i].y;

    A.push([u, v, 1, 0, 0, 0, -u * xp, -v * xp]);
    b.push(xp);
    A.push([0, 0, 0, u, v, 1, -u * yp, -v * yp]);
    b.push(yp);
  }

  // Gaussian elimination on 8x8
  const n = 8;
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(A[r][col]) > Math.abs(A[pivotRow][col])) {
        pivotRow = r;
      }
    }
    [A[col], A[pivotRow]] = [A[pivotRow], A[col]];
    [b[col], b[pivotRow]] = [b[pivotRow], b[col]];

    const piv = A[col][col] || 1e-12;
    for (let c = col; c < n; c++) A[col][c] /= piv;
    b[col] /= piv;

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = A[r][col];
      for (let c = col; c < n; c++) {
        A[r][c] -= factor * A[col][c];
      }
      b[r] -= factor * b[col];
    }
  }

  return [
    [b[0], b[1], b[2]],
    [b[3], b[4], b[5]],
    [b[6], b[7], 1.0],
  ];
}

// 3-Point Affine Approximation (locks h31 = 0, h32 = 0, h33 = 1 using only P1, P2, P4)
function solveAffineUnitSquareToQuad(quad: [Point2D, Point2D, Point2D, Point2D]): Mat3 {
  const p0 = quad[0]; // (0,0)
  const p1 = quad[1]; // (1,0)
  const p3 = quad[3]; // (0,1)
  return [
    [p1.x - p0.x, p3.x - p0.x, p0.x],
    [p1.y - p0.y, p3.y - p0.y, p0.y],
    [0.0, 0.0, 1.0],
  ];
}

function applyHomography(H: Mat3, u: number, v: number): Point2D {
  const x = H[0][0] * u + H[0][1] * v + H[0][2];
  const y = H[1][0] * u + H[1][1] * v + H[1][2];
  const w = H[2][0] * u + H[2][1] * v + H[2][2];
  const invW = Math.abs(w) > 1e-8 ? 1.0 / w : 1.0;
  return { x: x * invW, y: y * invW };
}

function invertMat3(M: Mat3): Mat3 {
  const [a, b, c] = M[0];
  const [d, e, f] = M[1];
  const [g, h, i] = M[2];

  const A = e * i - f * h;
  const B = -(d * i - f * g);
  const C = d * h - e * g;
  const D = -(b * i - c * h);
  const E = a * i - c * g;
  const F = -(a * h - b * g);
  const G = b * f - c * e;
  const H = -(a * f - c * d);
  const I = a * e - b * d;

  const det = a * A + b * B + c * C || 1e-12;
  const invDet = 1.0 / det;
  return [
    [A * invDet, D * invDet, G * invDet],
    [B * invDet, E * invDet, H * invDet],
    [C * invDet, F * invDet, I * invDet],
  ];
}

type QuadPresetId = 'head_on' | 'billboard' | 'ground_plane' | 'extreme_vanish';

const QUAD_PRESETS: Record<
  QuadPresetId,
  { name: string; points: [Point2D, Point2D, Point2D, Point2D] }
> = {
  head_on: {
    name: '1. Head-On Rectangle (Zero Tilt)',
    points: [
      { x: 160, y: 70 },
      { x: 460, y: 70 },
      { x: 460, y: 310 },
      { x: 160, y: 310 },
    ],
  },
  billboard: {
    name: '2. Building Billboard Perspective',
    points: [
      { x: 120, y: 55 },
      { x: 470, y: 105 },
      { x: 445, y: 335 },
      { x: 135, y: 295 },
    ],
  },
  ground_plane: {
    name: '3. Floor Ground Plane',
    points: [
      { x: 215, y: 95 },
      { x: 405, y: 95 },
      { x: 540, y: 335 },
      { x: 80, y: 335 },
    ],
  },
  extreme_vanish: {
    name: '4. Extreme Tilt / Horizon Convergence',
    points: [
      { x: 245, y: 75 },
      { x: 385, y: 110 },
      { x: 525, y: 340 },
      { x: 95, y: 320 },
    ],
  },
};

export const CameraHomographyLab: React.FC<CameraHomographyLabProps> = ({
  onStateChange,
  externalHintToggle,
}) => {
  const [activeTab, setActiveTab] = useState<'mvp_camera' | 'homography'>('mvp_camera');
  const [showHints, setShowHints] = useState<boolean>(false);

  // Tab 1 State: 3D MVP Pinhole Camera Pipeline
  const [camYaw, setCamYaw] = useState<number>(36); // degrees
  const [camPitch, setCamPitch] = useState<number>(22); // degrees
  const [camDist, setCamDist] = useState<number>(5.0);
  const [fovDeg, setFovDeg] = useState<number>(55);
  const [projMode, setProjMode] = useState<'perspective' | 'orthographic'>('perspective');
  const [selectedVertexIdx, setSelectedVertexIdx] = useState<number>(6); // V6 (+1,+1,+1)
  const mvpCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Tab 2 State: 2D Planar Homography & Mocha Corner-Pin Sandbox
  const [quadPreset, setQuadPreset] = useState<QuadPresetId>('billboard');
  const [corners, setCorners] = useState<[Point2D, Point2D, Point2D, Point2D]>(
    QUAD_PRESETS.billboard.points
  );
  const [draggingCornerIdx, setDraggingCornerIdx] = useState<number | null>(null);
  const [useAffineOnly, setUseAffineOnly] = useState<boolean>(false);
  const homographyCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (externalHintToggle !== undefined) {
      setShowHints(externalHintToggle);
    }
  }, [externalHintToggle]);

  // Compute Tab 1 Camera & Projection Matrices + Inspected Vertex Pipeline Stages
  const mvpPipelineData = useMemo(() => {
    const yawRad = (camYaw * Math.PI) / 180;
    const pitchRad = (camPitch * Math.PI) / 180;
    const eye: Vec3 = [
      camDist * Math.cos(pitchRad) * Math.sin(yawRad),
      camDist * Math.sin(pitchRad),
      camDist * Math.cos(pitchRad) * Math.cos(yawRad),
    ];

    const viewMat = buildLookAtMatrix(eye, [0, 0, 0], [0, 1, 0]);
    const aspect = 580 / 380;
    const projMat =
      projMode === 'perspective'
        ? buildPerspectiveMatrix(fovDeg, aspect, 0.5, 25.0)
        : buildOrthographicMatrix(camDist * 0.48, aspect, 0.5, 25.0);

    const projectWorldPoint = (pos: Vec3) => {
      const worldV: Vec4 = [pos[0], pos[1], pos[2], 1.0];
      const viewV = mulMat4Vec4(viewMat, worldV);
      const clipV = mulMat4Vec4(projMat, viewV);
      const w = Math.abs(clipV[3]) > 1e-6 ? clipV[3] : 1e-6;
      const ndc: Vec3 = [clipV[0] / w, clipV[1] / w, clipV[2] / w];
      const screenX = ((ndc[0] + 1.0) * 0.5) * 580;
      const screenY = ((1.0 - ndc[1]) * 0.5) * 380;
      return { worldV, viewV, clipV, ndc, screen: { x: screenX, y: screenY } };
    };

    const projectedVertices = CUBE_VERTICES.map((v) => ({
      ...v,
      pipeline: projectWorldPoint(v.pos),
    }));

    return {
      eye,
      viewMat,
      projMat,
      projectWorldPoint,
      projectedVertices,
      inspected: projectedVertices[selectedVertexIdx],
    };
  }, [camYaw, camPitch, camDist, fovDeg, projMode, selectedVertexIdx]);

  // Compute Tab 2 3x3 Homography Matrix H & Inverse H^-1
  const homographyData = useMemo(() => {
    const H = useAffineOnly
      ? solveAffineUnitSquareToQuad(corners)
      : solveHomographyUnitSquareToQuad(corners);
    // Normalize H to canvas coordinates [0..100] so entries are clean and readable
    const HNorm: Mat3 = [
      [H[0][0] / 100, H[0][1] / 100, H[0][2] / 100],
      [H[1][0] / 100, H[1][1] / 100, H[1][2] / 100],
      [H[2][0], H[2][1], 1.0],
    ];
    const HInv = invertMat3(H);
    const p3Predicted = applyHomography(H, 1, 1);
    const corner3Error = Math.hypot(
      p3Predicted.x - corners[2].x,
      p3Predicted.y - corners[2].y
    );
    return { H, HNorm, HInv, corner3Error };
  }, [corners, useAffineOnly]);

  // Report state to AI Tutor
  useEffect(() => {
    if (!onStateChange) return;
    if (activeTab === 'mvp_camera') {
      const ins = mvpPipelineData.inspected;
      onStateChange(
        `CameraHomographyLab[Tab1 MVP]: Mode=${projMode}, Yaw=${camYaw}°, Pitch=${camPitch}°, Dist=${camDist.toFixed(1)}, FOV=${fovDeg}°, Vertex=${ins.label} -> Clip_w=${ins.pipeline.clipV[3].toFixed(2)} -> NDC=(${ins.pipeline.ndc[0].toFixed(2)}, ${ins.pipeline.ndc[1].toFixed(2)}) -> Screen=(${Math.round(ins.pipeline.screen.x)}, ${Math.round(ins.pipeline.screen.y)})`
      );
    } else {
      onStateChange(
        `CameraHomographyLab[Tab2 Homography]: Preset=${quadPreset}, Mode=${
          useAffineOnly ? '6-DOF Affine (Corner 3 Error=' + homographyData.corner3Error.toFixed(1) + 'px)' : '8-DOF Projective Homography H (0px Error)'
        }, h31=${homographyData.H[2][0].toFixed(3)}, h32=${homographyData.H[2][1].toFixed(3)}`
      );
    }
  }, [
    activeTab,
    projMode,
    camYaw,
    camPitch,
    camDist,
    fovDeg,
    mvpPipelineData,
    quadPreset,
    useAffineOnly,
    homographyData,
    onStateChange,
  ]);

  // Render Tab 1 Canvas: 3D MVP Pinhole Camera Scene
  useEffect(() => {
    if (activeTab !== 'mvp_camera') return;
    const canvas = mvpCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = 580;
    const height = 380;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, width, height);

    // Draw Floor Grid at y = -1.0 (from -3..+3 in X and Z)
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.55)';
    ctx.lineWidth = 1;
    for (let g = -3; g <= 3; g++) {
      const p1 = mvpPipelineData.projectWorldPoint([g, -1, -3]).screen;
      const p2 = mvpPipelineData.projectWorldPoint([g, -1, 3]).screen;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      const q1 = mvpPipelineData.projectWorldPoint([-3, -1, g]).screen;
      const q2 = mvpPipelineData.projectWorldPoint([3, -1, g]).screen;
      ctx.beginPath();
      ctx.moveTo(q1.x, q1.y);
      ctx.lineTo(q2.x, q2.y);
      ctx.stroke();
    }

    // Draw World Coordinate Axes (Origin -> +X Red, +Y Green, +Z Blue)
    const origin2D = mvpPipelineData.projectWorldPoint([0, 0, 0]).screen;
    const axes: { end: Vec3; color: string; label: string }[] = [
      { end: [2.2, 0, 0], color: '#f43f5e', label: '+X' },
      { end: [0, 2.0, 0], color: '#10b981', label: '+Y' },
      { end: [0, 0, 2.2], color: '#38bdf8', label: '+Z' },
    ];
    axes.forEach((ax) => {
      const end2D = mvpPipelineData.projectWorldPoint(ax.end).screen;
      ctx.strokeStyle = ax.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(origin2D.x, origin2D.y);
      ctx.lineTo(end2D.x, end2D.y);
      ctx.stroke();

      ctx.fillStyle = ax.color;
      ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(ax.label, end2D.x + 5, end2D.y + 4);
    });

    // Draw 3D Cube Edges
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    CUBE_EDGES.forEach(([i, j]) => {
      const pA = mvpPipelineData.projectedVertices[i].pipeline.screen;
      const pB = mvpPipelineData.projectedVertices[j].pipeline.screen;
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(pB.x, pB.y);
      ctx.stroke();
    });

    // Draw Cube Vertices
    mvpPipelineData.projectedVertices.forEach((v, idx) => {
      const pt = v.pipeline.screen;
      const isSel = idx === selectedVertexIdx;

      ctx.fillStyle = v.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isSel ? 7.5 : 4.5, 0, Math.PI * 2);
      ctx.fill();

      if (isSel) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      ctx.fillStyle = isSel ? '#ffffff' : '#cbd5e1';
      ctx.font = `${isSel ? 'bold ' : ''}10px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.fillText(`V${idx}`, pt.x + 8, pt.y - 6);
    });

    // Top HUD Overlay
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      `3D CAMERA VIEWPORT (${
        projMode === 'perspective'
          ? `Perspective Divide 1/w, FOV=${fovDeg}°`
          : 'Orthographic Parallel Projection (w = 1)'
      })`,
      16,
      22
    );

    if (showHints) {
      const ins = mvpPipelineData.inspected;
      const pt = ins.pipeline.screen;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.fillRect(Math.min(width - 255, pt.x + 12), Math.max(30, pt.y - 38), 240, 44);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(Math.min(width - 255, pt.x + 12), Math.max(30, pt.y - 38), 240, 44);

      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(
        `${ins.label}: w_clip = -z_cam = ${ins.pipeline.clipV[3].toFixed(2)}`,
        Math.min(width - 247, pt.x + 20),
        Math.max(46, pt.y - 22)
      );
      ctx.fillText(
        `NDC = (${ins.pipeline.ndc[0].toFixed(2)}, ${ins.pipeline.ndc[1].toFixed(2)}) -> (${Math.round(pt.x)}px, ${Math.round(pt.y)}px)`,
        Math.min(width - 247, pt.x + 20),
        Math.max(62, pt.y - 6)
      );
    }
  }, [activeTab, mvpPipelineData, selectedVertexIdx, projMode, fovDeg, showHints]);

  // Render Tab 2 Canvas: Interactive 4-Point Planar Homography & Mocha Corner-Pin Warper
  useEffect(() => {
    if (activeTab !== 'homography') return;
    const canvas = homographyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = 620;
    const height = 380;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.fillStyle = '#020617';
    ctx.fillRect(0, 0, width, height);

    // Background reference grid
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1;
    for (let x = 0; x <= width; x += 31) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y <= height; y += 31) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    const H = homographyData.H;

    // Render 12x12 Subdivided Projective Screen Replacement Mesh via H(u, v)
    const N = 12;
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        const u0 = c / N;
        const v0 = r / N;
        const u1 = (c + 1) / N;
        const v1 = (r + 1) / N;

        const q00 = applyHomography(H, u0, v0);
        const q10 = applyHomography(H, u1, v0);
        const q11 = applyHomography(H, u1, v1);
        const q01 = applyHomography(H, u0, v1);

        const isEven = (r + c) % 2 === 0;
        const isBorder = r === 0 || r === N - 1 || c === 0 || c === N - 1;
        ctx.fillStyle = isBorder
          ? isEven
            ? 'rgba(14, 165, 233, 0.38)'
            : 'rgba(2, 132, 199, 0.22)'
          : isEven
          ? 'rgba(30, 41, 59, 0.85)'
          : 'rgba(15, 23, 42, 0.85)';

        ctx.beginPath();
        ctx.moveTo(q00.x, q00.y);
        ctx.lineTo(q10.x, q10.y);
        ctx.lineTo(q11.x, q11.y);
        ctx.lineTo(q01.x, q01.y);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
    }

    // Draw Center Crosshair & "MOCHA / AE PLANAR TRACK" Target Graphic in Homography Space
    const centerPt = applyHomography(H, 0.5, 0.5);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    const ringPts = 32;
    for (let k = 0; k <= ringPts; k++) {
      const ang = (k / ringPts) * Math.PI * 2;
      const rp = applyHomography(H, 0.5 + 0.22 * Math.cos(ang), 0.5 + 0.22 * Math.sin(ang));
      if (k === 0) ctx.moveTo(rp.x, rp.y);
      else ctx.lineTo(rp.x, rp.y);
    }
    ctx.stroke();

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('PLANAR TRACK LOCKED', centerPt.x - 62, centerPt.y + 4);

    // If Hint Toggle is active, draw extended perspective vanishing-point guidelines
    if (showHints) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      // Top edge P1 -> P2 extended, Bottom edge P4 -> P3 extended
      const drawRay = (a: Point2D, b: Point2D) => {
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        ctx.beginPath();
        ctx.moveTo(a.x - dx * 0.4, a.y - dy * 0.4);
        ctx.lineTo(a.x + dx * 2.2, a.y + dy * 2.2);
        ctx.stroke();
      };
      drawRay(corners[0], corners[1]);
      drawRay(corners[3], corners[2]);
      drawRay(corners[0], corners[3]);
      drawRay(corners[1], corners[2]);
      ctx.setLineDash([]);
    }

    // If Affine 3-Point mode is active, draw the dashed red target quad showing where P3 SHOULD be
    if (useAffineOnly) {
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(corners[0].x, corners[0].y);
      ctx.lineTo(corners[1].x, corners[1].y);
      ctx.lineTo(corners[2].x, corners[2].y);
      ctx.lineTo(corners[3].x, corners[3].y);
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw the 4 Draggable Corner Pins P'1 .. P'4
    const pinColors = ['#38bdf8', '#34d399', '#f43f5e', '#fbbf24'];
    const pinLabels = ["P'1 (0,0)", "P'2 (1,0)", "P'3 (1,1)", "P'4 (0,1)"];
    corners.forEach((pt, idx) => {
      ctx.fillStyle = pinColors[idx];
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(
        `${pinLabels[idx]} [${Math.round(pt.x)},${Math.round(pt.y)}]`,
        Math.min(width - 135, Math.max(8, pt.x - 45)),
        pt.y < 180 ? pt.y - 14 : pt.y + 22
      );
    });

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      'DRAG ANY CORNER PIN P’1..P’4 TO SOLVE 8-DOF HOMOGRAPHY H IN REAL TIME',
      16,
      22
    );
  }, [activeTab, corners, homographyData, useAffineOnly, showHints]);

  // Pointer handlers for Tab 2 Corner-Pin Canvas
  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>): Point2D => {
    const canvas = homographyCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = 620 / rect.width;
    const scaleY = 380 / rect.height;
    return {
      x: Math.max(20, Math.min(600, (e.clientX - rect.left) * scaleX)),
      y: Math.max(28, Math.min(360, (e.clientY - rect.top) * scaleY)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasCoords(e);
    let bestIdx: number | null = null;
    let bestDist = 26;
    corners.forEach((c, idx) => {
      const d = Math.hypot(c.x - pt.x, c.y - pt.y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    if (bestIdx !== null) {
      setDraggingCornerIdx(bestIdx);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (draggingCornerIdx === null) return;
    const pt = getCanvasCoords(e);
    setCorners((prev) => {
      const next = [...prev] as [Point2D, Point2D, Point2D, Point2D];
      next[draggingCornerIdx] = pt;
      return next;
    });
  };

  const handlePointerUp = () => {
    setDraggingCornerIdx(null);
  };

  const ins = mvpPipelineData.inspected;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-5 space-y-5">
      {/* Header & Top Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-sky-400">
            <Camera className="w-4 h-4" />
            <span>INTERACTIVE 3D & VISION LAB · CH. 33 CAMERA PROJECTION & PLANAR HOMOGRAPHY</span>
          </div>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            3D Pinhole Camera MVP Pipeline (1/w Divide) & Mocha/AE 8-DOF Planar Homography Lab
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-900 p-1 rounded-lg border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('mvp_camera')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                activeTab === 'mvp_camera'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tab 1: 3D MVP Pipeline & Perspective Divide
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('homography')}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium transition-colors ${
                activeTab === 'homography'
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tab 2: 2D Planar Homography & Corner-Pin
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
            <span>{showHints ? 'Hide Geometry Overlays' : 'Hint Overlay'}</span>
          </button>
        </div>
      </div>

      {/* ====================================================================
          TAB 1: 3D PINHOLE CAMERA MVP PIPELINE (MODEL -> VIEW -> PROJ -> NDC)
         ==================================================================== */}
      {activeTab === 'mvp_camera' && (
        <div className="space-y-5">
          {/* Camera Controls Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">CAMERA YAW & PITCH</span>
                <span className="text-sky-400 font-bold">
                  {camYaw}° / {camPitch}°
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={-80}
                  max={80}
                  value={camYaw}
                  onChange={(e) => setCamYaw(Number(e.target.value))}
                  className="w-full accent-sky-500"
                />
                <input
                  type="range"
                  min={-45}
                  max={65}
                  value={camPitch}
                  onChange={(e) => setCamPitch(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">CAMERA DISTANCE (Z)</span>
                <span className="text-amber-300 font-bold">{camDist.toFixed(1)} m</span>
              </div>
              <input
                type="range"
                min={3.0}
                max={9.0}
                step={0.2}
                value={camDist}
                onChange={(e) => setCamDist(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">VERTICAL FOV</span>
                <span className="text-emerald-400 font-bold">{fovDeg}°</span>
              </div>
              <input
                type="range"
                min={24}
                max={110}
                step={1}
                value={fovDeg}
                onChange={(e) => setFovDeg(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>

            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <div className="text-xs font-mono text-slate-400">PROJECTION MATRIX TYPE</div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setProjMode('perspective')}
                  className={`py-1.5 rounded text-xs font-mono font-semibold border ${
                    projMode === 'perspective'
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Perspective (1/w)
                </button>
                <button
                  type="button"
                  onClick={() => setProjMode('orthographic')}
                  className={`py-1.5 rounded text-xs font-mono font-semibold border ${
                    projMode === 'orthographic'
                      ? 'bg-purple-500/20 border-purple-400 text-purple-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  Orthographic
                </button>
              </div>
            </div>
          </div>

          {/* Side-by-Side: 3D Viewport Canvas & Live 5-Stage Vertex Pipeline Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-950 p-2 flex flex-col items-center">
              <canvas
                ref={mvpCanvasRef}
                className="w-full max-w-[580px] h-auto block rounded-lg"
              />
              <div className="w-full flex flex-wrap items-center justify-between gap-2 px-2 pt-2 text-xs font-mono">
                <span className="text-slate-400">Inspect Cube Vertex:</span>
                <div className="flex flex-wrap gap-1">
                  {CUBE_VERTICES.map((v, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedVertexIdx(idx)}
                      className={`px-2 py-1 rounded text-[11px] border ${
                        selectedVertexIdx === idx
                          ? 'bg-sky-500 text-slate-950 font-bold border-sky-400'
                          : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      V{idx}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Vertex Pipeline Inspector */}
            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2.5 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-sky-400">
                  LIVE 5-STAGE VERTEX PIPELINE: {ins.label}
                </span>
                <span className="text-[11px] text-slate-400">4×4 Homogeneous</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400">
                  1. WORLD SPACE P_world = (x, y, z, 1)
                </div>
                <div className="text-slate-100 font-bold mt-0.5">
                  [{ins.pipeline.worldV.map((n) => n.toFixed(2)).join(', ')}]ᵀ
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-emerald-400">
                  2. VIEW / CAMERA SPACE P_cam = V · P_world
                </div>
                <div className="text-emerald-200 font-bold mt-0.5">
                  [{ins.pipeline.viewV.map((n) => n.toFixed(2)).join(', ')}]ᵀ
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-amber-300">
                  3. CLIP SPACE P_clip = P · P_cam (Notice w_c = -z_cam!)
                </div>
                <div className="text-amber-200 font-bold mt-0.5">
                  [{ins.pipeline.clipV.map((n) => n.toFixed(2)).join(', ')}]ᵀ
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-purple-300">
                  4. PERSPECTIVE DIVIDE NDC = (x_c/w_c, y_c/w_c, z_c/w_c) ∈ [-1, 1]³
                </div>
                <div className="text-purple-200 font-bold mt-0.5">
                  ({ins.pipeline.ndc[0].toFixed(3)}, {ins.pipeline.ndc[1].toFixed(3)},{' '}
                  {ins.pipeline.ndc[2].toFixed(3)})
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-sky-500/15 border border-sky-500/40">
                <div className="text-[10px] text-sky-300">
                  5. VIEWPORT SCREEN PIXELS (580 × 380 Framebuffer)
                </div>
                <div className="text-sky-100 font-bold mt-0.5">
                  (u = {Math.round(ins.pipeline.screen.x)} px, v ={' '}
                  {Math.round(ins.pipeline.screen.y)} px)
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          TAB 2: INTERACTIVE 2D PLANAR HOMOGRAPHY & MOCHA/AE CORNER-PIN SANDBOX
         ==================================================================== */}
      {activeTab === 'homography' && (
        <div className="space-y-4">
          {/* Corner-Pin Presets & Affine vs. Projective Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              {(Object.keys(QUAD_PRESETS) as QuadPresetId[]).map((pid) => (
                <button
                  key={pid}
                  type="button"
                  onClick={() => {
                    setQuadPreset(pid);
                    setCorners(QUAD_PRESETS[pid].points);
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                    quadPreset === pid
                      ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-semibold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {QUAD_PRESETS[pid].name}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setUseAffineOnly((p) => !p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                useAffineOnly
                  ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                  : 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
              }`}
            >
              {useAffineOnly
                ? `⚠ 6-DOF Affine Limit Active (Misses P'3 by ${homographyData.corner3Error.toFixed(1)}px!)`
                : '✓ 8-DOF Projective Homography H Active (Compare vs. 6-DOF Affine)'}
            </button>
          </div>

          {/* Side-by-Side: Draggable Corner-Pin Canvas & Live 3x3 Homography Matrix H */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7 rounded-xl border border-slate-800 bg-slate-950 p-2 flex justify-center">
              <canvas
                ref={homographyCanvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="w-full max-w-[620px] h-auto block cursor-grab active:cursor-grabbing touch-none rounded-lg"
              />
            </div>

            {/* Live 3x3 Homography Matrix H & Inverse H^-1 Readout */}
            <div className="lg:col-span-5 rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-sky-400">
                  LIVE 3×3 PLANAR HOMOGRAPHY MATRIX H (8 DOF)
                </h4>
                <span className="text-[11px] text-emerald-400">h₃₃ = 1.000</span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 p-3 rounded-xl bg-slate-950 border border-slate-800 text-center">
                {homographyData.HNorm.map((row, rIdx) =>
                  row.map((val, cIdx) => {
                    const isPerspRow = rIdx === 2 && cIdx < 2;
                    return (
                      <div
                        key={`${rIdx}-${cIdx}`}
                        className={`p-2 rounded border ${
                          isPerspRow
                            ? 'bg-amber-500/15 border-amber-500/40 text-amber-200 font-bold'
                            : 'bg-slate-900 border-slate-800 text-slate-200'
                        }`}
                      >
                        <div className="text-[10px] text-slate-400">
                          h_{rIdx + 1}
                          {cIdx + 1}
                        </div>
                        <div className="mt-0.5">{val.toFixed(3)}</div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5 text-[11px] text-slate-300 font-sans">
                <div>
                  <strong className="text-amber-300 font-mono">
                    Projective Row [h₃₁, h₃₂, 1]:
                  </strong>{' '}
                  When the screen is tilted in 3D, $h_{31}$ and $h_{32}$ become nonzero, making $w' = h_{31}u + h_{32}v + 1$ vary across the plane so parallel lines converge toward a vanishing horizon!
                </div>
                <div>
                  <strong className="text-emerald-300 font-mono">
                    Inverse Warping (H⁻¹):
                  </strong>{' '}
                  For every screen pixel $(x', y')$ inside the quad, Mocha/AE computes $(u, v) \sim H^{-1}(x', y')$ and samples the source graphic with bilinear interpolation—guaranteeing zero black pixel holes!
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hint Overlay Panel */}
      {showHints && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-amber-200">
          <div>
            <div className="font-mono font-semibold text-amber-300 mb-1">
              1. PINHOLE PERSPECTIVE DIVIDE (1/w):
            </div>
            <MathBlock
              latex={`\\vec{x}_{\\text{clip}} = P \\cdot V \\cdot M \\cdot \\begin{bmatrix}x\\\\y\\\\z\\\\1\\end{bmatrix}, \\quad \\text{NDC} = \\frac{1}{w_c}\\begin{bmatrix}x_c\\\\y_c\\\\z_c\\end{bmatrix}`}
            />
          </div>
          <div>
            <div className="font-mono font-semibold text-amber-300 mb-1">
              2. WHY HOMOGRAPHY HAS 8 DOF (4 CORNERS):
            </div>
            <MathBlock
              latex={`\\lambda\\begin{bmatrix}x'\\\\y'\\\\1\\end{bmatrix} = \\begin{bmatrix}h_{11}&h_{12}&h_{13}\\\\h_{21}&h_{22}&h_{23}\\\\h_{31}&h_{32}&1\\end{bmatrix}\\begin{bmatrix}u\\\\v\\\\1\\end{bmatrix}`}
            />
            <p className="text-[11px] text-amber-100/90 mt-1">
              $9$ matrix entries minus $1$ homogeneous scale factor $= 8$ Degrees of Freedom. Each $(u_i, v_i) \leftrightarrow (x'_i, y'_i)$ corner pair gives $2$ equations, so $4$ corners give $4 \times 2 = 8$ equations!
            </p>
          </div>
          <div>
            <div className="font-mono font-semibold text-amber-300 mb-1">
              3. BACKWARD WARPING VIA H⁻¹:
            </div>
            <p className="text-[11px] text-amber-100/90">
              Forward-mapping source pixels $(u, v) \to H(u, v)$ leaves ugly gaps when a texture is stretched. Backward-mapping every output screen pixel $(x', y') \to H^{-1}(x', y')$ fills 100% of screen pixels cleanly.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
