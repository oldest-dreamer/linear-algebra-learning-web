import { LearnPack } from './types';

export const ch04Learn: LearnPack = {
  chapter: 4,
  hook: 'Apps use recursion and graphs for maps, friend networks and file folders.',
  analogy:
    'Dominoes (induction); Russian nesting dolls (recursion); friend network drawn as dots and lines (graph).',
  tinyExample: '1+2+3+4 = 4·5/2 = 10; factorial(3) = 3 × factorial(2).',
  symbols: [
    { symbol: 'n', meaning: 'A whole-number step index, like 1, 2, 3, or 4.' },
    { symbol: 'P(n)', meaning: 'The claim we want to check at step number n.' },
    { symbol: 'Σ (sum)', meaning: 'Add up a sequence of terms one after another.' },
    { symbol: 'n! (factorial)', meaning: 'Multiply all whole numbers from 1 up to n (for example, 3! = 3×2×1 = 6).' },
    { symbol: 'V (vertices)', meaning: 'The set of dots or nodes in a graph.' },
    { symbol: 'E (edges)', meaning: 'The set of connecting lines between vertices in a graph.' },
  ],
  mistakes: [
    'Forgetting the base case (the first domino must be pushed over before any chain reaction works).',
    'Assuming what you want to prove for n+1 instead of starting from n and building to n+1.',
    'Writing a recursion that never reaches the base case.',
  ],
  checks: [
    {
      question: 'Use n(n+1)/2 for n=4.',
      answer: '10',
      why: '4×(4+1)/2 = 4×5/2 = 20/2 = 10.',
    },
    {
      question: 'What happens if recursion has no base case?',
      answer: 'it never stops and the stack overflows',
      why: 'Each call adds a new stack frame in memory until the program runs out of stack space.',
    },
  ],
};
