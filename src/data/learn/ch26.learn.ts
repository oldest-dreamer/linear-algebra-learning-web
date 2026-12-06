import { LearnPack } from './types';

export const ch26Learn: LearnPack = {
  chapter: 26,
  hook: 'Game physics and UI bounce animations all use these formulas.',
  analogy:
    'A ball dropping; a spring = a bouncy mattress; damping = moving through honey.',
  tinyExample:
    'v = v0 + a·t with v0=0, a=10, t=2 → 20 m/s; spring F=-kx with k=10, x=0.5 → -5 N.',
  symbols: [
    { symbol: 'v', meaning: 'Velocity: how fast and in what direction the object is moving.' },
    { symbol: 'a', meaning: 'Acceleration: how fast velocity changes each second.' },
    { symbol: 't', meaning: 'Elapsed time in seconds.' },
    { symbol: 'F', meaning: 'Force pushing or pulling on the object (measured in Newtons, N).' },
    { symbol: 'k', meaning: 'Spring stiffness: larger k means a stiffer, snappier spring.' },
    { symbol: 'x', meaning: 'Displacement: how far the spring is stretched from its rest position.' },
    { symbol: 'damping c', meaning: 'Friction resistance that drains energy so bouncing settles down.' },
    { symbol: 'Δt (time step)', meaning: 'Duration of one simulation frame (such as 1/60 s).' },
  ],
  mistakes: [
    'Using the wrong force sign in Hooke’s law (the minus sign in F = -kx pulls back toward rest).',
    'Mixing units (like centimeters with meters or milliseconds with seconds).',
    'Choosing a time step Δt that is too big, which makes Explicit Euler gain energy and blow up.',
  ],
  checks: [
    {
      question: 'v0=0, a=10, t=3 → v?',
      answer: '30 m/s',
      why: 'v = v0 + a·t = 0 + 10×3 = 30 m/s.',
    },
    {
      question: 'k=20, x=0.1 → F?',
      answer: '-2 N',
      why: 'F = -k·x = -20 × 0.1 = -2 N (pulling back toward 0).',
    },
  ],
};
