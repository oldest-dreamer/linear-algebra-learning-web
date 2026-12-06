import { LearnPack } from './types';

export const ch36Learn: LearnPack = {
  chapter: 36,
  hook: 'You can now follow one pixel from the screen down to a transistor.',
  analogy:
    "A photo's journey through layers of a building; each floor is a chapter you already mastered.",
  tinyExample:
    'one pixel: color matrix (Ch 23) → camera projection (Ch 33) → machine instructions (Ch 14) → gates and adders (Ch 10-11).',
  symbols: [
    { symbol: 'layer', meaning: 'One level of the stack, such as math, C++/Python code, assembly, or logic gates.' },
    { symbol: 'pipeline', meaning: 'The end-to-end chain that transforms 3D math and color into lit pixels on hardware.' },
    { symbol: 'abstraction', meaning: 'How each higher floor builds cleanly on top of the hardware floor below it.' },
  ],
  mistakes: [
    'Treating math, software, and hardware layers as unrelated subjects instead of one connected stack.',
    'Skipping the layer in between when debugging a visual or performance issue.',
  ],
  checks: [
    {
      question: 'Which chapter covers the math that projects 3D points onto the screen?',
      answer: 'Ch 33',
      why: 'Chapter 33 covers 3D pinhole camera projection, perspective divide, and planar homography.',
    },
    {
      question: 'Which chapters cover the adders and ALU that do the math in silicon?',
      answer: 'Ch 10 and 11',
      why: 'Chapter 10 builds logic gates and adders, and Chapter 11 combines them into a full ALU.',
    },
  ],
};
