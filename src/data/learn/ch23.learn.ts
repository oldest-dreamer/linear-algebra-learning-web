import { LearnPack } from './types';

export const ch23Learn: LearnPack = {
  chapter: 23,
  hook: 'SVD compresses images; color matrices and blur kernels drive DaVinci Resolve and photo filters.',
  analogy:
    'Any matrix = rotate, stretch, rotate again (a circle becomes an ellipse); keep only the biggest stretches to compress.',
  tinyExample:
    'diag(3,1) turns the unit circle into an ellipse with radii 3 and 1; a 3×3 box blur uses nine weights of 1/9.',
  symbols: [
    { symbol: 'UΣVᵀ', meaning: 'SVD factorization: rotate by Vᵀ, stretch axes by diagonal Σ, and rotate by U.' },
    { symbol: 'σ (singular values)', meaning: 'The non-negative stretch lengths along the ellipse axes (σ1 ≥ σ2 ≥ 0).' },
    { symbol: 'rank-k', meaning: 'Keeping only the top k largest singular value layers to compress an image.' },
    { symbol: '3×3 color matrix', meaning: 'Mixes incoming (R, G, B) channels into new graded (R′, G′, B′) colors.' },
    { symbol: 'kernel', meaning: 'A small grid of weights (like 3×3) slid across every pixel to blur or sharpen an image.' },
  ],
  mistakes: [
    'Mixing up singular values σ (always non-negative lengths from AᵀA) with eigenvalues λ.',
    'Letting weights in a blur kernel not add to 1, which makes the whole image brighter or darker.',
  ],
  checks: [
    {
      question: 'Singular values of diag(3,1)?',
      answer: '3 and 1',
      why: 'The matrix stretches the unit circle along the axes by factors of 3 and 1.',
    },
    {
      question: 'Each weight in an equal 3×3 blur?',
      answer: '1/9',
      why: 'There are 9 equal cells in a 3×3 grid, and 9 × (1/9) = 1 so average brightness stays unchanged.',
    },
  ],
};
