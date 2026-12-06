import { LearnPack } from './types';

export const ch06Learn: LearnPack = {
  chapter: 6,
  hook: 'A "basis" is the smallest set of directions that can reach everywhere.',
  analogy:
    'A toy robot with two buttons; every place it can reach by pressing them is the span.',
  tinyExample:
    'i=(1,0), j=(0,1): 3i+2j=(3,2). (1,2) and (2,4) lie on one line, so they only span a line.',
  symbols: [
    { symbol: 'c1, c2 (scalars)', meaning: 'Number weights that tell you how much of each vector to mix in.' },
    { symbol: 'span{v, w}', meaning: 'Every point you can reach by combining c1·v + c2·w.' },
    { symbol: 'basis', meaning: 'A minimal set of independent vectors that reaches the entire space.' },
    { symbol: 'independent', meaning: 'No vector in the group is a scaled copy or combination of the others.' },
  ],
  mistakes: [
    'Thinking more vectors always means more span (extra vectors on the same line add zero new directions).',
    'Calling any set of vectors a basis without checking if one vector is redundant.',
  ],
  checks: [
    {
      question: '2(1,0)+3(0,1)?',
      answer: '(2,3)',
      why: '2(1,0) = (2,0) and 3(0,1) = (0,3), which add up to (2,3).',
    },
    {
      question: 'Do (1,2) and (2,4) span the whole plane?',
      answer: 'No, only a line',
      why: '(2,4) is just 2 times (1,2), so both arrows point along the exact same line.',
    },
  ],
};
