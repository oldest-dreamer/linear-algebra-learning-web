import { LearnPack } from './types';

export const ch02Learn: LearnPack = {
  chapter: 2,
  hook: 'Every if-statement, search filter and circuit is a yes/no rule.',
  analogy:
    'A club bouncer: AND = need ID and ticket; OR = either is enough; NOT = flips the answer.',
  tinyExample: 'A=1, B=0: A AND B=0, A OR B=1, NOT A=0, A XOR B=1.',
  symbols: [
    { symbol: '∧ (AND)', meaning: 'Output is 1 only when both inputs are 1.' },
    { symbol: '∨ (OR)', meaning: 'Output is 1 when at least one input is 1.' },
    { symbol: '¬ (NOT)', meaning: 'Flips the input: 1 becomes 0, and 0 becomes 1.' },
    { symbol: '⊕ (XOR)', meaning: 'Output is 1 when the two inputs are different.' },
    { symbol: '1 = true', meaning: 'Yes, ON, or condition passed.' },
    { symbol: '0 = false', meaning: 'No, OFF, or condition failed.' },
  ],
  mistakes: [
    'Treating everyday "or" as exclusive (in logic, A OR B is still 1 when both A and B are 1).',
    'Forgetting operator order: NOT binds first, then AND, then OR.',
  ],
  checks: [
    {
      question: 'NOT(1 AND 0)?',
      answer: '1',
      why: '1 AND 0 is 0, and NOT(0) flips it to 1.',
    },
    {
      question: 'When is A OR B false?',
      answer: 'only when both are 0',
      why: 'OR needs at least one 1 to be true, so A=0 and B=0 is the only false row.',
    },
  ],
};
