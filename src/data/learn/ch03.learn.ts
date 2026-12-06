import { LearnPack } from './types';

export const ch03Learn: LearnPack = {
  chapter: 3,
  hook: 'Databases, filters and type systems are sets and functions.',
  analogy:
    'Sets = friend groups (Venn = overlapping groups); function = vending machine: one button, exactly one snack.',
  tinyExample:
    'A={1,2,3}, B={3,4}: A∪B={1,2,3,4}, A∩B={3}; f(x)=x+2 gives f(5)=7.',
  symbols: [
    { symbol: '∈ (member of)', meaning: 'One item lives inside a set, like 2 ∈ {1,2,3}.' },
    { symbol: '⊆ (subset)', meaning: 'Every item in the first set also lives in the second set.' },
    { symbol: '∪ (union)', meaning: 'All items that are in either set, combined without duplicates.' },
    { symbol: '∩ (intersection)', meaning: 'Only the items that appear in both sets at the same time.' },
    { symbol: '⇒ (implies)', meaning: 'If the left statement holds, then the right statement must hold.' },
    { symbol: '∀ (for all)', meaning: 'The rule works for every single item in the group.' },
    { symbol: '∃ (there exists)', meaning: 'At least one item in the group satisfies the rule.' },
    { symbol: 'f: A → B', meaning: 'A function f that takes an input from set A and returns an output in set B.' },
  ],
  mistakes: [
    'Mixing ∈ (one element inside a set) with ⊆ (one set inside another set).',
    'Thinking "if P then Q" is false when P is false (it is true).',
    'Confusing one-to-one (no two inputs share an output) with onto (every target output gets hit).',
  ],
  checks: [
    {
      question: 'A∩B for A={1,2,3}, B={3,4}?',
      answer: '{3}',
      why: '3 is the only number that belongs to both set A and set B.',
    },
    {
      question: 'f(x)=x+2, f(5)?',
      answer: '7',
      why: 'Replace x with 5 to get 5+2 = 7.',
    },
  ],
};
