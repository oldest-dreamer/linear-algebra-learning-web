import { LearnPack } from './types';

export const ch01Learn: LearnPack = {
  chapter: 1,
  hook: 'Every photo, song and app on your phone is just ON/OFF switches.',
  analogy:
    'A row of 8 light switches; each switch is worth double the one on its right (1,2,4,8...).',
  tinyExample:
    "101 in binary = 4+0+1 = 5. In 4 bits, 1101 means 13 unsigned or -3 signed (two's complement).",
  symbols: [
    { symbol: '0 / 1', meaning: 'A single OFF (0) or ON (1) switch state.' },
    { symbol: 'bit', meaning: 'One binary digit holding either 0 or 1.' },
    { symbol: 'byte (8 bits)', meaning: 'A group of 8 bits working together as one unit.' },
    { symbol: '0b prefix (binary)', meaning: 'Marks a base-2 binary number, like 0b1101.' },
    { symbol: '0x prefix (hex)', meaning: 'Marks a base-16 hexadecimal number, where each digit packs 4 bits.' },
    { symbol: '& (AND)', meaning: 'Keeps a bit ON only when both input bits are 1.' },
    { symbol: '| (OR)', meaning: 'Turns a bit ON when at least one input bit is 1.' },
    { symbol: '^ (XOR)', meaning: 'Turns a bit ON when the two input bits are different.' },
    { symbol: '~ (NOT)', meaning: 'Flips every bit: 0 becomes 1, and 1 becomes 0.' },
    { symbol: '<< (shift left)', meaning: 'Slides all bits to the left and fills empty right spots with 0.' },
  ],
  mistakes: [
    'Mixing up 0b (binary) and 0x (hexadecimal) numbers.',
    'Forgetting the same bits can mean different numbers depending on signed vs unsigned interpretation.',
    'Ignoring overflow when a result needs more bits than the register holds.',
  ],
  checks: [
    {
      question: 'What is binary 1101 as an unsigned decimal?',
      answer: '13',
      why: '8+4+0+1 = 13',
    },
    {
      question: 'What is 6 & 3 (0110 AND 0011)?',
      answer: '0010 = 2',
      why: 'only bits on in both stay on',
    },
  ],
};
