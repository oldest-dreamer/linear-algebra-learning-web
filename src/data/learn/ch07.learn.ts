import { LearnPack } from './types';

export const ch07Learn: LearnPack = {
  chapter: 7,
  hook: 'Rotate, scale and flip in games and After Effects are all matrices.',
  analogy:
    'Stretching and rotating a photo printed on a rubber sheet; the matrix columns say where the two arrows i and j land.',
  tinyExample:
    '[[2,0],[0,1]] sends (1,1) to (2,1); [[0,-1],[1,0]] rotates 90° and sends (1,0) to (0,1).',
  symbols: [
    { symbol: 'A (matrix)', meaning: 'A grid of numbers that transforms every vector in space.' },
    { symbol: 'columns', meaning: 'Column 1 shows where i=(1,0) lands; column 2 shows where j=(0,1) lands.' },
    { symbol: 'Ax', meaning: 'Apply transformation matrix A to vector x.' },
    { symbol: 'AB', meaning: 'Chain two transformations together: do B first, then A.' },
  ],
  mistakes: [
    'Assuming AB = BA (rotating then shearing gives a different result than shearing then rotating).',
    'Reading rows instead of columns as the landing spots of the basis vectors.',
  ],
  checks: [
    {
      question: 'Where does (1,0) land under [[0,-1],[1,0]]?',
      answer: '(0,1), the first column',
      why: '(1,0) is the first basis arrow i, so it lands on the first column of the matrix.',
    },
    {
      question: 'Is AB always equal to BA?',
      answer: 'No, order matters',
      why: 'In matrix multiplication AB, transformation B runs first and A runs second.',
    },
  ],
};
