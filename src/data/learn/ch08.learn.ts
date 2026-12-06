import { LearnPack } from './types';

export const ch08Learn: LearnPack = {
  chapter: 8,
  hook: 'Waves, animation easing and sound start with sin and cos.',
  analogy: 'A Ferris wheel: your height over time makes a sine wave.',
  tinyExample: 'sin at 0°, 90°, 180° = 0, 1, 0; cos = 1, 0, -1.',
  symbols: [
    { symbol: 'θ (angle)', meaning: 'How far around the circle you have turned.' },
    { symbol: 'sin', meaning: 'The vertical height (y) on a circle of radius 1.' },
    { symbol: 'cos', meaning: 'The horizontal position (x) on a circle of radius 1.' },
    { symbol: 'tan = sin/cos', meaning: 'The slope of the angle line (height divided by horizontal distance).' },
    { symbol: 'amplitude', meaning: 'How tall the wave peaks above the center line.' },
    { symbol: 'period', meaning: 'How long one full wave cycle takes before repeating.' },
    { symbol: 'radians (π=180°)', meaning: 'Measuring angles by arc length around a unit circle (2π = 360°).' },
  ],
  mistakes: [
    'Mixing degrees and radians inside the same formula or code call.',
    'Forgetting tan breaks where cos = 0 (like at 90°, where dividing by zero happens).',
  ],
  checks: [
    {
      question: 'sin(0)?',
      answer: '0',
      why: 'At angle 0°, your height on the unit circle is 0.',
    },
    {
      question: 'Period of sin in radians?',
      answer: '2π, one full turn',
      why: 'A full circle is 2π radians (360°), after which the sine wave repeats.',
    },
  ],
};
