import { LearnPack } from './types';

export const ch33Learn: LearnPack = {
  chapter: 33,
  hook: 'This is how AR apps and After Effects pin a sticker onto a moving wall.',
  analogy:
    'A pinhole camera: far things look smaller; a homography = corner-pinning a photo onto a flat wall.',
  tinyExample:
    "x' = f·X/Z: f=1, X=2, Z=4 → 0.5; at Z=8 → 0.25 (farther = smaller).",
  symbols: [
    { symbol: 'f (focal length)', meaning: 'Distance from the pinhole to the image plane (controls zoom).' },
    { symbol: '(X, Y, Z)', meaning: '3D position of a point in front of the camera, where Z is depth.' },
    { symbol: '(x′, y′)', meaning: '2D projected coordinates where the point lands on the flat screen.' },
    { symbol: 'H (3×3 homography)', meaning: 'A 3×3 matrix that maps points from one flat plane to another flat plane.' },
    { symbol: 'w divide', meaning: 'Perspective division: divide the first two homogeneous coordinates by the third coordinate w (or depth Z).' },
  ],
  mistakes: [
    'Forgetting to divide by depth Z (or homogeneous coordinate w) at the end of projection.',
    'Using a planar homography to track a curved or bumpy non-flat surface.',
  ],
  checks: [
    {
      question: 'f=2, X=3, Z=6 → x′?',
      answer: '1',
      why: "x′ = f·X/Z = (2 × 3) / 6 = 6 / 6 = 1.",
    },
    {
      question: 'How many point pairs fix a homography?',
      answer: '4, giving 8 equations for 8 unknowns',
      why: 'Each 2D corner pair gives 2 equations (for x′ and y′), so 4 corners solve all 8 degrees of freedom in H.',
    },
  ],
};
