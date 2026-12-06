import { LearnPack } from './types';

export const ch11Learn: LearnPack = {
  chapter: 11,
  hook: 'The ALU is the calculator inside every CPU.',
  analogy:
    'A calculator chip with a menu of operations; subtract = add the negative (odometer rolling backwards); flags = warning lights.',
  tinyExample:
    '5-3 in 4 bits: -3 = 1101; 0101+1101 = 10010 → drop the extra bit → 0010 = 2.',
  symbols: [
    { symbol: 'Z (zero)', meaning: 'Flag turns 1 when the result is all zeros.' },
    { symbol: 'N (negative)', meaning: 'Flag copies the leftmost sign bit of the result.' },
    { symbol: 'C (carry)', meaning: 'Unsigned carry-out flag from the leftmost bit.' },
    { symbol: 'V (overflow)', meaning: 'Signed overflow flag: turns 1 when two same-sign numbers produce the opposite sign.' },
    { symbol: "two's complement", meaning: 'Flip all bits and add 1 to turn a binary number into its negative.' },
  ],
  mistakes: [
    'Confusing carry C (unsigned wrap-around) with overflow V (signed range exceeded).',
  ],
  checks: [
    {
      question: "Two's complement of 0010 in 4 bits?",
      answer: '1110 = -2',
      why: 'Flip 0010 to get 1101, then add 1 to get 1110 (-8 + 4 + 2 + 0 = -2).',
    },
    {
      question: '4-bit 0111+0001 = 1000: which flag warns of signed overflow?',
      answer: 'V',
      why: 'Adding two positive 4-bit numbers (+7 + +1) flipped the sign bit to 1 (-8), triggering signed overflow V.',
    },
  ],
};
