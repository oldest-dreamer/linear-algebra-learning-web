import { LearnPack } from './types';

export const ch19Learn: LearnPack = {
  chapter: 19,
  hook: 'Rank tells you how much information a matrix really carries.',
  analogy:
    'A matrix is a machine: column space = everything it can output; null space = the inputs it squashes to zero (its blind spot).',
  tinyExample:
    'A=[[1,2],[2,4]] has rank 1; (2,-1) is in the null space since 1·2+2·(-1)=0 and 2·2+4·(-1)=0.',
  symbols: [
    { symbol: 'C(A) (column space)', meaning: 'All vectors that can be built by combining the columns of A (all possible outputs Ax).' },
    { symbol: 'N(A) (null space)', meaning: 'All input vectors x that get crushed to zero: Ax = 0.' },
    { symbol: 'rank r', meaning: 'The number of independent pivot columns (true dimensions of the output).' },
    { symbol: 'R (reduced form)', meaning: 'The cleaned-up row-reduced matrix that makes pivots and free columns visible.' },
  ],
  mistakes: [
    'Thinking rank equals the total number of columns (only independent pivot columns count).',
    'Thinking the null space can be completely empty (it always contains at least the zero vector).',
  ],
  checks: [
    {
      question: 'Rank of [[1,2],[2,4]]?',
      answer: '1',
      why: 'Row 2 is 2 times row 1 (and column 2 is 2 times column 1), so there is only 1 independent direction.',
    },
    {
      question: 'Is (2,-1) in the null space of that matrix?',
      answer: 'Yes, A times it gives (0,0)',
      why: '1(2)+2(-1)=0 and 2(2)+4(-1)=0, so the matrix sends (2,-1) to (0,0).',
    },
  ],
};
