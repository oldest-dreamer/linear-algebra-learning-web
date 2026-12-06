import { LearnPack } from './types';

export const ch16Learn: LearnPack = {
  chapter: 16,
  hook: 'Every function call you write uses the stack.',
  analogy:
    'A stack of cafeteria trays (last on, first off); the calling convention = an agreed handshake; the return address = a sticky note saying "come back here".',
  tinyExample: 'push 5, push 7, pop → you get 7; top is now 5.',
  symbols: [
    { symbol: 'sp (stack pointer)', meaning: 'Register pointing to the current top item on the stack.' },
    { symbol: 'ra (return address)', meaning: 'Holds the instruction address to jump back to when a function finishes.' },
    { symbol: 'frame', meaning: 'A function’s private workspace on the stack for saved registers and local variables.' },
    { symbol: 'push', meaning: 'Move sp down and place a new item on top of the stack.' },
    { symbol: 'pop', meaning: 'Read the top item off the stack and move sp back up.' },
  ],
  mistakes: [
    'Not saving ra on the stack before calling another nested function.',
    'Forgetting the stack grows downward toward lower memory addresses.',
    'Leaving the stack unbalanced (pushing without a matching pop before returning).',
  ],
  checks: [
    {
      question: 'After push 5, push 7, pop, what is on top?',
      answer: '5',
      why: 'The pop removes the most recently pushed value (7), leaving 5 on top.',
    },
    {
      question: 'Why save ra before calling another function?',
      answer: 'the next call would overwrite it and you could not return',
      why: 'There is only one ra register, so a nested call replaces ra with its own return address.',
    },
  ],
};
