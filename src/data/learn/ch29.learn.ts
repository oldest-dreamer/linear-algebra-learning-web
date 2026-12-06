import { LearnPack } from './types';

export const ch29Learn: LearnPack = {
  chapter: 29,
  hook: 'The same loop can run 10× slower just from the order you read memory.',
  analogy:
    'Desk = L1, bookshelf = L2, library = RAM; you grab a whole page (cache line), not one word.',
  tinyExample:
    '64-byte line → 6 offset bits; AMAT = hit time + miss rate × penalty = 1 + 0.05×100 = 6 cycles.',
  symbols: [
    { symbol: 'Tag | Index | Offset', meaning: 'How a memory address splits: Offset picks the byte in the line, Index picks the cache set, Tag verifies which block is stored.' },
    { symbol: 'hit', meaning: 'The requested data is already sitting in fast cache memory.' },
    { symbol: 'miss', meaning: 'The data is not in cache, forcing a slower fetch from a lower memory level.' },
    { symbol: 'AMAT', meaning: 'Average Memory Access Time = Hit Time + (Miss Rate × Miss Penalty).' },
    { symbol: 'row-major', meaning: 'Storing a 2D grid row-by-row in memory so neighbors in the same row sit right next to each other.' },
  ],
  mistakes: [
    'Looping column-first over a row-major array, which jumps across memory and wastes every cache line.',
    'Mixing up the roles of tag, index, and offset bits when splitting an address.',
  ],
  checks: [
    {
      question: 'Offset bits for a 32-byte line?',
      answer: '5',
      why: '2^5 = 32, so 5 bits are needed to pick any of the 32 bytes inside the cache line.',
    },
    {
      question: 'AMAT with hit 2, miss rate 0.1, penalty 50?',
      answer: '7 cycles',
      why: 'AMAT = 2 + (0.1 × 50) = 2 + 5 = 7 cycles.',
    },
  ],
};
