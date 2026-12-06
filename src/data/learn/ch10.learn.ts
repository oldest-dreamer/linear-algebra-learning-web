import { LearnPack } from './types';

export const ch10Learn: LearnPack = {
  chapter: 10,
  hook: 'A CPU adds numbers using nothing but tiny gates.',
  analogy:
    'Half-adder = two friends adding two coins: one writes the sum, one holds the carry; a MUX = a railway switch picking one track.',
  tinyExample:
    '1+1 → sum 0 (XOR), carry 1 (AND); full adder 1+1+1 → sum 1, carry 1.',
  symbols: [
    { symbol: 'AND / OR / XOR gate shapes', meaning: 'Hardware symbols wired together to compute logic from input wires.' },
    { symbol: 'S (sum)', meaning: 'The current column bit produced by adding the inputs (computed with XOR).' },
    { symbol: 'Cin', meaning: 'Carry-in bit arriving from the column on the right.' },
    { symbol: 'Cout', meaning: 'Carry-out bit sent to the next column on the left.' },
    { symbol: 'select line', meaning: 'Control wires on a multiplexer (MUX) that choose which input passes through.' },
  ],
  mistakes: [
    'Forgetting the carry-in bit when chaining 1-bit adders into a multi-bit adder.',
    'Mixing up the sum output (XOR) and the carry output (AND).',
  ],
  checks: [
    {
      question: '1+0+1 in a full adder: sum and carry?',
      answer: 'sum 0, carry 1',
      why: '1+0+1 equals 2 in decimal, which is 10 in binary (carry 1, sum 0).',
    },
    {
      question: '4-to-1 MUX with select=10 (binary): which input comes out?',
      answer: 'I2',
      why: 'Binary 10 equals decimal 2, so the multiplexer routes input I2 to the output.',
    },
  ],
};
