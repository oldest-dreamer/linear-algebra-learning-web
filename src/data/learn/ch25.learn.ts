import { LearnPack } from './types';

export const ch25Learn: LearnPack = {
  chapter: 25,
  hook: 'Every smooth animation curve and font outline is a Bezier.',
  analogy:
    'An integral = filling a tank bucket by bucket; a Bezier = a rubber band pulled by handles that it does not touch.',
  tinyExample:
    '2 m/s for 3 s → area 6 m (∫₀³ 2 dt = 6); lerp(0,10,0.3)=3.',
  symbols: [
    { symbol: '∫', meaning: 'Integral sign: add up all the thin slices of area under a curve.' },
    { symbol: 'dt', meaning: 'A tiny slice of time width for each rectangle.' },
    { symbol: 'lerp', meaning: 'Linear interpolation: blend smoothly from start A to end B using (1-t)A + tB.' },
    { symbol: 'control points P0-P3', meaning: 'Start point P0, two handle magnets P1 and P2, and end point P3 of a cubic Bezier.' },
    { symbol: 't from 0 to 1', meaning: 'Progress fraction along the curve: 0 is the start, 0.5 is halfway, 1 is the end.' },
  ],
  mistakes: [
    'Thinking the inner Bezier handles P1 and P2 lie on the curve (they pull the curve like magnets from the outside).',
    'Forgetting that area below the horizontal axis counts as negative in a signed integral.',
  ],
  checks: [
    {
      question: '4 m/s for 5 s → distance?',
      answer: '20 m',
      why: 'Area under the speed curve is height × width = 4 × 5 = 20 m.',
    },
    {
      question: 'lerp(10,20,0.5)?',
      answer: '15',
      why: 't=0.5 is halfway between 10 and 20, which is 15.',
    },
  ],
};
