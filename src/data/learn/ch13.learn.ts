import { LearnPack } from './types';

export const ch13Learn: LearnPack = {
  chapter: 13,
  hook: 'Every program is a CPU repeating one 3-step loop billions of times.',
  analogy:
    'A kitchen: RAM = recipe book, CPU = chef, PC = finger on the current recipe line; fetch = read the line, decode = understand it, execute = do it.',
  tinyExample: 'PC=0 → fetch instruction at address 0 → PC becomes 1.',
  symbols: [
    { symbol: 'PC (Program Counter)', meaning: 'Register holding the memory address of the next instruction to run.' },
    { symbol: 'IR (Instruction Register)', meaning: 'Register holding the instruction bits that were just fetched.' },
    { symbol: 'MAR (Memory Address Register)', meaning: 'Holds the RAM slot number the CPU wants to read or write.' },
    { symbol: 'MDR (Memory Data Register)', meaning: 'Holds the data bytes travelling to or from RAM.' },
    { symbol: 'address bus', meaning: 'Wires that carry the memory location number from CPU to RAM.' },
    { symbol: 'data bus', meaning: 'Wires that carry the actual data or instruction bits between CPU and RAM.' },
  ],
  mistakes: [
    'Mixing up a memory address (the slot number) with the data stored inside that slot.',
    'Forgetting that PC moves on to the next instruction address after fetch.',
  ],
  checks: [
    {
      question: 'What does PC hold?',
      answer: 'the address of the next instruction',
      why: 'PC points to which memory slot the CPU should fetch next.',
    },
    {
      question: 'Which step comes first?',
      answer: 'fetch',
      why: 'The CPU must fetch the instruction from memory before it can decode or execute it.',
    },
  ],
};
