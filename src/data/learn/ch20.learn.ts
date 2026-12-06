import { LearnPack } from './types';

export const ch20Learn: LearnPack = {
  chapter: 20,
  hook: 'The determinant says whether a transformation squashes your image flat.',
  analogy:
    "How much a stamp's area is scaled by the transformation; negative means it was flipped like a mirror.",
  tinyExample:
    'det [[2,0],[0,3]] = 6; det [[1,2],[2,4]] = 4-4 = 0 (flattened to a line). Cramer: x = det(Ax)/det(A).',
  symbols: [
    { symbol: 'det(A) or |A|', meaning: 'The area (2D) or volume (3D) scaling factor of matrix A.' },
    { symbol: 'ad - bc', meaning: 'The determinant formula for a 2×2 matrix [[a,b],[c,d]].' },
    { symbol: 'signed area', meaning: 'Area with a + or - sign: a negative sign means the space was flipped inside-out.' },
  ],
  mistakes: [
    'Assuming det(A+B) = det(A)+det(B) (determinants multiply as det(AB) = det(A)det(B), not across addition).',
    'Forgetting that det=0 means space was squashed flat and the matrix has no inverse.',
  ],
  checks: [
    {
      question: 'det [[3,1],[2,4]]?',
      answer: '10',
      why: 'ad - bc = (3×4) - (1×2) = 12 - 2 = 10.',
    },
    {
      question: 'What does det=0 tell you?',
      answer: 'the matrix flattens space and has no inverse',
      why: 'Area scales by 0, meaning information was lost and cannot be reversed.',
    },
  ],
};
