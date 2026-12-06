import { LearnPack } from './types';

export const ch21Learn: LearnPack = {
  chapter: 21,
  hook: 'Best-fit lines in data science and AI are least squares.',
  analogy:
    'A shadow = projection; Gram-Schmidt = straightening tilted rulers until they are perpendicular; the best-fit line = the one closest to all points overall.',
  tinyExample:
    'project (3,4) onto the x-axis → (3,0); the error (0,4) is perpendicular to the x-axis.',
  symbols: [
    { symbol: '⟂ (perpendicular)', meaning: 'Meeting at a 90° right angle (dot product equals 0).' },
    { symbol: 'proj', meaning: 'The closest shadow of a vector onto a line or subspace.' },
    { symbol: 'error e', meaning: 'The leftover gap vector between the target b and its projection p (e = b - Ax̂).' },
    { symbol: 'AᵀA x̂ = Aᵀb', meaning: 'The normal equations that find the best-fit weights x̂.' },
    { symbol: 'Q, R', meaning: 'A = QR factorization where Q has orthonormal columns and R is upper triangular.' },
  ],
  mistakes: [
    'Forgetting the error vector e must be perpendicular to the column space.',
    'Mixing up AᵀA and AAᵀ when setting up the normal equations.',
  ],
  checks: [
    {
      question: 'Project (5,2) onto the x-axis.',
      answer: '(5,0)',
      why: 'Dropping straight down to the x-axis keeps x=5 and zeroes out y.',
    },
    {
      question: 'In least squares, the error vector is ___ to the column space.',
      answer: 'perpendicular',
      why: 'The shortest path from a point to a subspace always meets that subspace at a 90° angle.',
    },
  ],
};
