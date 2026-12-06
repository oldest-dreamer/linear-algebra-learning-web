import { LearnPack } from './types';

export const ch32Learn: LearnPack = {
  chapter: 32,
  hook: 'A compiler is a translator that also rewrites your code to be faster.',
  analogy:
    'Translating a book: split into words (lexer), grammar tree (parser), simplified meaning (IR), an editor (optimizer), write in the new language (code generator); register allocation = who gets the few desks.',
  tinyExample:
    '2+3*4 → multiply first → 14; constant folding turns 3*4 into 12 at compile time.',
  symbols: [
    { symbol: 'token', meaning: 'A single word, number, or operator cut out of the source code by the lexer.' },
    { symbol: 'AST', meaning: 'Abstract Syntax Tree: a tree showing which operations belong inside which.' },
    { symbol: 'SSA IR', meaning: 'Static Single Assignment Intermediate Representation: simplified step-by-step code where every variable is assigned once.' },
    { symbol: 'constant folding', meaning: 'Computing fixed constant math (like 3*4 = 12) at compile time instead of at runtime.' },
    { symbol: 'register allocation', meaning: 'Assigning variables to the limited set of real CPU registers.' },
  ],
  mistakes: [
    'Ignoring operator precedence (multiplication binds tighter than addition in the AST).',
    'Thinking IR is the same thing as final machine assembly.',
  ],
  checks: [
    {
      question: 'Value of 2*3+4?',
      answer: '10',
      why: 'Multiplication runs first (2×3 = 6), and then 6+4 = 10.',
    },
    {
      question: 'What is constant folding?',
      answer: 'doing constant math at compile time, e.g. 3*4 becomes 12',
      why: 'The compiler pre-calculates known constants so the CPU does not waste time calculating them at runtime.',
    },
  ],
};
