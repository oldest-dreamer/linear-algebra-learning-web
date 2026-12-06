import { LearnPack } from './types';

export const ch34Learn: LearnPack = {
  chapter: 34,
  hook: 'Any sound, wave or shape can be built from simple rotating circles.',
  analogy:
    'A complex number = an arrow on a map (scale and rotate); e^{iθ} = a point walking around a circle; Fourier = stacking many pure notes (or circles) to build a complicated wave.',
  tinyExample:
    'i² = -1; (1+i)·i = i + i² = -1 + i (a 90° turn); square wave ≈ sin x + sin3x/3 + sin5x/5.',
  symbols: [
    { symbol: 'i', meaning: 'The imaginary unit defined by i² = -1 (multiplying by i rotates 90° counterclockwise).' },
    { symbol: 'a + bi', meaning: 'A complex number with horizontal real part a and vertical imaginary part b.' },
    { symbol: 'e^{iθ}', meaning: 'Euler’s formula: cosθ + i·sinθ, a point on the unit circle at angle θ.' },
    { symbol: 'Σ', meaning: 'Sum that stacks all the rotating circle harmonics together.' },
    { symbol: 'harmonics', meaning: 'Pure sine/cosine waves at integer multiples of the base frequency (1f, 2f, 3f...).' },
    { symbol: 'Gibbs ringing', meaning: 'The ~9% overshoot ears that appear near a sharp jump when summing a finite number of sine waves.' },
  ],
  mistakes: [
    'Treating i like a normal variable and forgetting that i·i turns into -1.',
    'Mixing degrees and radians inside Euler’s formula e^{iθ}.',
    'Thinking Gibbs ringing is a code bug (it is a natural property of sharp jumps in finite Fourier sums).',
  ],
  checks: [
    {
      question: 'i·i?',
      answer: '-1',
      why: 'Two 90° turns make a 180° flip, taking +1 to -1.',
    },
    {
      question: 'e^{iπ}?',
      answer: '-1',
      why: 'Walking halfway around the unit circle (angle π radians = 180°) lands at (-1, 0), which is -1.',
    },
  ],
};
