import { LearnPack } from './types';

export const ch05Learn: LearnPack = {
  chapter: 5,
  hook: 'Every game character, arrow and force is a vector.',
  analogy: 'Walking directions: "3 blocks east, 2 blocks north".',
  tinyExample:
    'v=(3,2), w=(1,4): v+w=(4,6); 2v=(6,4); length of (3,4)=√(9+16)=5.',
  symbols: [
    { symbol: 'v⃗ (vector)', meaning: 'An arrow with both a direction and a length (or a list of coordinates).' },
    { symbol: '(x, y) components', meaning: 'How far the arrow goes horizontally (x) and vertically (y).' },
    { symbol: '‖v‖ (length)', meaning: 'The straight-line distance from the tail to the tip, found with √(x² + y²).' },
    { symbol: 'scalar', meaning: 'A plain single number that stretches, shrinks, or flips a vector.' },
  ],
  mistakes: [
    'Confusing a fixed dot in space (a point) with a movement arrow (a vector).',
    'Adding the lengths of two vectors instead of adding their components first.',
  ],
  checks: [
    {
      question: '(2,1)+(3,5)?',
      answer: '(5,6)',
      why: 'Add the x parts (2+3=5) and add the y parts (1+5=6).',
    },
    {
      question: 'Length of (3,4)?',
      answer: '5',
      why: '√(3² + 4²) = √(9 + 16) = √25 = 5.',
    },
  ],
};
