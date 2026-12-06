import { LearnPack } from './types';

export const ch17Learn: LearnPack = {
  chapter: 17,
  hook: 'Seeing what the compiler really produces turns you into a faster programmer.',
  analogy:
    '-O2 = a good editor who shortens a sentence but keeps the meaning; struct padding = gaps in a seating row so everyone sits at the right spot.',
  tinyExample:
    'x*8 becomes shift left by 3; struct{char a; int b;} is usually 8 bytes, not 5.',
  symbols: [
    { symbol: '-O0 / -O2 / -O3', meaning: 'Compiler flags choosing between unoptimized debug code (-O0) and fast optimized machine code (-O2, -O3).' },
    { symbol: 'shl', meaning: 'Shift bits left: shifting left by k bits multiplies by 2^k in a single cycle.' },
    { symbol: 'padding', meaning: 'Unused empty bytes inserted inside a struct so fields start on aligned memory boundaries.' },
    { symbol: 'alignment', meaning: 'Rule that a 4-byte int should start at a memory address divisible by 4.' },
    { symbol: 'sizeof', meaning: 'Total number of bytes a variable or struct takes in memory, including padding.' },
  ],
  mistakes: [
    'Assuming one C++ line always turns into one machine instruction.',
    'Ignoring struct alignment and summing field sizes by hand without counting padding bytes.',
  ],
  checks: [
    {
      question: 'x*16 as a shift?',
      answer: 'shift left by 4',
      why: '16 is 2^4, so shifting left by 4 bits multiplies x by 16.',
    },
    {
      question: 'Typical size of struct{char; int}?',
      answer: '8 bytes, 3 bytes of padding',
      why: '1 byte for char + 3 padding bytes so the 4-byte int starts at offset 4 = 8 bytes total.',
    },
  ],
};
