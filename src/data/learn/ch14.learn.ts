import { LearnPack } from './types';

export const ch14Learn: LearnPack = {
  chapter: 14,
  hook: 'Assembly is the real language the CPU understands.',
  analogy:
    'Registers = your hands (few and fast); RAM = a shelf (many and slower); each instruction = one tiny recipe step.',
  tinyExample:
    'addi x5,x0,7 then add x6,x5,x5 → x6 = 14. Little-endian: 0x12345678 is stored as 78 56 34 12.',
  symbols: [
    { symbol: 'x0-x31 / rax', meaning: 'Named fast registers built directly inside the CPU core (x0 is always 0 in RISC-V).' },
    { symbol: 'addi', meaning: 'Add an immediate constant number to a register.' },
    { symbol: 'add', meaning: 'Add two registers together and store the result in a destination register.' },
    { symbol: 'lw', meaning: 'Load word: copy 4 bytes from RAM into a register.' },
    { symbol: 'sw', meaning: 'Store word: copy 4 bytes from a register out to RAM.' },
    { symbol: '0x hex', meaning: 'Base-16 hexadecimal notation where two hex digits equal one byte.' },
  ],
  mistakes: [
    'Forgetting little-endian byte order (the least significant byte sits at the lowest memory address).',
    'Mixing a register value with the memory contents at the address it points to.',
  ],
  checks: [
    {
      question: 'After the two instructions, x6?',
      answer: '14',
      why: 'x5 becomes 0 + 7 = 7, and then x6 becomes 7 + 7 = 14.',
    },
    {
      question: 'First byte (lowest address) of 0x12345678 in little-endian?',
      answer: '0x78',
      why: 'Little-endian stores the least significant byte (78) at the lowest memory address.',
    },
  ],
};
