import { LearnPack } from './types';

export const ch18Learn: LearnPack = {
  chapter: 18,
  hook: 'Computers solve thousands of equations at once this way.',
  analogy:
    'Two shopping puzzles; subtract one from the other to make a variable disappear.',
  tinyExample:
    'x+y=3 and 2x+y=5: row2 - 2·row1 gives -y=-1 so y=1, then x=2; the multiplier 2 is stored in L.',
  symbols: [
    { symbol: 'pivot', meaning: 'The non-zero leading number used to clear out entries below it in that column.' },
    { symbol: 'multiplier l21', meaning: 'How many copies of row 1 you subtract from row 2 to zero out the entry.' },
    { symbol: 'A = LU', meaning: 'Splits matrix A into L (lower triangular multipliers) times U (upper triangular pivots).' },
    { symbol: 'P (row swap)', meaning: 'A permutation matrix that records which rows were swapped.' },
    { symbol: 'A⁻¹', meaning: 'The inverse matrix that undoes A so that A⁻¹A = I.' },
  ],
  mistakes: [
    'Not applying the row operation to the right-hand side vector b as well.',
    'Trying to divide by a zero pivot instead of swapping in a non-zero row below it.',
  ],
  checks: [
    {
      question: 'Solve x+2y=5 and x-y=2.',
      answer: 'y=1, x=3',
      why: 'Subtracting equation 2 from equation 1 gives 3y=3 so y=1, and x = 2+y = 3.',
    },
    {
      question: 'What do you do when a pivot is 0?',
      answer: 'swap rows, giving P',
      why: 'Swapping with a lower row that has a non-zero entry puts a valid pivot in place.',
    },
  ],
};
