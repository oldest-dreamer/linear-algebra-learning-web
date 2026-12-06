import { LearnPack } from './types';

export const ch15Learn: LearnPack = {
  chapter: 15,
  hook: 'Every if, for and while becomes jumps.',
  analogy:
    'Road signs that reroute you; flags = warning lights left by the last calculation; a loop = running laps.',
  tinyExample:
    'compare 5 and 3 → 5-3=2 (not zero, positive) so Z=0 and a "jump if greater" is taken. 0xFF is -1 signed but 255 unsigned.',
  symbols: [
    { symbol: 'cmp', meaning: 'Subtract two values purely to update the status flags without saving the difference.' },
    { symbol: 'jmp', meaning: 'Unconditional jump: always set PC to the target label.' },
    { symbol: 'je / jne', meaning: 'Jump if equal (Z=1) / Jump if not equal (Z=0).' },
    { symbol: 'jg (signed)', meaning: 'Jump if greater using signed two’s complement comparison.' },
    { symbol: 'ja (unsigned)', meaning: 'Jump if above using unsigned comparison.' },
    { symbol: 'Z N C V flags', meaning: 'Zero, Negative, Carry, and Overflow lights set by the ALU.' },
  ],
  mistakes: [
    'Using a signed jump (like jg/jl) on unsigned data, or an unsigned jump (ja/jb) on signed data.',
    'Off-by-one loop counts from mixing up < and <= in the loop exit jump.',
  ],
  checks: [
    {
      question: 'Is 0xFF as 8-bit signed positive or negative?',
      answer: 'negative, -1',
      why: 'In 8-bit two’s complement, all bits 1 (11111111) represents -1.',
    },
    {
      question: 'After cmp 5,3, is Z set?',
      answer: 'No, the result 2 is not zero',
      why: 'The Zero flag Z turns 1 only when the subtraction result is 0.',
    },
  ],
};
